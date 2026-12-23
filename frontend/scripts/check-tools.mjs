// Quality gate for the QA tools (src/lib/tools):
//  * logic checks in Node: pairwise covers every pair, boundary values, JWT findings, cURL parsing, test data rules
//  * every kind of exported code is generated for sample inputs, then really run by scripts/tools/run_checks.py:
//    pytest and JUnit 5 boundary tests (with a reference implementation), pairwise pytest, regex tests in Python
//    and Java (they must find what JavaScript found), jsonschema tests (must agree with our validator), cURL exports
//    sent to a local echo server (requests, Playwright, Java HttpClient), locator snippets in Selenium (Python, Java)
//    and Playwright (Python, JS), and test data loaded into SQLite and parsed as CSV.
// Usage: node scripts/check-tools.mjs   (see README for the Python/Java requirements)
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "../.tools-check");
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "lib"), { recursive: true });
const src = resolve(here, "../src/lib/tools");
for (const f of readdirSync(src).filter((f) => f.endsWith(".ts"))) {
  const js = ts.transpileModule(readFileSync(join(src, f), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  writeFileSync(join(out, "lib", f.replace(/\.ts$/, ".js")), js);
}
writeFileSync(join(out, "package.json"), '{"type":"commonjs"}');
const require = createRequire(import.meta.url);
const T = (m) => require(join(out, "lib", m + ".js"));
const bva = T("bva"), pw = T("pairwise"), regex = T("regex"), json = T("json"), jwt = T("jwt"), curl = T("curl"), loc = T("locator"), td = T("testdata"), reg = T("registry");

let failures = 0, checks = 0;
const ok = (cond, what) => { checks++; if (!cond) { failures++; console.log("✗", what); } };
const eq = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), `${what}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
const manifest = { bva: [], pairwise: [], regex: [], schema: [], curl: [], locator: [], testdata: null };

// ---------- registry: every tool links to lessons that exist ----------
function transpileDir(from, to) {
  mkdirSync(to, { recursive: true });
  for (const f of readdirSync(from, { withFileTypes: true })) {
    if (f.isDirectory()) { transpileDir(join(from, f.name), join(to, f.name)); continue; }
    if (!f.name.endsWith(".ts")) continue;
    writeFileSync(join(to, f.name.replace(/\.ts$/, ".js")), ts.transpileModule(readFileSync(join(from, f.name), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText);
  }
}
transpileDir(resolve(here, "../src/content"), join(out, "content"));
const { tracks } = require(join(out, "content", "curriculum.js"));
for (const t of reg.TOOLS) for (const l of t.lessons) {
  const track = tracks.find((x) => x.slug === l.track);
  ok(track?.modules.some((m) => m.lessons.some((x) => x.slug === l.lesson)), `tool ${t.slug} links to a missing lesson ${l.track}/${l.lesson}`);
}
eq(reg.quote('a"b\\c\nd'), '"a\\"b\\\\c\\nd"', "quote()");

// ---------- boundary values ----------
const B = [
  { field: "age", kind: "integer", min: 18, max: 60 },
  { field: "age", kind: "integer", min: 18, max: 60, twoValue: true },
  { field: "temperature", kind: "integer", min: -10, max: 10 },
  { field: "quantity", kind: "integer", min: 5, max: 5 },
  { field: "quantity", kind: "integer", min: 1, max: 2 },
  { field: "price", kind: "decimal", min: 0.01, max: 999.99, step: 0.01 },
  { field: "discount rate", kind: "decimal", min: 0, max: 1, step: 0.05 },
  { field: "username", kind: "length", min: 3, max: 20 },
  { field: "middle name", kind: "length", min: 0, max: 5 },
];
for (const input of B) {
  const r = bva.analyse(input);
  ok(!r.error, `bva ${JSON.stringify(input)}: ${r.error}`);
  for (const c of r.cases) ok(c.expected === (c.value >= input.min && c.value <= input.max), `bva expected value for ${c.value}`);
  ok(r.cases.some((c) => c.value === input.min) && r.cases.some((c) => c.value === input.max), `bva includes both edges for ${input.field}`);
  ok(input.kind === "length" && input.min === 0 ? !r.cases.some((c) => c.value < 0) : r.cases.some((c) => c.value < input.min), `bva below-min case for ${input.field}`);
  manifest.bva.push({ ...input, py: bva.pytestCode(input, r), java: bva.junitCode(input, r), cases: r.cases.length });
}
eq(bva.analyse({ field: "age", kind: "integer", min: 18, max: 60 }).cases.map((c) => c.value), [17, 18, 19, 39, 59, 60, 61], "3-value BVA for 18–60");
eq(bva.analyse({ field: "p", kind: "decimal", min: 0.01, max: 999.99, step: 0.01 }).cases.map((c) => c.value), [0, 0.01, 0.02, 500, 999.98, 999.99, 1000], "decimal BVA has no float noise");
ok(bva.analyse({ field: "x", kind: "integer", min: 5, max: 1 }).error, "min > max is an error");
ok(bva.analyse({ field: "x", kind: "integer", min: 1.5, max: 3 }).error, "fractions need Decimal");

// ---------- pairwise ----------
const covers = (r) => {
  for (let a = 0; a < r.factors.length; a++) for (let b = a + 1; b < r.factors.length; b++)
    for (const va of r.factors[a].values) for (const vb of r.factors[b].values)
      if (!r.rows.some((row) => row[a] === va && row[b] === vb)) return `${r.factors[a].name}=${va} with ${r.factors[b].name}=${vb}`;
  return null;
};
const P = [
  "Browser: Chrome, Firefox, Safari, Edge\nOS: Windows, macOS, Linux\nPayment: Card, PayPal, Gift card\nUser: Guest, Registered\nLanguage: English, Spanish",
  "A: 1, 2\nB: 1, 2",
  "Class: x, y\nimport: a, b, c\nName: p\nname: q, r",
  Array.from({ length: 10 }, (_, i) => `F${i}: a, b, c`).join("\n"),
  "Size: S, M, L, XL, XXL\nColour: red, \"blue\", green, black\nFit: slim, regular",
];
const bounds = [16, 4, 6, 20, 25];
P.forEach((text, i) => {
  const p = pw.parseFactors(text);
  ok(!p.error, `pairwise parse ${i}: ${p.error}`);
  const r = pw.generate(p.factors);
  const miss = covers(r);
  ok(!miss, `pairwise ${i} misses ${miss}`);
  ok(r.rows.length <= bounds[i], `pairwise ${i}: ${r.rows.length} rows, expected at most ${bounds[i]}`);
  manifest.pairwise.push({ py: pw.pytestCode(r), csv: pw.toCsv(r), rows: r.rows, header: r.factors.map((f) => f.name) });
});
ok(pw.parseFactors("Only: one").error, "pairwise needs two factors");
ok(pw.parseFactors("A: 1\nA: 2").error, "pairwise rejects duplicate factor names");
{ // the largest input allowed must stay quick in a browser
  const big = Array.from({ length: 10 }, (_, i) => `F${i}: ${Array.from({ length: 10 }, (_, j) => "v" + j).join(", ")}`).join("\n");
  const p = pw.parseFactors(big); ok(!p.error, "10 factors x 10 values is allowed");
  const t0 = Date.now(), r = pw.generate(p.factors), ms = Date.now() - t0;
  ok(!covers(r) && ms < 2000, `10 x 10 pairwise: ${r.rows.length} rows in ${ms} ms`);
  ok(pw.parseFactors(Array.from({ length: 20 }, (_, i) => `F${i}: ${Array.from({ length: 30 }, (_, j) => "v" + j).join(", ")}`).join("\n")).error, "oversized pairwise input is refused");
}

// ---------- regex ----------
const R = [
  ...regex.PRESETS.map((p) => ({ name: p.name, pattern: p.pattern, flags: p.flags, text: p.text })),
  { name: "ignore case", pattern: "error|warn", flags: { i: true, m: false, s: false }, text: "ERROR one, Warn two, info three" },
  { name: "named backreference", pattern: "(?<q>['\"]).*?\\k<q>", flags: { i: false, m: false, s: false }, text: `say "hi" and 'bye' but "unclosed` },
  { name: "dotall", pattern: "<p>(.*?)</p>", flags: { i: false, m: false, s: true }, text: "<p>one\ntwo</p><p>three</p>" },
  { name: "quotes and backslash", pattern: "\"[^\"]*\"|\\\\[nt]", flags: { i: false, m: false, s: false }, text: 'a "quoted" word and \\n escape and \\t' },
  { name: "empty matches", pattern: "x*", flags: { i: false, m: false, s: false }, text: "axxb" },
  { name: "unicode text", pattern: "[A-Z][a-zé]+", flags: { i: false, m: false, s: false }, text: "Café, Zoë 😀 Paris and Ålesund" },
  { name: "anchors per line", pattern: "^\\d+$", flags: { i: false, m: true, s: false }, text: "12\nab\n345\n6x" },
];
R.forEach((c, i) => {
  const r = regex.run(c.pattern, c.flags, c.text);
  ok(!r.error, `regex ${c.name}: ${r.error}`);
  const found = r.matches.map((m) => m.text);
  ok(c.name === "empty matches" || found.length > 0, `regex ${c.name} finds something`);
  manifest.regex.push({ name: c.name, py: regex.pythonCode(c.pattern, c.flags, c.text, found, `case_${i}`), java: regex.javaCode(c.pattern, c.flags, c.text, found, `case ${i}`), cls: `Case${i}Test`, found });
});
ok(regex.run("(", { i: false, m: false, s: false }, "x").error, "invalid regex reports an error");

// ---------- JSON ----------
const sample = { id: 1042, status: "shipped", total: 31.5, customer: { id: 7, email: "ana@example.com" }, items: [{ sku: "A100", qty: 1 }, { sku: "B200", qty: 2, note: "gift" }], tracking: null };
const inferred = json.inferSchema(sample);
eq(inferred.properties.items.items.required, ["sku", "qty"], "inferred array items: keys in every element are required");
const S = [
  [sample, inferred], [{ ...sample, total: "31.50" }, inferred], [{ ...sample, customer: { id: 7 } }, inferred],
  [{ ...sample, tracking: "1Z999" }, inferred], [[1, 2, 2], { type: "array", uniqueItems: true }], [[1, 2, 3], { type: "array", uniqueItems: true, items: { type: "integer", minimum: 1, maximum: 3 } }],
  [{ a: 1, b: 2 }, { type: "object", properties: { a: { type: "integer" } }, additionalProperties: false }],
  [{ status: "lost" }, { type: "object", properties: { status: { enum: ["new", "shipped", "delivered"] } } }],
  [{ code: "ORD-2026-00042" }, { type: "object", properties: { code: { type: "string", pattern: "^ORD-\\d{4}-\\d{5}$" } } }],
  [{ code: "ORD-26-1" }, { type: "object", properties: { code: { type: "string", pattern: "^ORD-\\d{4}-\\d{5}$" } } }],
  [5, { oneOf: [{ type: "integer" }, { type: "number" }] }], [5.5, { oneOf: [{ type: "integer" }, { type: "number" }] }],
  ["x", { anyOf: [{ type: "integer" }, { type: "string", minLength: 2 }] }], [0.3, { type: "number", multipleOf: 0.1 }],
  ["😀😀", { type: "string", maxLength: 2 }], [{ v: 1 }, { not: { required: ["v"] } }], [3, { const: 3 }], [10, { exclusiveMaximum: 10 }],
  [{}, { type: "object", minProperties: 1 }], [null, { type: ["string", "null"] }], [true, { type: "integer" }], [1, true], [1, false],
];
S.forEach(([data, schema], i) => manifest.schema.push({ valid: json.validate(data, schema).length === 0, py: json.pytestSchemaCode(schema, data), i }));
// Error positions come from our own scanner, so every browser reports the same line and column.
for (const [text, line, column, re] of [
  ['{\n  "a": 1,\n  "b": }', 3, 8, /a value/], ['{"a": 1,}', 1, 9, /trailing comma/], ["[1, 2,]", 1, 7, /trailing comma/],
  ["{'a': 1}", 1, 2, /key in double quotes/], ['{"a" 1}', 1, 6, /colon/], ['{"a": "x\ny"}', 1, 9, /line break/],
  ['{"a": 01}', 1, 8, /leading zeros/], ['{"a": tru}', 1, 7, /a value/], ['{"a": 1} x', 1, 10, /extra text/], ['{"a": "x', 1, 9, /closing quote/],
  ['["\\q"]', 1, 4, /valid escape/], ["", 1, 1, /a value/], ['{"a": [1, 2}', 1, 12, /comma or \]/],
]) {
  const r = json.parseJson(text);
  ok(!r.ok && r.line === line && r.column === column && re.test(r.message), `JSON error for ${JSON.stringify(text)}: ${JSON.stringify(r)}`);
}
// The scanner must accept everything JSON.parse accepts.
for (const good of ['{"a":[1,-2.5e3,true,false,null,"\\u00e9\\n"],"b":{}}', "[]", "0", '"x"', ' {"nested": [[[{}]]]} ']) eq(json.locateError(good).message, "Invalid JSON", `scanner accepts ${good}`);
eq(json.diffJson({ a: 1, b: [1, 2], c: { d: "x" }, id: 9 }, { a: "1", b: [1], c: { d: "y", e: 1 }, id: 10 }, ["id"]).map((d) => `${d.path} ${d.kind}`),
  ["$.a type", "$.b[1] removed", "$.c.d changed", "$.c.e added"], "JSON diff");

// ---------- JWT ----------
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const now = Date.UTC(2026, 5, 1) / 1000;
const tok = (h, p, sig = "c2ln") => `${b64(h)}.${b64(p)}.${sig}`;
const level = (d, re) => d.findings.find((f) => re.test(f.text))?.level;
let d = jwt.decodeJwt(tok({ alg: "HS256" }, { sub: "1", iat: now - 7200, exp: now - 3600, password: "x" }), now * 1000);
eq([level(d, /Expired/), level(d, /sensitive/)], ["warn", "bad"], "JWT expired + sensitive claim");
d = jwt.decodeJwt("Bearer " + tok({ alg: "none" }, { exp: now + 600 }, ""), now * 1000);
eq([level(d, /"none"/), level(d, /Valid until/)], ["bad", "ok"], "JWT alg none, still valid");
d = jwt.decodeJwt(tok({ alg: "RS256" }, { iat: now, exp: now * 1000 }), now * 1000);
eq(level(d, /milliseconds/), "warn", "JWT milliseconds warning");
d = jwt.decodeJwt(tok({ alg: "RS256" }, { iat: now, exp: now + 30 * 86400, aud: "api", iss: "x" }), now * 1000);
eq([level(d, /Lifetime/), level(d, /audience/)], ["warn", undefined], "JWT long lifetime");
const bad = (t) => { try { jwt.decodeJwt(t); return null; } catch (e) { return e.message; } };
ok(/encrypted/.test(bad("a.b.c.d.e")), "JWE is explained");
ok(/3 parts/.test(bad("abc.def")), "2-part token rejected");
ok(/JSON object/.test(bad(`${Buffer.from("not json").toString("base64url")}.${b64({})}.x`)), "non-JSON header rejected");
d = jwt.decodeJwt(tok({ alg: "HS256" }, { name: "Zoë 李" }));
eq(d.payload.name, "Zoë 李", "JWT payload UTF-8");

// ---------- cURL ----------
const parse = (c) => curl.parseCurl(c);
let r = parse(`curl 'http://h/x' -H 'Content-Length: 5' -H 'accept-encoding: gzip' --compressed`);
eq([r.method, r.headers], ["GET", []], "cURL drops auto headers");
r = parse(`curl -XPOST http://h/x -d 'a=1' -d 'b=2'`);
eq([r.method, r.body, r.headers[0]], ["POST", "a=1&b=2", ["Content-Type", "application/x-www-form-urlencoded"]], "cURL -d joins with &");
r = parse(`curl http://h/s -G --data-urlencode 'q=hello world' -d page=2`);
eq([r.method, r.url, r.body], ["GET", "http://h/s?page=2&q=hello%20world", null], "cURL -G puts data in the query");
r = parse(`curl.exe --request=PATCH "http://h/x" -H "X-Quote: say \\"hi\\"" --user=ana:s3:cret`);
eq([r.method, r.headers[0], r.basic], ["PATCH", ["X-Quote", 'say "hi"'], ["ana", "s3:cret"]], "cURL double quotes and --opt=value");
r = parse(`curl $'http://h/x' --data-raw $'{"n":"caf\\u00e9\\\\nline"}' -H $'content-type: application/json'`);
eq(r.json, { n: "café\nline" }, "cURL ANSI-C quoting");
r = parse(`curl http://h/x --data-raw $'{"n":"a\\nb"}' -H 'Content-Type: application/json'`);
eq([r.json, r.notes.some((n) => /isn't valid JSON/.test(n))], [undefined, true], "cURL: a raw newline inside a JSON string is reported");
const cerr = (c) => { try { parse(c); return null; } catch (e) { return e.message; } };
ok(/Start the command/.test(cerr("wget http://x")), "non-curl command rejected");
ok(/single quote/.test(cerr("curl 'http://x")), "unclosed quote reported");
ok(/No URL/.test(cerr("curl -X POST")), "missing URL reported");

const C = [
  `curl '{BASE}/v1/orders?expand=items&page=2' -H 'Accept: application/json' -H 'X-Request-Id: abc-123'`,
  `curl -X POST '{BASE}/v1/orders' -H 'Content-Type: application/json' --data-raw '{"productId": "A100", "quantity": 2, "giftWrap": false, "note": null}'`,
  `curl --json '{"name":"Zoë","tags":["a","b"]}' {BASE}/v1/users`,
  `curl {BASE}/login -d 'username=ana' -d 'password=p%40ss'`,
  `curl -u 'ana:s3:cret' {BASE}/v1/me`,
  `curl -X PUT {BASE}/v1/notes/7 -H $'Content-Type: text/plain; charset=utf-8' --data-binary $'line one\\nline two \\u00e9'`,
  `curl -G {BASE}/search --data-urlencode 'q=hello world & more' --data-urlencode 'lang=en'`,
  `curl {BASE}/upload -F 'title=Quarterly report' -F 'visibility=team'`,
  `curl -I {BASE}/health`,
  `curl -X DELETE {BASE}/v1/carts/9 -b 'session=abc123; theme=dark' -A 'QA-Arena-Check/1.0'`,
  `curl '{BASE}/v1/products' -H 'accept: */*' -H 'accept-encoding: gzip, deflate, br' -H 'referer: https://example.com/' --compressed`,
  `curl -X PATCH "{BASE}/v1/items/3" -H "X-Quote: say \\"hi\\"" -H "Content-Type: application/json" -d "{\\"qty\\": 4}"`,
];
for (const c of C) {
  const r = parse(c.replaceAll("{BASE}", "http://127.0.0.1:1"));
  manifest.curl.push({ cmd: c, method: r.method, url: r.url.replace("http://127.0.0.1:1", ""), headers: r.headers, body: r.body, json: r.json === undefined ? null : r.json, isJson: r.json !== undefined,
    form: r.form, basic: r.basic, py: curl.pythonRequests(r), pw: curl.playwrightPython(r), java: curl.javaHttpClient(r) });
}

// ---------- locator ----------
eq([loc.detectKind("//a"), loc.detectKind("(//a)[1]"), loc.detectKind("a > b")], ["xpath", "xpath", "css"], "locator kind detection");
eq(["css-1x9ab3f", "ember123", "sc-bdVaJa", "btn-primary", "feedback", "login-form", "A100"].map(loc.isGenerated), [true, true, true, false, false, false, true], "generated-name detection");
const L = [
  ["#email", 1], ["button.add", 3], ['[data-testid="login-submit"]', 1], ["//form[@id='login-form']/button[1]", 1],
  [`//li[contains(@class,'product')]//span[@class="price"]`, 3], ["//button[normalize-space()='Add to cart']", 2],
  ["li.product:not(.sold-out) .name", 2], ["input[placeholder='you@example.com']", 1], ["(//li[@data-sku])[last()]", 1],
];
for (const [sel, count] of L) manifest.locator.push({ sel, count, kind: loc.detectKind(sel), ...loc.code(sel, loc.detectKind(sel)) });
manifest.locatorHtml = loc.SAMPLE_HTML;

// ---------- test data ----------
const fields = [
  ...td.FIELD_TYPES.map((t) => ({ name: t.type === "status" ? "plan" : `col_${t.type}`, type: t.type, options: t.type === "status" ? "free, pro, business" : undefined })),
  { name: "age_band", type: "birthDate", min: 30, max: 40 }, { name: "next_week", type: "date", min: 1, max: 7 }, { name: "score", type: "integer", min: -5, max: 5 },
  { name: "amount", type: "decimal", min: 10, max: 20 }, { name: "it's \"quoted\"", type: "firstName" },
];
const today = new Date(Date.UTC(2026, 11, 23));
const rows = td.generate(fields, 300, "check", today);
eq(td.generate(fields, 300, "check", today), rows, "same seed, same data");
ok(JSON.stringify(td.generate(fields, 300, "other", today)) !== JSON.stringify(rows), "different seed, different data");
const ages = (iso) => { const b = new Date(iso + "T00:00:00Z"); let a = today.getUTCFullYear() - b.getUTCFullYear(); if (today.getUTCMonth() < b.getUTCMonth() || (today.getUTCMonth() === b.getUTCMonth() && today.getUTCDate() < b.getUTCDate())) a--; return a; };
const emails = new Set();
for (const row of rows) {
  ok(td.luhn(row.col_cardNumber), `card ${row.col_cardNumber} passes Luhn`);
  ok(/^[a-z]+\.[a-z]+\d+@example\.com$/.test(row.col_email), `email ${row.col_email}`); emails.add(row.col_email);
  ok(/^\+1 \d{3}-555-01\d\d$/.test(row.col_phone), `phone ${row.col_phone}`);
  ok(ages(row.col_birthDate) >= 18 && ages(row.col_birthDate) <= 80, `default age 18–80: ${row.col_birthDate}`);
  ok(ages(row.age_band) >= 30 && ages(row.age_band) <= 40, `age 30–40: ${row.age_band} is ${ages(row.age_band)}`);
  const days = (new Date(row.next_week + "T00:00:00Z") - today) / 86400000;
  ok(days >= 1 && days <= 7, `date 1–7 days ahead: ${row.next_week}`);
  ok(row.score >= -5 && row.score <= 5 && Number.isInteger(row.score), `integer range ${row.score}`);
  ok(row.amount >= 10 && row.amount <= 20, `decimal range ${row.amount}`);
  ok(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(row.col_uuid), `uuid v4 ${row.col_uuid}`);
  ok(/[A-Z]/.test(row.col_password) && /[a-z]/.test(row.col_password) && /\d/.test(row.col_password) && /[^A-Za-z0-9]/.test(row.col_password) && row.col_password.length === 14, `password ${row.col_password}`);
  const [mm, yy] = row.col_cardExpiry.split("/").map(Number);
  ok(mm >= 1 && mm <= 12 && 2000 + yy > 2026, `expiry ${row.col_cardExpiry} in the future`);
  ok(["free", "pro", "business"].includes(row.plan), `plan ${row.plan}`);
}
eq(emails.size, rows.length, "emails are unique");
const cardsOk = td.TEST_CARDS.every(td.luhn);
ok(cardsOk, "every published test card passes Luhn");
manifest.testdata = { csv: td.toCsv(fields, rows), json: td.toJson(rows), sql: td.toSql(fields, rows, "test users"), cols: fields.map((f) => f.name),
  expected: rows.map((r) => fields.map((f) => String(r[f.name]))) };

writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest));
console.log(`logic: ${checks} checks, ${failures} failed`);

// ---------- run the generated code ----------
const root = resolve(here, "../..");
const res = spawnSync("python3", ["-I", join(here, "tools", "run_checks.py"), join(out, "manifest.json"),
  join(root, ".venv-content/bin/python"), join(root, "e2e/.venv/bin/python"), join(root, "e2e/.java-libs"), join(root, "e2e/node_modules")], { stdio: "inherit", timeout: 900000 });
if (failures || res.status !== 0) { console.log("check-tools: FAILED"); process.exit(1); }
console.log("check-tools: all good");

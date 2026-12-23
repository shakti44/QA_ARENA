/** JSON helpers: parse with exact error positions, structural diff, a JSON Schema validator and schema inference. */
import { quote } from "./registry";

export type Parsed = { ok: true; value: unknown } | { ok: false; message: string; line: number; column: number };

export function parseJson(text: string): Parsed {
  try { return { ok: true, value: JSON.parse(text) }; }
  catch {
    // Browsers word JSON errors differently and some give no position, so find the first error ourselves.
    const { pos, message } = locateError(text);
    let line = 1, column = 1;
    for (let i = 0; i < pos && i < text.length; i++) { if (text[i] === "\n") { line++; column = 1; } else column++; }
    return { ok: false, message, line, column };
  }
}

/** A small JSON scanner that reports where the first syntax error is and what was expected there. */
export function locateError(t: string): { pos: number; message: string } {
  let i = 0;
  class E { constructor(public pos: number, public message: string) {} }
  const ws = () => { while (i < t.length && " \t\n\r".includes(t[i])) i++; };
  const what = () => (i >= t.length ? "the end of the text" : JSON.stringify(t[i]));
  const fail = (expected: string): never => { throw new E(i, `Expected ${expected} but found ${what()}`); };
  const value = (): void => {
    ws();
    const c = t[i];
    if (c === "{") {
      i++; ws();
      if (t[i] === "}") { i++; return; }
      for (;;) {
        ws(); if (t[i] !== '"') fail(t[i] === "}" ? "another key (remove the trailing comma)" : "a key in double quotes");
        string(); ws();
        if (t[i] !== ":") fail("a colon after the key");
        i++; value(); ws();
        if (t[i] === ",") { i++; continue; }
        if (t[i] === "}") { i++; return; }
        fail("a comma or }");
      }
    }
    if (c === "[") {
      i++; ws();
      if (t[i] === "]") { i++; return; }
      for (;;) {
        ws(); if (t[i] === "]") fail("another value (remove the trailing comma)");
        value(); ws();
        if (t[i] === ",") { i++; continue; }
        if (t[i] === "]") { i++; return; }
        fail("a comma or ]");
      }
    }
    if (c === '"') { string(); return; }
    if (c === "-" || (c >= "0" && c <= "9")) {
      const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(t.slice(i));
      if (!m) fail("a number");
      i += m![0].length;
      if (/[0-9.]/.test(t[i] ?? "")) fail("the end of the number (no leading zeros)");
      return;
    }
    for (const word of ["true", "false", "null"]) if (t.startsWith(word, i)) { i += word.length; return; }
    if (c === "'") fail("a double quote (JSON doesn't allow single quotes)");
    fail("a value");
  };
  const string = () => {
    i++;
    while (i < t.length && t[i] !== '"') {
      const c = t.charCodeAt(i);
      if (c < 0x20) fail("the closing quote (strings can't contain a raw line break or tab; use \\n or \\t)");
      if (t[i] === "\\") {
        i++;
        if (t[i] === "u") { if (!/^[0-9a-fA-F]{4}$/.test(t.slice(i + 1, i + 5))) fail("4 hex digits after \\u"); i += 5; continue; }
        if (!'"\\/bfnrt'.includes(t[i] ?? "")) fail("a valid escape such as \\n, \\\" or \\\\");
      }
      i++;
    }
    if (i >= t.length) fail("the closing quote of the string");
    i++;
  };
  try {
    value(); ws();
    if (i < t.length) fail("the end of the JSON (there is extra text after it)");
    return { pos: t.length, message: "Invalid JSON" };
  } catch (e) {
    if (e instanceof E) return { pos: e.pos, message: e.message };
    throw e;
  }
}

export function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys((v as Record<string, unknown>)[k])]));
  return v;
}

// ---------- diff ----------
export type DiffKind = "added" | "removed" | "changed" | "type";
export type Diff = { path: string; kind: DiffKind; left?: unknown; right?: unknown };
const typeOf = (v: unknown) => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v);
const child = (path: string, k: string | number) => (typeof k === "number" ? `${path}[${k}]` : /^[A-Za-z_$][\w$]*$/.test(k) ? `${path}.${k}` : `${path}[${JSON.stringify(k)}]`);

export function diffJson(left: unknown, right: unknown, ignore: string[] = [], path = "$", out: Diff[] = []): Diff[] {
  const tl = typeOf(left), tr = typeOf(right);
  if (tl !== tr) { out.push({ path, kind: "type", left, right }); return out; }
  if (tl === "array") {
    const a = left as unknown[], b = right as unknown[];
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (i >= a.length) out.push({ path: child(path, i), kind: "added", right: b[i] });
      else if (i >= b.length) out.push({ path: child(path, i), kind: "removed", left: a[i] });
      else diffJson(a[i], b[i], ignore, child(path, i), out);
    }
  } else if (tl === "object") {
    const a = left as Record<string, unknown>, b = right as Record<string, unknown>;
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (ignore.includes(k)) continue;
      if (!(k in b)) out.push({ path: child(path, k), kind: "removed", left: a[k] });
      else if (!(k in a)) out.push({ path: child(path, k), kind: "added", right: b[k] });
      else diffJson(a[k], b[k], ignore, child(path, k), out);
    }
  } else if (left !== right) out.push({ path, kind: "changed", left, right });
  return out;
}

// ---------- JSON Schema (the keywords API tests use most) ----------
export type SchemaError = { path: string; message: string };
type S = Record<string, unknown>;
export const SUPPORTED = ["type", "properties", "required", "additionalProperties", "items", "minItems", "maxItems", "uniqueItems", "enum", "const",
  "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "multipleOf", "minLength", "maxLength", "pattern", "minProperties", "maxProperties",
  "anyOf", "oneOf", "allOf", "not", "$schema", "$id", "title", "description", "default", "examples", "format", "$comment"];

const deepEqual = (a: unknown, b: unknown) => JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b));
const isInt = (v: unknown) => typeof v === "number" && Number.isInteger(v);
const matchesType = (v: unknown, t: string) =>
  t === "integer" ? isInt(v) : t === "number" ? typeof v === "number" : t === "array" ? Array.isArray(v) : t === "null" ? v === null
    : t === "object" ? typeOf(v) === "object" : typeof v === t;

/** Keywords outside the supported set, so the UI can say what wasn't checked. */
export function unsupportedKeywords(schema: unknown, found = new Set<string>()): string[] {
  if (Array.isArray(schema)) schema.forEach((s) => unsupportedKeywords(s, found));
  else if (schema && typeof schema === "object") {
    for (const [k, v] of Object.entries(schema)) {
      if (!SUPPORTED.includes(k)) found.add(k);
      if (k === "properties" && v && typeof v === "object") Object.values(v).forEach((s) => unsupportedKeywords(s, found));
      else if (["items", "additionalProperties", "not"].includes(k) || ["anyOf", "oneOf", "allOf"].includes(k)) unsupportedKeywords(v, found);
    }
  }
  return [...found];
}

export function validate(value: unknown, schema: unknown, path = "$", out: SchemaError[] = []): SchemaError[] {
  if (schema === true || schema === undefined) return out;
  if (schema === false) { out.push({ path, message: "no value is allowed here" }); return out; }
  const s = schema as S;
  const err = (message: string) => out.push({ path, message });
  if (s.type !== undefined) {
    const types = Array.isArray(s.type) ? (s.type as string[]) : [s.type as string];
    if (!types.some((t) => matchesType(value, t))) { err(`expected ${types.join(" or ")}, got ${typeOf(value) === "number" && !isInt(value) ? "number" : typeOf(value)}`); return out; }
  }
  if (s.enum !== undefined && !(s.enum as unknown[]).some((e) => deepEqual(e, value))) err(`must be one of ${(s.enum as unknown[]).map((e) => JSON.stringify(e)).join(", ")}`);
  if (s.const !== undefined && !deepEqual(s.const, value)) err(`must be ${JSON.stringify(s.const)}`);
  if (typeof value === "number") {
    if (typeof s.minimum === "number" && value < s.minimum) err(`must be ≥ ${s.minimum}`);
    if (typeof s.maximum === "number" && value > s.maximum) err(`must be ≤ ${s.maximum}`);
    if (typeof s.exclusiveMinimum === "number" && value <= s.exclusiveMinimum) err(`must be > ${s.exclusiveMinimum}`);
    if (typeof s.exclusiveMaximum === "number" && value >= s.exclusiveMaximum) err(`must be < ${s.exclusiveMaximum}`);
    if (typeof s.multipleOf === "number" && s.multipleOf > 0) {
      // Validators divide and check for a whole number, as here, so floating-point rounding decides the edge cases.
      const q = value / s.multipleOf;
      if (!Number.isInteger(q)) err(Math.abs(q - Math.round(q)) < 1e-9
        ? `is a multiple of ${s.multipleOf} on paper, but ${value} / ${s.multipleOf} = ${q} in floating point, so validators (jsonschema, Ajv) reject it. Use whole units such as cents instead`
        : `must be a multiple of ${s.multipleOf}`);
    }
  }
  if (typeof value === "string") {
    const len = [...value].length;
    if (typeof s.minLength === "number" && len < s.minLength) err(`must be at least ${s.minLength} characters`);
    if (typeof s.maxLength === "number" && len > s.maxLength) err(`must be at most ${s.maxLength} characters`);
    if (typeof s.pattern === "string") { try { if (!new RegExp(s.pattern, "u").test(value)) err(`must match the pattern ${s.pattern}`); } catch { err(`the schema's pattern ${s.pattern} is not a valid regular expression`); } }
  }
  if (Array.isArray(value)) {
    if (typeof s.minItems === "number" && value.length < s.minItems) err(`must have at least ${s.minItems} items`);
    if (typeof s.maxItems === "number" && value.length > s.maxItems) err(`must have at most ${s.maxItems} items`);
    if (s.uniqueItems === true && new Set(value.map((v) => JSON.stringify(sortKeys(v)))).size !== value.length) err("items must be unique");
    if (s.items !== undefined && !Array.isArray(s.items)) value.forEach((v, i) => validate(v, s.items, child(path, i), out));
  }
  if (typeOf(value) === "object") {
    const o = value as Record<string, unknown>, props = (s.properties ?? {}) as Record<string, unknown>;
    for (const r of (s.required as string[] | undefined) ?? []) if (!(r in o)) out.push({ path: child(path, r), message: "is required but missing" });
    const n = Object.keys(o).length;
    if (typeof s.minProperties === "number" && n < s.minProperties) err(`must have at least ${s.minProperties} properties`);
    if (typeof s.maxProperties === "number" && n > s.maxProperties) err(`must have at most ${s.maxProperties} properties`);
    for (const [k, v] of Object.entries(o)) {
      if (k in props) validate(v, props[k], child(path, k), out);
      else if (s.additionalProperties === false) out.push({ path: child(path, k), message: "is not allowed (additionalProperties is false)" });
      else if (s.additionalProperties && typeof s.additionalProperties === "object") validate(v, s.additionalProperties, child(path, k), out);
    }
  }
  if (Array.isArray(s.allOf)) for (const sub of s.allOf) validate(value, sub, path, out);
  if (Array.isArray(s.anyOf) && !s.anyOf.some((sub) => !validate(value, sub).length)) err("must match at least one of the anyOf schemas");
  if (Array.isArray(s.oneOf)) { const n = s.oneOf.filter((sub) => !validate(value, sub).length).length; if (n !== 1) err(`must match exactly one of the oneOf schemas (matched ${n})`); }
  if (s.not !== undefined && !validate(value, s.not).length) err("must not match the 'not' schema");
  return out;
}

/** A starting schema from a sample response: types, required keys, and merged array items. */
export function inferSchema(v: unknown, top = true): S {
  const base: S = top ? { $schema: "https://json-schema.org/draft/2020-12/schema" } : {};
  if (v === null) return { ...base, type: "null" };
  if (Array.isArray(v)) {
    if (!v.length) return { ...base, type: "array" };
    const items = v.map((x) => inferSchema(x, false));
    return { ...base, type: "array", items: items.reduce(mergeSchemas) };
  }
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    return { ...base, type: "object", properties: Object.fromEntries(Object.entries(o).map(([k, x]) => [k, inferSchema(x, false)])), required: Object.keys(o) };
  }
  return { ...base, type: typeof v === "number" ? (Number.isInteger(v) ? "integer" : "number") : typeof v };
}

function mergeSchemas(a: S, b: S): S {
  const ta = ([] as string[]).concat(a.type as string), tb = ([] as string[]).concat(b.type as string);
  if (ta.length === 1 && tb.length === 1 && ta[0] === "object" && tb[0] === "object") {
    const pa = a.properties as Record<string, S>, pb = b.properties as Record<string, S>;
    const props: Record<string, S> = {};
    for (const k of new Set([...Object.keys(pa), ...Object.keys(pb)])) props[k] = pa[k] && pb[k] ? mergeSchemas(pa[k], pb[k]) : (pa[k] ?? pb[k]);
    const req = (a.required as string[]).filter((k) => (b.required as string[]).includes(k));
    return { type: "object", properties: props, required: req };
  }
  if (ta.length === 1 && tb.length === 1 && ta[0] === "array" && tb[0] === "array") {
    if (a.items && b.items) return { type: "array", items: mergeSchemas(a.items as S, b.items as S) };
    return { type: "array", ...(a.items || b.items ? { items: a.items ?? b.items } : {}) };
  }
  let types = [...new Set([...ta, ...tb])];
  if (types.includes("number")) types = types.filter((t) => t !== "integer");
  if (types.length === 1) return { type: types[0], ...(types[0] === "object" ? { properties: a.properties ?? b.properties } : {}) };
  return { type: types };
}

/** A pytest test that checks a response against the schema with the jsonschema package. */
export function pytestSchemaCode(schema: unknown, sample: unknown) {
  const schemaText = JSON.stringify(schema, null, 4);
  return `import json

from jsonschema import Draft202012Validator

SCHEMA = json.loads(r"""
${schemaText.includes('"""') ? schemaText.replace(/"""/g, '\\"\\"\\"') : schemaText}
""")


def get_response_body():
    # Replace with your API call, for example: return requests.get(URL, timeout=30).json()
    return json.loads(${quote(JSON.stringify(sample))})


def test_response_matches_schema():
    errors = sorted(Draft202012Validator(SCHEMA).iter_errors(get_response_body()), key=str)
    assert not errors, "\\n".join(f"{list(e.absolute_path)}: {e.message}" for e in errors)
`;
}

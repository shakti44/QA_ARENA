/** Parse a cURL command and turn it into API test code. */
import { quote } from "./registry";

export type FormPart = { name: string; value: string; file?: string };
export type ParsedRequest = {
  method: string;
  url: string;
  headers: [string, string][];
  body: string | null;          // raw body (also set for JSON)
  json: unknown | undefined;    // parsed body when it's JSON
  form: FormPart[] | null;      // multipart (-F)
  basic: [string, string] | null;
  insecure: boolean;
  followRedirects: boolean;
  notes: string[];
};

/** Split a shell command the way bash would for the quoting cURL commands use. */
export function shellSplit(cmd: string): string[] {
  const out: string[] = [];
  let cur = "", has = false, i = 0;
  const s = cmd.replace(/\\\r?\n/g, " ").replace(/\^\r?\n/g, " "); // line continuations (bash and Windows cmd)
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { if (has) { out.push(cur); cur = ""; has = false; } i++; continue; }
    has = true;
    if (c === "'") { const end = s.indexOf("'", i + 1); if (end < 0) throw new Error("A single quote isn't closed."); cur += s.slice(i + 1, end); i = end + 1; continue; }
    if (c === "$" && s[i + 1] === "'") { // ANSI-C quoting, as Chrome's "Copy as cURL (bash)" uses
      i += 2;
      while (i < s.length && s[i] !== "'") {
        if (s[i] === "\\" && i + 1 < s.length) {
          const n = s[i + 1]; i += 2;
          const map: Record<string, string> = { n: "\n", t: "\t", r: "\r", "\\": "\\", "'": "'", '"': '"' };
          if (n in map) cur += map[n];
          else if (n === "u" || n === "x") { const len = n === "u" ? 4 : 2; cur += String.fromCharCode(parseInt(s.slice(i, i + len), 16)); i += len; }
          else cur += "\\" + n;
        } else cur += s[i++];
      }
      if (i >= s.length) throw new Error("A $'…' quote isn't closed.");
      i++; continue;
    }
    if (c === '"') {
      i++;
      while (i < s.length && s[i] !== '"') {
        if (s[i] === "\\" && i + 1 < s.length && '"\\$`'.includes(s[i + 1])) { cur += s[i + 1]; i += 2; }
        else cur += s[i++];
      }
      if (i >= s.length) throw new Error("A double quote isn't closed.");
      i++; continue;
    }
    if (c === "\\" && i + 1 < s.length) { cur += s[i + 1]; i += 2; continue; }
    cur += c; i++;
  }
  if (has) out.push(cur);
  return out;
}

const WITH_VALUE = new Set(["-X", "--request", "-H", "--header", "-d", "--data", "--data-raw", "--data-binary", "--data-ascii", "--data-urlencode",
  "--json", "-u", "--user", "-b", "--cookie", "-A", "--user-agent", "-e", "--referer", "-F", "--form", "--form-string", "--url",
  "-o", "--output", "-m", "--max-time", "--connect-timeout", "-w", "--write-out", "--retry", "-c", "--cookie-jar", "-x", "--proxy", "--resolve", "--cacert", "--cert", "--key", "-T", "--upload-file"]);
const IGNORED = new Set(["-s", "--silent", "-S", "--show-error", "-v", "--verbose", "-i", "--include", "--compressed", "-f", "--fail", "--fail-with-body", "-#", "--progress-bar", "-N", "--no-buffer", "--http1.1", "--http2", "-g", "--globoff"]);

export function parseCurl(cmd: string): ParsedRequest {
  let args = shellSplit(cmd.trim());
  if (args[0] === "curl" || args[0]?.endsWith("/curl") || args[0] === "curl.exe") args = args.slice(1);
  else throw new Error("Start the command with curl.");
  const r: ParsedRequest = { method: "", url: "", headers: [], body: null, json: undefined, form: null, basic: null, insecure: false, followRedirects: false, notes: [] };
  const data: string[] = [], urlencoded: string[] = [];
  let get = false, head = false, jsonFlag = false;
  // Split -XPOST / -H'x: y' / --data=… into flag + value.
  const expanded: string[] = [];
  for (const a of args) {
    const eq = a.match(/^(--[a-z0-9.-]+)=([\s\S]*)$/);
    if (eq && WITH_VALUE.has(eq[1])) { expanded.push(eq[1], eq[2]); continue; }
    if (/^-[A-Za-z]./.test(a) && WITH_VALUE.has(a.slice(0, 2))) { expanded.push(a.slice(0, 2), a.slice(2)); continue; }
    expanded.push(a);
  }
  for (let i = 0; i < expanded.length; i++) {
    const a = expanded[i];
    const val = () => { if (i + 1 >= expanded.length) throw new Error(`${a} needs a value.`); return expanded[++i]; };
    switch (a) {
      case "-X": case "--request": r.method = val().toUpperCase(); break;
      case "-H": case "--header": {
        const h = val(), at = h.indexOf(":");
        if (at < 1) { r.notes.push(`Skipped a header without a colon: ${h}`); break; }
        const name = h.slice(0, at).trim(), value = h.slice(at + 1).trim();
        if (value === "" && h.trimEnd().endsWith(":")) { r.notes.push(`"${name}:" with no value removes a default header in curl; it was left out.`); break; }
        r.headers.push([name, value]); break;
      }
      case "-d": case "--data": case "--data-ascii": case "--data-binary": case "--data-raw": {
        const v = val();
        if (v.startsWith("@") && a !== "--data-raw") { r.notes.push(`The body is read from the file ${v.slice(1)}; paste its contents into the generated code.`); data.push(""); }
        else data.push(a === "--data-binary" || a === "--data-raw" ? v : v.replace(/[\r\n]/g, ""));
        break;
      }
      case "--data-urlencode": {
        const v = val(), at = v.indexOf("=");
        urlencoded.push(at < 0 ? encodeURIComponent(v) : `${v.slice(0, at)}=${encodeURIComponent(v.slice(at + 1))}`);
        break;
      }
      case "--json": data.push(val()); jsonFlag = true; break;
      case "-u": case "--user": { const v = val(), at = v.indexOf(":"); r.basic = at < 0 ? [v, ""] : [v.slice(0, at), v.slice(at + 1)]; if (at < 0) r.notes.push("curl would prompt for the password; it is left empty."); break; }
      case "-b": case "--cookie": { const v = val(); if (v.includes("=")) r.headers.push(["Cookie", v]); else r.notes.push(`Cookies from the file ${v} were not included.`); break; }
      case "-A": case "--user-agent": r.headers.push(["User-Agent", val()]); break;
      case "-e": case "--referer": r.headers.push(["Referer", val()]); break;
      case "-F": case "--form": case "--form-string": {
        const v = val(), at = v.indexOf("=");
        if (at < 1) throw new Error(`-F needs name=value, got ${v}`);
        const name = v.slice(0, at), value = v.slice(at + 1);
        r.form ??= [];
        if (a !== "--form-string" && value.startsWith("@")) r.form.push({ name, value: "", file: value.slice(1).split(";")[0] });
        else r.form.push({ name, value: a === "--form-string" ? value : value.split(";")[0] });
        break;
      }
      case "--url": r.url = val(); break;
      case "-G": case "--get": get = true; break;
      case "-I": case "--head": head = true; break;
      case "-L": case "--location": r.followRedirects = true; break;
      case "-k": case "--insecure": r.insecure = true; break;
      default:
        if (IGNORED.has(a)) break;
        if (WITH_VALUE.has(a)) { val(); r.notes.push(`${a} has no effect on the request itself and was left out.`); break; }
        if (a.startsWith("-")) { r.notes.push(`Ignored the option ${a}.`); break; }
        if (!r.url) r.url = a; else r.notes.push(`Ignored the extra argument ${a}.`);
    }
  }
  if (!r.url) throw new Error("No URL found in the command.");
  if (!/^https?:\/\//i.test(r.url)) r.url = "http://" + r.url;
  try { new URL(r.url); } catch { throw new Error(`"${r.url}" is not a valid URL.`); }
  const allData = [...data, ...urlencoded];
  if (allData.length) {
    const joined = allData.join("&");
    if (get) { const u = new URL(r.url); r.url = u.toString() + (u.search ? "&" : "?") + joined; }
    else r.body = joined;
  }
  if (jsonFlag) {
    if (!r.headers.some(([k]) => k.toLowerCase() === "content-type")) r.headers.push(["Content-Type", "application/json"]);
    if (!r.headers.some(([k]) => k.toLowerCase() === "accept")) r.headers.push(["Accept", "application/json"]);
  }
  r.method ||= head ? "HEAD" : get ? "GET" : r.body !== null || r.form ? "POST" : "GET";
  if (r.body !== null && !jsonFlag && !r.headers.some(([k]) => k.toLowerCase() === "content-type")) r.headers.push(["Content-Type", "application/x-www-form-urlencoded"]);
  const ct = r.headers.find(([k]) => k.toLowerCase() === "content-type")?.[1] ?? "";
  if (r.body !== null && /json/i.test(ct)) { try { r.json = JSON.parse(r.body); } catch { r.notes.push("The body is labelled JSON but isn't valid JSON, so it is sent as text."); } }
  if (r.form && r.body !== null) { r.notes.push("curl can't send -F and -d together; only the form is used."); r.body = null; }
  // Requests libraries build multipart boundaries themselves, so a copied boundary header would break the body.
  if (r.form) r.headers = r.headers.filter(([k, v]) => !(k.toLowerCase() === "content-type" && /multipart/i.test(v)));
  // Headers the client sets itself: copying them from a browser causes wrong lengths or broken compression.
  const auto = r.headers.filter(([k]) => ["content-length", "host", "accept-encoding", "connection"].includes(k.toLowerCase()));
  if (auto.length) { r.headers = r.headers.filter((h) => !auto.includes(h)); r.notes.push(`Left out ${auto.map(([k]) => k).join(", ")}: the HTTP client sets ${auto.length > 1 ? "these" : "this"} itself.`); }
  if (r.insecure) r.notes.push("-k turns off certificate checks. The code does the same; don't keep that outside a test environment.");
  return r;
}

// ---------- code generation ----------
const pyLit = (v: unknown, ind = ""): string => {
  if (v === null) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (typeof v === "number") return String(v);
  if (typeof v === "string") return quote(v);
  const next = ind + "    ";
  if (Array.isArray(v)) return v.length ? `[\n${v.map((x) => next + pyLit(x, next)).join(",\n")},\n${ind}]` : "[]";
  const e = Object.entries(v as Record<string, unknown>);
  return e.length ? `{\n${e.map(([k, x]) => `${next}${quote(k)}: ${pyLit(x, next)}`).join(",\n")},\n${ind}}` : "{}";
};
const pyHeaders = (h: [string, string][], ind: string) => `{\n${h.map(([k, v]) => `${ind}    ${quote(k)}: ${quote(v)},`).join("\n")}\n${ind}}`;

export function pythonRequests(r: ParsedRequest) {
  const lines = ["import requests", "", "", "def test_request():"];
  if (r.headers.length) lines.push(`    headers = ${pyHeaders(r.headers, "    ")}`);
  const args = [quote(r.url)];
  if (r.headers.length) args.push("headers=headers");
  if (r.json !== undefined) { lines.push(`    payload = ${pyLit(r.json, "    ")}`); args.push("json=payload"); }
  else if (r.body !== null) { lines.push(`    body = ${quote(r.body)}`); args.push("data=body"); }
  if (r.form) {
    // Everything goes in files= so requests sends multipart/form-data, as curl -F does; (None, value) is a plain text part.
    lines.push(`    form = {\n${r.form.map((p) => `        ${quote(p.name)}: ${p.file ? `open(${quote(p.file)}, "rb")` : `(None, ${quote(p.value)})`},`).join("\n")}\n    }`);
    args.push("files=form");
  }
  if (r.basic) args.push(`auth=(${quote(r.basic[0])}, ${quote(r.basic[1])})`);
  if (r.insecure) args.push("verify=False");
  if (!r.followRedirects && r.method !== "HEAD") args.push("allow_redirects=False");
  args.push("timeout=30");
  lines.push(`    response = requests.request(${quote(r.method)}, ${args.join(", ")})`);
  lines.push("    assert response.status_code < 400, response.text");
  return lines.join("\n") + "\n";
}

export function playwrightPython(r: ParsedRequest) {
  const lines = ["from playwright.sync_api import sync_playwright", "", "", "def test_request():"];
  const headers = [...r.headers];
  if (r.basic) { lines.unshift("import base64"); headers.push(["Authorization", "__BASIC__"]); }
  lines.push("    with sync_playwright() as p:");
  const ctxArgs: string[] = [];
  if (r.insecure) ctxArgs.push("ignore_https_errors=True");
  lines.push(`        api = p.request.new_context(${ctxArgs.join(", ")})`);
  if (r.basic) lines.push(`        token = base64.b64encode(${quote(`${r.basic[0]}:${r.basic[1]}`)}.encode()).decode()`);
  const args = [quote(r.url), `method=${quote(r.method)}`];
  if (headers.length) {
    lines.push(`        headers = {\n${headers.map(([k, v]) => `            ${quote(k)}: ${v === "__BASIC__" ? '"Basic " + token' : quote(v)},`).join("\n")}\n        }`);
    args.push("headers=headers");
  }
  if (r.json !== undefined) {
    // A str is sent as-is, so the body matches the original byte for byte.
    lines.push(`        body = ${quote(r.body!)}`); args.push("data=body");
  } else if (r.body !== null) { lines.push(`        body = ${quote(r.body)}`); args.push("data=body"); }
  if (r.form) {
    lines.push(`        form = {\n${r.form.map((p) => p.file
      ? `            ${quote(p.name)}: {"name": ${quote(p.file.split("/").pop()!)}, "mimeType": "application/octet-stream", "buffer": open(${quote(p.file)}, "rb").read()},`
      : `            ${quote(p.name)}: ${quote(p.value)},`).join("\n")}\n        }`);
    args.push("multipart=form");
  }
  if (!r.followRedirects && r.method !== "HEAD") args.push("max_redirects=0");
  args.push("timeout=30_000");
  lines.push(`        response = api.fetch(${args.join(", ")})`);
  lines.push("        assert response.status < 400, response.text()");
  lines.push("        api.dispose()");
  return lines.join("\n") + "\n";
}

export function javaHttpClient(r: ParsedRequest) {
  const imports = ["import static org.junit.jupiter.api.Assertions.assertTrue;", "", "import java.net.URI;", "import java.net.http.HttpClient;", "import java.net.http.HttpRequest;", "import java.net.http.HttpResponse;", "import java.time.Duration;"];
  if (r.basic) imports.push("import java.util.Base64;");
  if (r.form) imports.push("import java.nio.charset.StandardCharsets;");
  imports.push("import org.junit.jupiter.api.Test;");
  const body: string[] = [];
  if (r.insecure) body.push("        // -k (insecure) has no one-line HttpClient equivalent: install a trust-all SSLContext only in test environments.");
  body.push(`        HttpClient client = HttpClient.newBuilder()`, `                .followRedirects(HttpClient.Redirect.${r.followRedirects ? "NORMAL" : "NEVER"})`, `                .connectTimeout(Duration.ofSeconds(30))`, `                .build();`);
  let publisher = "HttpRequest.BodyPublishers.noBody()";
  if (r.body !== null) { body.push(`        String body = ${quote(r.body)};`); publisher = "HttpRequest.BodyPublishers.ofString(body)"; }
  const headers = [...r.headers];
  if (r.form) {
    if (r.form.some((p) => p.file)) body.push("        // File parts: read the file with Files.readAllBytes and add it like the text parts, with a filename.");
    body.push(`        String boundary = "----QAArenaBoundary7MA4YWxkTrZu0gW";`, "        StringBuilder form = new StringBuilder();");
    for (const p of r.form) {
      body.push(`        form.append("--").append(boundary).append("\\r\\n")`,
        `            .append("Content-Disposition: form-data; name=\\"").append(${quote(p.name)}).append("\\"${p.file ? `; filename=\\"").append(${quote(p.file.split("/").pop()!)}).append("\\"` : ""}\\r\\n\\r\\n")`,
        `            .append(${p.file ? `"" /* contents of ${p.file.replace(/\*\//g, "")} */` : quote(p.value)}).append("\\r\\n");`);
    }
    body.push(`        form.append("--").append(boundary).append("--\\r\\n");`);
    publisher = "HttpRequest.BodyPublishers.ofString(form.toString(), StandardCharsets.UTF_8)";
    headers.push(["Content-Type", "__MULTIPART__"]);
  }
  if (r.basic) body.push(`        String token = Base64.getEncoder().encodeToString(${quote(`${r.basic[0]}:${r.basic[1]}`)}.getBytes());`);
  body.push(`        HttpRequest request = HttpRequest.newBuilder(URI.create(${quote(r.url)}))`, `                .timeout(Duration.ofSeconds(30))`);
  for (const [k, v] of headers) body.push(`                .header(${quote(k)}, ${v === "__MULTIPART__" ? '"multipart/form-data; boundary=" + boundary' : quote(v)})`);
  if (r.basic) body.push(`                .header("Authorization", "Basic " + token)`);
  body.push(`                .method(${quote(r.method)}, ${publisher})`, `                .build();`);
  body.push("        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());");
  body.push("        assertTrue(response.statusCode() < 400, response.body());");
  return `${imports.join("\n")}

class ApiRequestTest {

    @Test
    void request() throws Exception {
${body.join("\n")}
    }
}
`;
}

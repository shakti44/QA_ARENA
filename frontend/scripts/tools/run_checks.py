"""Runs the code the QA tools export (see scripts/check-tools.mjs, which writes the manifest).

Usage: python3 run_checks.py manifest.json CONTENT_PY E2E_PY JAVA_LIBS NODE_MODULES
CONTENT_PY needs pytest, requests and jsonschema; E2E_PY needs selenium and playwright (with Chromium);
JAVA_LIBS holds junit-console.jar and selenium-server.jar; NODE_MODULES has playwright.
"""
import base64
import csv
import http.server
import io
import json
import os
import re
import sqlite3
import subprocess
import sys
import tempfile
import threading
from email import policy
from email.parser import BytesParser
from pathlib import Path
from urllib.parse import parse_qsl, urlsplit

manifest, PY, E2E_PY, JAVA_LIBS, NODE_MODULES = sys.argv[1:6]
M = json.loads(Path(manifest).read_text())
WORK = Path(tempfile.mkdtemp(prefix="qa-tools-check-"))
JUNIT = Path(JAVA_LIBS) / "junit-console.jar"
SELENIUM = Path(JAVA_LIBS) / "selenium-server.jar"
failed = []


def report(section, ok, detail=""):
    print(f"{'✓' if ok else '✗'} {section}{(': ' + detail) if detail and not ok else ''}")
    if not ok:
        failed.append(section)


def run(cmd, cwd, timeout=600):
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout)


def need():
    missing = []
    if run([PY, "-c", "import pytest, requests, jsonschema"], WORK).returncode:
        missing.append(f"{PY} with pytest, requests and jsonschema")
    if run([E2E_PY, "-c", "import selenium, playwright, pytest"], WORK).returncode:
        missing.append(f"{E2E_PY} with selenium, playwright and pytest")
    if not JUNIT.exists() or not SELENIUM.exists():
        missing.append(f"{JUNIT} and {SELENIUM}")
    if not (Path(NODE_MODULES) / "playwright").exists():
        missing.append(f"{NODE_MODULES}/playwright")
    if missing:
        print("Missing requirements (see README, 'Checking the QA tools'):\n  " + "\n  ".join(missing))
        sys.exit(2)


def pytest(py, folder, *extra):
    r = run([py, "-m", "pytest", "-q", "-p", "no:cacheprovider", "-rA", "--no-header", *extra], folder)
    return r.returncode, r.stdout + r.stderr


def junit(sources, cp=""):
    """Compile Java sources ({file name: code}) and run every JUnit test in them."""
    d = Path(tempfile.mkdtemp(dir=WORK, prefix="java-"))
    for name, code in sources.items():
        (d / name).write_text(code)
    classpath = f"{JUNIT}{':' + cp if cp else ''}"
    c = run(["javac", "-encoding", "UTF-8", "-d", "classes", "-cp", classpath, *sources], d)
    if c.returncode:
        return False, c.stdout + c.stderr
    r = run(["java", "-jar", str(JUNIT), "execute", "-cp", f"classes{':' + cp if cp else ''}", "--scan-classpath", "classes",
             "--disable-banner", "--details=tree", "--fail-if-no-tests", "--include-classname", ".*"], d)
    return r.returncode == 0, r.stdout[-4000:] + r.stderr[-2000:]


def count(pattern, text):
    m = re.search(pattern, text)
    return int(m.group(1)) if m else 0


# ---------------------------------------------------------------- boundary values
def check_bva():
    d = WORK / "bva"
    d.mkdir()
    java = {}
    for i, b in enumerate(M["bva"]):
        val = "len(value)" if b["kind"] == "length" else "value"
        stub = '    raise NotImplementedError("call your system here")'
        assert stub in b["py"]
        (d / f"test_bva_{i}.py").write_text(b["py"].replace(stub, f"    return {b['min']} <= {val} <= {b['max']}"))
        # The classic off-by-one (< instead of <=) must make at least one test fail.
        mutant = d / f"mutant_{i}"
        mutant.mkdir()
        (mutant / "test_mutant.py").write_text(b["py"].replace(stub, f"    return {b['min']} < {val} <= {b['max']}"))
        jstub = 'throw new UnsupportedOperationException("call your system here");'
        jval = "value.length()" if b["kind"] == "length" else "value"
        code = b["java"].replace(jstub, f"return {b['min']} <= {jval} && {jval} <= {b['max']};")
        cls = re.search(r"class (\w+)", code).group(1)
        java[f"{cls}{i}.java"] = code.replace(f"class {cls}", f"class {cls}{i}")
    rc, out = pytest(PY, d, "--ignore-glob=mutant_*")
    expected = sum(b["cases"] for b in M["bva"])
    report(f"boundary values: pytest exports pass with a correct implementation ({expected} cases)", rc == 0 and count(r"(\d+) passed", out) == expected, out[-1500:])
    caught = [pytest(PY, d / f"mutant_{i}")[0] != 0 for i in range(len(M["bva"]))]
    report("boundary values: pytest exports catch the < instead of <= bug", all(caught), f"not caught for cases {[i for i, c in enumerate(caught) if not c]}")
    ok, out = junit(java)
    report(f"boundary values: JUnit 5 exports compile and pass ({expected} cases)", ok and count(r"(\d+) tests successful", out) == expected, out)


# ---------------------------------------------------------------- pairwise
def check_pairwise():
    d = WORK / "pairwise"
    d.mkdir()
    ok_csv = True
    for i, p in enumerate(M["pairwise"]):
        (d / f"test_pairwise_{i}.py").write_text(p["py"])
        rows = list(csv.reader(io.StringIO(p["csv"])))
        ok_csv &= rows == [p["header"], *p["rows"]]
    rc, out = pytest(PY, d)
    expected = sum(len(p["rows"]) for p in M["pairwise"])
    report(f"pairwise: pytest exports run ({expected} combinations)", rc == 0 and count(r"(\d+) passed", out) == expected, out[-1500:])
    report("pairwise: CSV export round-trips", ok_csv)


# ---------------------------------------------------------------- regex
def check_regex():
    d = WORK / "regex"
    d.mkdir()
    for i, r in enumerate(M["regex"]):
        (d / f"test_regex_{i}.py").write_text(r["py"])
    rc, out = pytest(PY, d)
    report(f"regex: Python finds what JavaScript found ({len(M['regex'])} patterns)", rc == 0 and count(r"(\d+) passed", out) == len(M["regex"]), out[-2500:])
    ok, out = junit({f"{r['cls']}.java": r["java"] for r in M["regex"]})
    report(f"regex: Java finds what JavaScript found ({len(M['regex'])} patterns)", ok and count(r"(\d+) tests successful", out) == len(M["regex"]), out)


# ---------------------------------------------------------------- JSON Schema
def check_schema():
    d = WORK / "schema"
    d.mkdir()
    for s in M["schema"]:
        (d / f"test_schema_{s['i']}.py").write_text(s["py"])
    _, out = pytest(PY, d)
    disagree = []
    for s in M["schema"]:
        passed = re.search(rf"^PASSED test_schema_{s['i']}\.py", out, re.M) is not None
        failed_ = re.search(rf"^FAILED test_schema_{s['i']}\.py", out, re.M) is not None
        if passed == failed_ or passed != s["valid"]:
            disagree.append(f"#{s['i']} ours={'valid' if s['valid'] else 'invalid'}")
    report(f"JSON Schema: our validator agrees with the jsonschema library ({len(M['schema'])} cases)", not disagree, ", ".join(disagree) + "\n" + out[-1500:])


# ---------------------------------------------------------------- cURL
LOG = {}


class Echo(http.server.BaseHTTPRequestHandler):
    def handle_any(self):
        n = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(n) if n else b""
        m = re.match(r"^/__(\w+?)/(.*)$", self.path)
        key, path = (m.group(1), "/" + m.group(2)) if m else ("?", self.path)
        LOG[key] = {"method": self.command, "path": path, "headers": {k.lower(): v for k, v in self.headers.items()}, "body": body}
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", "2")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(b"ok")

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = do_HEAD = do_OPTIONS = handle_any

    def log_message(self, *a):
        pass


def compare(c, got):
    if not got:
        return "no request arrived"
    problems = []
    if got["method"] != c["method"]:
        problems.append(f"method {got['method']} != {c['method']}")
    want, have = urlsplit(c["url"]), urlsplit(got["path"])
    if want.path != have.path or parse_qsl(want.query, keep_blank_values=True) != parse_qsl(have.query, keep_blank_values=True):
        problems.append(f"path {got['path']} != {c['url']}")
    for k, v in c["headers"]:
        if got["headers"].get(k.lower()) != v:
            problems.append(f"header {k}: {got['headers'].get(k.lower())!r} != {v!r}")
    if c["basic"]:
        token = "Basic " + base64.b64encode(f"{c['basic'][0]}:{c['basic'][1]}".encode()).decode()
        if got["headers"].get("authorization") != token:
            problems.append("basic auth header is wrong")
    body = got["body"]
    if c["form"]:
        ct = got["headers"].get("content-type", "")
        msg = BytesParser(policy=policy.default).parsebytes(f"Content-Type: {ct}\r\n\r\n".encode() + body)
        fields = {p.get_param("name", header="content-disposition"): p.get_content() for p in msg.iter_parts()} if msg.is_multipart() else None
        if fields != {f["name"]: f["value"] for f in c["form"]}:
            problems.append(f"multipart fields {fields}")
    elif c["isJson"]:
        try:
            if json.loads(body) != c["json"]:
                problems.append(f"JSON body {body!r}")
        except ValueError:
            problems.append(f"body isn't JSON: {body!r}")
    elif c["body"] is not None:
        if body.decode("utf-8", "replace") != c["body"]:
            problems.append(f"body {body!r} != {c['body']!r}")
    elif body:
        problems.append(f"unexpected body {body!r}")
    return "; ".join(problems)


def check_curl():
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Echo)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_address[1]}"
    flavours = {"py": (PY, "requests"), "pw": (E2E_PY, "Playwright Python"), "java": (None, "Java HttpClient")}
    for flavour, (py, label) in flavours.items():
        d = WORK / f"curl_{flavour}"
        d.mkdir()
        java = {}
        for i, c in enumerate(M["curl"]):
            code = c[flavour].replace("http://127.0.0.1:1", f"{base}/__{flavour}{i}")
            if flavour == "java":
                java[f"ApiRequestTest{i}.java"] = code.replace("class ApiRequestTest", f"class ApiRequestTest{i}")
            else:
                (d / f"test_curl_{i}.py").write_text(code)
        if flavour == "java":
            ok, out = junit(java)
            ran_ok = ok and count(r"(\d+) tests successful", out) == len(M["curl"])
        else:
            rc, out = pytest(py, d)
            ran_ok = rc == 0 and count(r"(\d+) passed", out) == len(M["curl"])
        mism = [f"#{i} {p}" for i, c in enumerate(M["curl"]) if (p := compare(c, LOG.get(f"{flavour}{i}")))]
        report(f"cURL → {label}: {len(M['curl'])} requests run and match the cURL command", ran_ok and not mism, ("\n  ".join(mism) + "\n" + out[-2000:]))
    server.shutdown()


# ---------------------------------------------------------------- locators
def check_locators():
    d = WORK / "locator"
    d.mkdir()
    page = d / "page.html"
    page.write_text(f"<!doctype html><html><head><meta charset='utf-8'></head><body>{M['locatorHtml']}</body></html>")
    url = page.as_uri()
    cases = M["locator"]
    (d / "cases.json").write_text(json.dumps(cases))
    script = f"""
import json, sys
cases = json.load(open({str(d / 'cases.json')!r}))
bad = []
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); page.goto({url!r})
    for c in cases:
        ns = {{"page": page}}; exec(c["playwrightPython"], ns)
        if ns["count"] != c["count"]: bad.append(("playwright", c["sel"], ns["count"]))
    b.close()
from selenium import webdriver
o = webdriver.ChromeOptions(); o.add_argument("--headless=new")
driver = webdriver.Chrome(options=o); driver.get({url!r})
for c in cases:
    ns = {{"driver": driver}}; exec(c["seleniumPython"], ns)
    if len(ns["elements"]) != c["count"] or ns["element"] is None: bad.append(("selenium", c["sel"], len(ns["elements"])))
driver.quit()
print(json.dumps(bad))
"""
    (d / "check.py").write_text(script)
    r = run([E2E_PY, str(d / "check.py")], d)
    bad = json.loads(r.stdout.strip().splitlines()[-1]) if r.returncode == 0 and r.stdout.strip() else None
    py_bad = [b for b in bad or [] if b[0] == "playwright"], [b for b in bad or [] if b[0] == "selenium"]
    report(f"locators: Playwright Python snippets match ({len(cases)} locators)", bad is not None and not py_bad[0], (r.stderr[-1500:] if bad is None else str(py_bad[0])))
    report(f"locators: Selenium Python snippets match ({len(cases)} locators)", bad is not None and not py_bad[1], (r.stderr[-1500:] if bad is None else str(py_bad[1])))

    js = "\n".join(f"""  {{ const f = new AsyncFunction("page", {json.dumps(c['playwrightTs'] + 'return count;')}); const n = await f(page); if (n !== {c['count']}) bad.push([{json.dumps(c['sel'])}, n]); }}""" for c in cases)
    (d / "check.mjs").write_text(f"""import {{ chromium }} from {json.dumps(str(Path(NODE_MODULES) / 'playwright' / 'index.mjs'))};
const AsyncFunction = (async () => {{}}).constructor;
const browser = await chromium.launch(); const page = await browser.newPage(); await page.goto({json.dumps(url)});
const bad = [];
{js}
await browser.close();
console.log(JSON.stringify(bad));
""")
    r = run(["node", str(d / "check.mjs")], d)
    report(f"locators: Playwright TS snippets match ({len(cases)} locators)", r.returncode == 0 and r.stdout.strip().endswith("[]"), r.stdout[-800:] + r.stderr[-1500:])

    imports, blocks = set(), []
    for i, c in enumerate(cases):
        body = []
        for line in c["seleniumJava"].splitlines():
            (imports.add(line) if line.startswith("import ") else body.append(line))
        blocks.append("        {\n" + "\n".join("            " + l for l in body if l.strip()) + f"\n            if (elements.size() != {c['count']} || element == null) bad.add({i});\n        }}")
    java = "\n".join(sorted(imports | {"import org.openqa.selenium.WebDriver;", "import org.openqa.selenium.chrome.ChromeDriver;", "import org.openqa.selenium.chrome.ChromeOptions;", "import java.util.ArrayList;"})) + f"""

public class LocatorCheck {{
    public static void main(String[] args) {{
        ChromeOptions o = new ChromeOptions(); o.addArguments("--headless=new");
        WebDriver driver = new ChromeDriver(o);
        List<Integer> bad = new ArrayList<>();
        try {{
            driver.get({json.dumps(url)});
{chr(10).join(blocks)}
        }} finally {{ driver.quit(); }}
        System.out.println("BAD " + bad);
    }}
}}
"""
    (d / "LocatorCheck.java").write_text(java)
    c = run(["javac", "-d", "classes", "-cp", str(SELENIUM), "LocatorCheck.java"], d)
    r = run(["java", "-cp", f"classes:{SELENIUM}", "LocatorCheck"], d) if c.returncode == 0 else c
    report(f"locators: Selenium Java snippets compile and match ({len(cases)} locators)", c.returncode == 0 and "BAD []" in r.stdout, r.stdout[-800:] + r.stderr[-1500:])


# ---------------------------------------------------------------- test data
def check_testdata():
    t = M["testdata"]
    rows = list(csv.reader(io.StringIO(t["csv"], newline="")))
    report(f"test data: CSV parses back to the same {len(t['expected'])} rows", rows == [t["cols"], *t["expected"]],
           next((f"row {i}: {a} != {b}" for i, (a, b) in enumerate(zip(rows[1:], t["expected"])) if a != b), "header or row count"))
    data = json.loads(t["json"])
    db = sqlite3.connect(":memory:")
    try:
        db.executescript(t["sql"])
        got = db.execute('SELECT * FROM "test users" ORDER BY rowid').fetchall()
        want = [tuple(int(r[c]) if isinstance(r[c], bool) else r[c] for c in t["cols"]) for r in data]
        report(f"test data: SQL loads into SQLite with the same {len(data)} rows", got == want, next((f"row {i}: {a} != {b}" for i, (a, b) in enumerate(zip(got, want)) if a != b), f"{len(got)} rows"))
    except sqlite3.Error as e:
        report("test data: SQL loads into SQLite", False, str(e))


need()
for fn in (check_bva, check_pairwise, check_regex, check_schema, check_curl, check_locators, check_testdata):
    try:
        fn()
    except Exception as e:  # a crash in one section shouldn't hide the others
        report(fn.__name__, False, repr(e))
print(f"generated code: {'all passed' if not failed else f'{len(failed)} failed'} (work files in {WORK})")
sys.exit(1 if failed else 0)

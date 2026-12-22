// Quality gate for learning-hub content:
//  * every Python code block runs without error
//  * a code block followed by an "Output" text block prints exactly that output
//  * every Python practice solution (with its stdin) prints its stated output
//  * quiz answers point at a real option
//  * every Java block compiles and runs (snippets are wrapped in a Main class); "Won't compile" blocks must not compile
//  * every SQL block runs against the sample shop database (scripts/sql/shop.sql) and prints its stated output
//  * code marked `needs` (Selenium, Playwright, Rest Assured…) is NOT run; the total is reported as unverified
//  * every written lesson is attached to the curriculum (slug matches an outline entry)
// Usage: node scripts/check-lessons.mjs
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const here = dirname(fileURLToPath(import.meta.url));
const contentDir = resolve(here, "../src/content");
const out = resolve(here, "../.lesson-check");
rmSync(out, { recursive: true, force: true });

function transpileDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const f of readdirSync(src, { withFileTypes: true })) {
    if (f.isDirectory()) { transpileDir(join(src, f.name), join(dest, f.name)); continue; }
    if (!f.name.endsWith(".ts")) continue;
    const js = ts.transpileModule(readFileSync(join(src, f.name), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    writeFileSync(join(dest, f.name.replace(/\.ts$/, ".js")), js);
  }
}
transpileDir(contentDir, out);
writeFileSync(join(out, "package.json"), '{"type":"commonjs"}');
const require = createRequire(import.meta.url);

const norm = (s) => s.replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).join("\n").trim();
const py = process.env.PYTHON ?? "python3";
// Mirror the browser runner: input() prints its prompt and echoes the typed value, like a terminal.
const ECHO = 'import builtins as _b, sys as _s\ndef _qa_input(p=""):\n    _s.stdout.write(str(p)); v=_s.stdin.readline()\n    if v == "": raise EOFError("no input provided")\n    v=v.rstrip("\\n"); _s.stdout.write(v+"\\n"); return v\n_b.input=_qa_input\n';
// Each run gets its own empty working folder, so file examples start clean and leave nothing behind.
const run = (code, stdin = "") => {
  const cwd = mkdtempSync(join(tmpdir(), "qa-lesson-"));
  try {
    return spawnSync(py, ["-I", "-c", ECHO + code], { input: stdin, encoding: "utf8", timeout: 10000, cwd });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
};

// Project files (pytest, packages) run with the content venv: qa-arena/.venv-content (see README).
const venvPy = resolve(here, "../../.venv-content/bin/python");
let venvOk = spawnSync(venvPy, ["-m", "pytest", "--version"], { encoding: "utf8" }).status === 0;
const normPytest = (s) => norm(s)
  .replace(/in \d+\.\d+s( \(\d+:\d+:\d+\))?/g, "in Xs")
  .replace(/0x[0-9a-f]+/g, "0x…")
  .replace(/[=_-]{3,}/g, "==")
  .split("\n").map((l) => l.replace(/\s+/g, " ").trim()).join("\n");
function runCommand(command, cwd) {
  const [tool, ...args] = command.split(" ");
  // Java project commands (javac / java) use the local JDK; the Java launcher compiles sibling sources itself.
  if (tool === "java" || tool === "javac") return spawnSync(tool, args, { cwd, encoding: "utf8", timeout: 60000 });
  const argv = tool === "pytest" ? ["-m", "pytest", "-p", "no:cacheprovider", "--no-header", ...args] : args;
  return spawnSync(venvPy, argv, {
    cwd, encoding: "utf8", timeout: 60000,
    env: { ...process.env, COLUMNS: "80", PYTHONDONTWRITEBYTECODE: "1", PYTHONHASHSEED: "0", NO_COLOR: "1" },
  });
}

// Java: full programs run as-is; statement snippets are wrapped in a Main class. Uses the local JDK (java 22+).
function javaSource(code, { strict = false } = {}) {
  if (/\bclass\s+\w+|\binterface\s+\w+|\brecord\s+\w+|\benum\s+\w+/.test(code)) {
    const name = (code.match(/public\s+(?:final\s+|abstract\s+)?class\s+(\w+)/) ?? code.match(/class\s+(\w+)/))[1];
    return { name, src: code };
  }
  const firstLine = code.split("\n").find((l) => l.trim() && !l.trim().startsWith("//")) ?? "";
  if (/^\s*(?:(?:public|private|protected|static|final)\s+)*[\w<>\[\],]+\s+\w+\s*\([^)]*\)\s*(?:throws\s+[\w, ]+)?\{?\s*$/.test(firstLine)) {
    // Method definitions only: wrap in a class and just compile them.
    return { name: "Snippet", src: `public class Snippet {\n${code}\n}\n`, compileOnly: true };
  }
  const lines = code.split("\n");
  const imports = lines.filter((l) => /^\s*import\s/.test(l));
  const body = lines.filter((l) => !/^\s*import\s/.test(l)).map((l) => "        " + l).join("\n");
  return { name: "Main", src: `${imports.join("\n")}\npublic class Main {\n    public static void main(String[] args)${strict ? "" : " throws Exception"} {\n${body}\n    }\n}\n` };
}
// mustNotCompile: compile only, with no "throws Exception" wrapper, so the compiler's verdict is the whole test.
function runJava(code, stdin = "", { mustNotCompile = false } = {}) {
  const { name, src, compileOnly: methodsOnly } = javaSource(code, { strict: mustNotCompile });
  const compileOnly = methodsOnly || mustNotCompile;
  const cwd = mkdtempSync(join(tmpdir(), "qa-java-"));
  try {
    writeFileSync(join(cwd, `${name}.java`), src);
    if (compileOnly) return { ...spawnSync("javac", ["-d", "out", `${name}.java`], { encoding: "utf8", timeout: 30000, cwd }), stdout: null };
    return spawnSync("java", ["-Xshare:auto", "-XX:TieredStopAtLevel=1", `${name}.java`], { input: stdin, encoding: "utf8", timeout: 30000, cwd });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

// SQL: each block runs on a fresh in-memory copy of the sample shop database.
const sqlSeed = join(mkdtempSync(join(tmpdir(), "qa-sql-")), "shop.sql");
writeFileSync(sqlSeed, require(join(out, "sql-shop.js")).SHOP_DB_SQL);
const runSql = (query) => spawnSync("python3", ["-I", join(here, "sql", "run_sql.py"), sqlSeed], { input: query, encoding: "utf8", timeout: 30000 });

let failures = 0, checks = 0, unverified = 0;
const seen = new Set();
const fail = (where, msg) => { failures++; console.log(`✗ ${where}\n    ${msg.replace(/\n/g, "\n    ")}`); };

const { tracks } = require(join(out, "curriculum.js"));
// A lesson counts as attached only if that exact lesson object sits in a track outline
// (slugs repeat across tracks, e.g. Python and Java both have "classes-and-objects").
const attached = new Set(tracks.flatMap((t) => t.modules.flatMap((m) => m.lessons.filter((l) => l.lesson).map((l) => l.lesson))));
const attachedIn = new Map(tracks.flatMap((t) => t.modules.flatMap((m) => m.lessons.filter((l) => l.lesson).map((l) => [l.lesson, t.slug]))));

for (const f of readdirSync(join(out, "lessons"))) {
  const mod = require(join(out, "lessons", f));
  for (const lessons of Object.values(mod)) {
    if (!Array.isArray(lessons)) continue;
    for (const L of lessons) {
      if (seen.has(L)) continue;           // a file may re-export lessons from another
      seen.add(L);
      const where = `${f.replace(".js", "")} › ${L.slug}`;
      checks++;
      if (!attached.has(L)) fail(where, "not attached to the curriculum (slug does not match any outline title in its track)");
      else if (f.startsWith("java-") !== (attachedIn.get(L) === "java-for-testers") || f.startsWith("python-") !== (attachedIn.get(L) === "python-for-testers"))
        fail(where, `attached to the wrong track (${attachedIn.get(L)})`);
      let projectDir = null;
      L.blocks.forEach((b, i) => {
        if (b.type === "code" && b.needs) { unverified++; return; }
        if (b.type === "code" && b.lang === "sql") {
          if (/setup script/i.test(b.caption ?? "")) return;     // the seed itself (src/content/sql-shop.ts)
          checks++;
          const r = runSql(b.code);
          if (/error/i.test(b.caption ?? "")) {
            if (r.status === 0) fail(`${where} › block ${i}`, "SQL captioned as an error but it ran");
            return;
          }
          if (r.status !== 0) return fail(`${where} › block ${i}`, `SQL failed:\n${r.stderr.trim().split("\n").slice(-2).join("\n")}`);
          const next = L.blocks[i + 1];
          if (next?.type === "code" && next.lang === "text" && /output|result/i.test(next.caption ?? "")) {
            checks++;
            if (norm(r.stdout) !== norm(next.code)) fail(`${where} › block ${i}`, `output differs\n  expected:\n${next.code}\n  actual:\n${r.stdout}`);
          }
          return;
        }
        if (b.type === "code" && (b.file || b.command)) {
          if (!venvOk) return fail(`${where} › block ${i}`, "project files need qa-arena/.venv-content with pytest installed (see README)");
          projectDir ??= mkdtempSync(join(tmpdir(), "qa-project-"));
          if (b.file) {
            mkdirSync(dirname(join(projectDir, b.file)), { recursive: true });
            writeFileSync(join(projectDir, b.file), b.code);
          }
          if (!b.command) return;
          checks++;
          const r = runCommand(b.command, projectDir);
          const next = L.blocks[i + 1];
          const stated = next?.type === "code" && next.lang === "text" && /output/i.test(next.caption ?? "") && !/sample/i.test(next.caption ?? "") ? next.code : null;
          const out = (r.stdout ?? "") + (r.stderr ?? "");
          if (stated !== null) {
            checks++;
            if (normPytest(out) !== normPytest(stated)) fail(`${where} › block ${i} (${b.command})`, `output differs\n  expected:\n${stated}\n  actual:\n${out}`);
          } else if (r.status !== 0) {
            fail(`${where} › block ${i} (${b.command})`, `exited ${r.status}:\n${out.trim().split("\n").slice(-6).join("\n")}`);
          }
          return;
        }
        if (b.type === "code" && b.lang === "java") {
          checks++;
          const mustNotCompile = /won.t compile/i.test(b.caption ?? "");
          const r = runJava(b.code, b.stdin ?? "", { mustNotCompile });
          if (mustNotCompile) {
            if (r.status === 0) fail(`${where} › block ${i}`, "marked “Won't compile” but it compiles");
            return;
          }
          if (r.status !== 0) return fail(`${where} › block ${i}`, `java failed:\n${(r.stderr || r.error?.message || "").trim().split("\n").slice(0, 6).join("\n")}`);
          const next = L.blocks[i + 1];
          if (r.stdout !== null && next?.type === "code" && next.lang === "text" && /output/i.test(next.caption ?? "") && !/sample/i.test(next.caption ?? "")) {
            checks++;
            if (norm(r.stdout) !== norm(next.code)) fail(`${where} › block ${i}`, `output differs\n  expected: ${JSON.stringify(norm(next.code))}\n  actual:   ${JSON.stringify(norm(r.stdout))}`);
          }
          return;
        }
        if (b.type !== "code" || b.lang !== "python") return;
        checks++;
        const r = run(b.code, b.stdin ?? "");
        if (r.status !== 0) return fail(`${where} › block ${i}`, `raised an error:\n${(r.stderr || r.error?.message || "").trim().split("\n").slice(-2).join("\n")}`);
        const next = L.blocks[i + 1];
        if (next?.type === "code" && next.lang === "text" && /output/i.test(next.caption ?? "")) {
          checks++;
          if (norm(r.stdout) !== norm(next.code)) fail(`${where} › block ${i}`, `output differs\n  expected: ${JSON.stringify(norm(next.code))}\n  actual:   ${JSON.stringify(norm(r.stdout))}`);
        }
      });
      if (projectDir) rmSync(projectDir, { recursive: true, force: true });
      (L.practice ?? []).forEach((p, i) => {
        if (p.needs) { unverified++; return; }
        if (p.lang === "sql") {
          checks++;
          const r = runSql(p.solution);
          if (r.status !== 0) return fail(`${where} › practice ${i + 1}`, `SQL failed:\n${r.stderr.trim().split("\n").slice(-2).join("\n")}`);
          if (p.output !== undefined && norm(r.stdout) !== norm(p.output))
            fail(`${where} › practice ${i + 1}`, `output differs\n  expected:\n${p.output}\n  actual:\n${r.stdout}`);
          return;
        }
        if (p.file) {
          checks++;
          if (!venvOk) return fail(`${where} › practice ${i + 1}`, "needs qa-arena/.venv-content (see README)");
          const dir = mkdtempSync(join(tmpdir(), "qa-practice-"));
          writeFileSync(join(dir, p.file), p.solution);
          const r = runCommand(`pytest -q ${p.file}`, dir);
          rmSync(dir, { recursive: true, force: true });
          const summary = norm(r.stdout).split("\n").pop() ?? "";
          if (!p.pytestResult || !summary.startsWith(p.pytestResult)) fail(`${where} › practice ${i + 1}`, `pytest summary was "${summary}", expected "${p.pytestResult}"`);
          return;
        }
        if (p.lang === "java") {
          checks++;
          const r = runJava(p.solution, p.stdin ?? "");
          if (r.status !== 0) return fail(`${where} › practice ${i + 1}`, `solution failed:\n${r.stderr.trim().split("\n").slice(0, 6).join("\n")}`);
          if (p.output !== undefined && norm(r.stdout) !== norm(p.output))
            fail(`${where} › practice ${i + 1}`, `output differs\n  expected: ${JSON.stringify(norm(p.output))}\n  actual:   ${JSON.stringify(norm(r.stdout))}`);
          return;
        }
        if (p.lang !== "python") return;
        checks++;
        const r = run(p.solution, p.stdin ?? "");
        if (r.status !== 0) return fail(`${where} › practice ${i + 1}`, `solution raised:\n${r.stderr.trim().split("\n").slice(-2).join("\n")}`);
        if (p.output !== undefined && norm(r.stdout) !== norm(p.output))
          fail(`${where} › practice ${i + 1}`, `output differs\n  expected: ${JSON.stringify(norm(p.output))}\n  actual:   ${JSON.stringify(norm(r.stdout))}`);
      });
      L.quiz.forEach((q, i) => {
        checks++;
        if (!(q.answer >= 0 && q.answer < q.options.length)) fail(`${where} › quiz ${i + 1}`, "answer index out of range");
      });
    }
  }
}
// Interview-practice bank: unique ids, valid answers, known categories, real lesson links, and
// "what does this print?" questions whose code really prints the marked option.
{
  const bank = require(join(out, "question-bank.js"));
  const { tracks: allTracks } = require(join(out, "curriculum.js"));
  const cats = new Set(bank.mcqCategories.map((c) => c.slug));
  const ids = new Set(), texts = new Map();
  for (const q of bank.mcqs) {
    const where = `question bank › ${q.id}`;
    checks++;
    if (ids.has(q.id)) fail(where, "duplicate id");
    ids.add(q.id);
    if (!cats.has(q.category)) fail(where, `unknown category ${q.category}`);
    if (q.options.length < 2 || !(q.answer >= 0 && q.answer < q.options.length)) fail(where, "answer index out of range");
    if (new Set(q.options).size !== q.options.length) fail(where, "duplicate options");
    const key = q.category + "|" + q.q + "|" + (q.code ?? "");
    if (texts.has(key)) fail(where, `same question as ${texts.get(key)}`);
    texts.set(key, q.id);
    if (q.learn) {
      const [t, l] = q.learn.split("/");
      const ok = allTracks.find((x) => x.slug === t)?.modules.some((m) => m.lessons.some((r) => r.slug === l && r.lesson));
      if (!ok) fail(where, `learn link ${q.learn} is not a written lesson`);
    }
    if (q.checkOutput) {
      checks++;
      const r = q.codeLang === "java" ? runJava(q.code, "") : run(q.code, "");
      const expected = q.options[q.answer];
      if (r.status !== 0) fail(where, `code failed:\n${r.stderr.trim().split("\n").slice(-3).join("\n")}`);
      else if (norm(r.stdout) !== norm(expected)) fail(where, `prints ${JSON.stringify(norm(r.stdout))}, but the marked answer is ${JSON.stringify(expected)}`);
    }
  }
  for (const c of cats) if (!bank.mcqs.some((q) => q.category === c)) fail("question bank", `category ${c} has no questions`);
  console.log(`question bank: ${bank.mcqs.length} questions in ${cats.size} categories`);
}
rmSync(out, { recursive: true, force: true });
console.log(`\n${checks} checks, ${failures} failure${failures === 1 ? "" : "s"}${unverified ? ` (${unverified} code samples need external tools and were not run)` : ""}`);
process.exit(failures ? 1 : 0);

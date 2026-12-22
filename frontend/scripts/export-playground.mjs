// Writes every element-playground snippet and its setup files to ../e2e/.generated,
// so e2e/check_playground.sh can run them against the running app.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, "../src/content/playground");
const tmp = resolve(here, "../.playground-export");
const out = resolve(here, "../../e2e/.generated");
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
for (const f of readdirSync(src).filter((f) => f.endsWith(".ts"))) {
  const js = ts.transpileModule(readFileSync(join(src, f), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  writeFileSync(join(tmp, f.replace(/\.ts$/, ".js")), js);
}
writeFileSync(join(tmp, "package.json"), '{"type":"commonjs"}');
const require = createRequire(import.meta.url);
const { ELEMENTS } = require(join(tmp, "index.js"));
const { SETUP } = require(join(tmp, "setup.js"));
rmSync(tmp, { recursive: true, force: true });

rmSync(out, { recursive: true, force: true });
for (const d of ["pw_py", "pw_ts/tests", "sel_py", "sel_java"]) mkdirSync(join(out, d), { recursive: true });
const setup = Object.fromEntries(SETUP.map((s) => [s.file, s.code]));
writeFileSync(join(out, "pw_py", "pytest.ini"), setup["pytest.ini"]);
writeFileSync(join(out, "sel_py", "conftest.py"), setup["conftest.py"]);
writeFileSync(join(out, "pw_ts", "playwright.config.ts"), setup["playwright.config.ts"]);
writeFileSync(join(out, "sel_java", "PlaygroundTest.java"), setup["PlaygroundTest.java"]);

for (const e of ELEMENTS) {
  const name = e.slug.replace(/-/g, "_");
  writeFileSync(join(out, "pw_py", `test_${name}.py`), e.snippets.pw_py);
  writeFileSync(join(out, "sel_py", `test_${name}.py`), e.snippets.sel_py);
  writeFileSync(join(out, "pw_ts", "tests", `${e.slug}.spec.ts`), e.snippets.pw_ts);
  const cls = /class (\w+) extends PlaygroundTest/.exec(e.snippets.sel_java)?.[1];
  if (!cls) throw new Error(`${e.slug}: the Java snippet has no PlaygroundTest class`);
  writeFileSync(join(out, "sel_java", `${cls}.java`), e.snippets.sel_java);
}
console.log(`Exported ${ELEMENTS.length} elements × 4 flavours to ${out}`);

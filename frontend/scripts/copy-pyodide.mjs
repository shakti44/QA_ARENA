// Copies the Pyodide runtime into public/pyodide so it is served from our own origin (no CDN).
import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, "../node_modules/pyodide");
const dest = resolve(here, "../public/pyodide");
const FILES = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

if (!existsSync(src)) { console.error("pyodide not installed; run npm install"); process.exit(1); }
mkdirSync(dest, { recursive: true });
for (const f of FILES) cpSync(resolve(src, f), resolve(dest, f));
const { version } = JSON.parse(readFileSync(resolve(src, "package.json"), "utf8"));
console.log(`pyodide ${version} → public/pyodide (${FILES.length} files)`);

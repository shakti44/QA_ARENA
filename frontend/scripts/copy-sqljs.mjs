// Copies the sql.js (SQLite compiled to WebAssembly) runtime into public/sqljs so it's served from our own origin.
import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, "../node_modules/sql.js");
const dest = resolve(here, "../public/sqljs");
const FILES = ["sql-wasm.js", "sql-wasm.wasm"];

if (!existsSync(src)) { console.error("sql.js not installed; run npm install"); process.exit(1); }
mkdirSync(dest, { recursive: true });
for (const f of FILES) cpSync(resolve(src, "dist", f), resolve(dest, f));
const { version } = JSON.parse(readFileSync(resolve(src, "package.json"), "utf8"));
console.log(`sql.js ${version} → public/sqljs (${FILES.length} files)`);

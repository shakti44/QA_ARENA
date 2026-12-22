// Exports the typed learning content to ../backend/app/content/content.json so the API can seed its
// catalogue (tracks, lessons, practice categories, questions) with the same ids and option order the UI uses.
// Usage: node scripts/export-content.mjs   (then: cd ../backend && .venv/bin/python -m app.seed)
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const here = dirname(fileURLToPath(import.meta.url));
const contentDir = resolve(here, "../src/content");
const tmp = resolve(here, "../.content-export");
const target = resolve(here, "../../backend/app/content/content.json");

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

rmSync(tmp, { recursive: true, force: true });
transpileDir(contentDir, tmp);
writeFileSync(join(tmp, "package.json"), '{"type":"commonjs"}');
const require = createRequire(import.meta.url);
const { tracks } = require(join(tmp, "curriculum.js"));
const { mcqCategories, mcqs } = require(join(tmp, "question-bank.js"));
rmSync(tmp, { recursive: true, force: true });

const out = {
  tracks: tracks.map((t, i) => ({
    slug: t.slug, title: t.title, stage: t.stage, level: t.level, position: i,
    lessons: t.modules.flatMap((m) => m.lessons.map((l) => ({ slug: l.slug, title: l.title, module: m.title, written: Boolean(l.lesson) }))),
  })),
  categories: mcqCategories.map((c, i) => ({ ...c, position: i })),
  questions: mcqs.map((q) => ({
    id: q.id, category: q.category, topic: q.topic, difficulty: q.difficulty, prompt: q.q, code: q.code ?? null,
    options: q.options, answer: q.answer, explanation: q.why, learn: q.learn ?? null,
  })),
};
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(out, null, 1) + "\n");
console.log(`Exported ${out.tracks.length} tracks, ${out.tracks.reduce((n, t) => n + t.lessons.length, 0)} lessons, ` +
  `${out.categories.length} categories, ${out.questions.length} questions → ${target}`);

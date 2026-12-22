// Builds ingestion/data/content.json (reference-PDF extraction, admin review only; git-ignored) from the Phase-1 inventory.
// Temporary static adapter until the FastAPI content API exists (Phase 3/4).
// It only reshapes extracted text. It never adds questions or answers.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const inv = JSON.parse(readFileSync(resolve(here, "data/inventory.json"), "utf8"));
const verify = JSON.parse(readFileSync(resolve(here, "data/coding_verification.json"), "utf8"));

// Platform taxonomy: every category the product promises, including ones with no PDF content yet.
const CATEGORIES = [
  { slug: "manual-testing", name: "Manual Testing", blurb: "Test design, defect life cycle, test planning, Agile QA.", icon: "ClipboardCheck" },
  { slug: "selenium", name: "Selenium", blurb: "WebDriver, waits, locators, POM, frames, windows, Grid.", icon: "MousePointerClick" },
  { slug: "java-automation", name: "Java for QA", blurb: "Core Java, OOP, TestNG, Cucumber, Maven, coding problems.", icon: "Coffee" },
  { slug: "api-testing", name: "API Testing", blurb: "REST, HTTP semantics, Postman, auth, contract checks.", icon: "Webhook" },
  { slug: "automation-tooling", name: "CI/CD & Git", blurb: "Jenkins pipelines, Git workflows for test engineers.", icon: "GitBranch" },
  { slug: "playwright", name: "Playwright", blurb: "Auto-waiting locators, fixtures, tracing, network mocking.", icon: "Theater" },
  { slug: "python-automation", name: "Python & Pytest", blurb: "Python for testers, fixtures, parametrization, plugins.", icon: "FileCode2" },
  { slug: "appium", name: "Appium", blurb: "Android & iOS automation, capabilities, gestures, contexts.", icon: "Smartphone" },
  { slug: "performance-testing", name: "Performance Testing", blurb: "Load modelling, percentiles, bottlenecks, k6/JMeter.", icon: "Gauge" },
  { slug: "ai-testing", name: "AI Quality Engineering", blurb: "Evals, hallucination checks, prompt injection, agent testing.", icon: "Sparkles" },
  { slug: "career", name: "Career & Leadership", blurb: "Managerial-round questions for senior QA roles.", icon: "Briefcase" },
];

const SUB_TO_CAT = {
  "Selenium WebDriver": "selenium", Locators: "selenium",
  "Core Java": "java-automation", TestNG: "java-automation", "Cucumber & BDD": "java-automation",
  Maven: "java-automation", "Java Programs": "java-automation", "Coding Problems": "java-automation",
  "REST & Postman": "api-testing", "Postman & REST": "api-testing",
  Fundamentals: "manual-testing", "Agile & Scrum": "manual-testing",
  "CI/CD & Jenkins": "automation-tooling", Git: "automation-tooling",
  "Managerial Round": "career",
};

const GLYPHS = [[/\uf0b7/g, "•"], [/\uf0e0/g, "→"], [/\uf020/g, " "], [/\u25fb/g, "▫"]];
const clean = (s) => GLYPHS.reduce((acc, [re, r]) => acc.replace(re, r), s);

const CODE_LINE = /(;\s*$|[{}]\s*$|^\s*(public|private|protected|class|import|package|@\w+|def |for\s*\(|if\s*\(|else|return |System\.|driver\.|WebDriver|String |int |List<|Map<|new |try|catch|\/\/|<\/?[a-zA-Z][\w-]*[ >]|mvn |git |npm |pip |Given |When |Then |And |Feature:|Scenario))/;

/** Split raw extracted text into prose / code / list blocks for rendering. */
function toBlocks(raw) {
  const lines = clean(raw).split("\n").map((l) => l.replace(/\s+$/, ""));
  const blocks = [];
  const push = (type, text) => {
    const last = blocks[blocks.length - 1];
    if (last && last.type === type && type !== "bullet") last.text += (type === "code" ? "\n" : " ") + text;
    else blocks.push({ type, text });
  };
  let depth = 0; // brace depth: inside an open {...} every line is code, even wrapped comments
  for (const line of lines) {
    const t = line.trim();
    if (!t) { if (depth <= 0) blocks.push({ type: "break", text: "" }); continue; }
    if (/^Page \|? ?\d+$/.test(t) || /^=====PAGE/.test(t)) continue;
    if (depth > 0 || CODE_LINE.test(t)) {
      push("code", line.replace(/^ /, ""));
      depth += (t.match(/{/g) || []).length - (t.match(/}/g) || []).length;
      if (depth < 0) depth = 0;
    }
    else if (/^[•▫o]\s/.test(t) || /^(✅|❌|📌|→)/.test(t)) blocks.push({ type: "bullet", text: t.replace(/^[•▫]\s*/, "") });
    else {
      const last = blocks[blocks.length - 1];
      if (last && last.type === "bullet" && /^[a-z(]/.test(t)) last.text += " " + t; // wrapped bullet
      else push("prose", t);
    }
  }
  // collapse breaks, drop leading/trailing breaks
  return blocks.filter((b, i, a) => b.type !== "break" || (i > 0 && a[i - 1].type !== "break" && i < a.length - 1));
}

const items = inv.items.map((it) => {
  const v = verify[it.id];
  const flags = [...it.flags];
  if (v && !v.ok) flags.push(`stated_output_mismatch: PDF says "${v.stated}", program prints "${v.actual}"`);
  return {
    id: it.id,
    category: SUB_TO_CAT[it.subcategory] ?? "automation-tooling",
    topic: it.subcategory,
    question: clean(it.question),
    // Where running the code disproved the stated output, show the verified output instead.
    blocks: toBlocks(v && !v.ok ? it.answer.replace(/Output:[\s\S]*$/, `Output:\n${v.actual.split(" ").join("\n")}`) : it.answer),
    difficulty: it.difficulty ?? null, // only the API PDF states difficulty; others stay unrated
    contentType: it.content_type,
    source: { type: "pdf", file: it.source_file, page: it.page },
    review: "pending", // not yet through admin review (Phase 4)
    flags,
  };
});

const categories = CATEGORIES.map((c) => {
  const mine = items.filter((i) => i.category === c.slug);
  const topics = [...new Set(mine.map((i) => i.topic))].map((t) => ({ name: t, count: mine.filter((i) => i.topic === t).length }));
  return { ...c, count: mine.length, topics };
});

const files = Object.entries(inv.files).map(([name, m]) => ({ name, pages: m.pages }));
writeFileSync(resolve(here, "data/content.json"), JSON.stringify({ generatedFrom: "ingestion/data/inventory.json", files, categories, items }));
console.log(`content.json: ${items.length} items, ${categories.filter((c) => c.count).length}/${categories.length} categories populated`);

// Interview practice: one multiple-choice bank built from
//  1. every lesson's quiz (so learners can practise what they studied), and
//  2. extra interview-style questions in ./mcq (written in our own words).
import { tracks } from "./curriculum";
import { foundationMcqs } from "./mcq/foundations";
import { automationMcqs } from "./mcq/automation";
import { sdetInterviewMcqs } from "./mcq/sdet-interview";
import { frameworkMcqs } from "./mcq/frameworks";
import { lessonLinkedFoundationMcqs, lessonLinkedAutomationMcqs, lessonLinkedBasicsMcqs, lessonLinkedPromptMcqs } from "./mcq/lesson-linked";
import { shuffleChoices } from "./shuffle";
import type { Level, Mcq, McqCategory } from "./types";

export const mcqCategories: McqCategory[] = [
  { slug: "manual-testing", name: "Manual Testing", blurb: "Fundamentals, test design, defects, Agile QA.", icon: "ClipboardCheck" },
  { slug: "java-automation", name: "Java for QA", blurb: "Core Java, OOP, collections, exceptions, Cucumber.", icon: "Coffee" },
  { slug: "python-automation", name: "Python & Pytest", blurb: "Python for testers, OOP, fixtures, parametrize.", icon: "FileCode2" },
  { slug: "sql", name: "SQL for Testers", blurb: "Queries, joins, aggregates, data checks.", icon: "Database" },
  { slug: "selenium", name: "Selenium", blurb: "WebDriver, locators, waits, POM, TestNG, Grid.", icon: "MousePointerClick" },
  { slug: "playwright", name: "Playwright", blurb: "Locators, auto-waiting, fixtures, mocking, tracing.", icon: "Theater" },
  { slug: "api-testing", name: "API Testing", blurb: "HTTP, REST, Postman, Rest Assured, security checks.", icon: "Webhook" },
  { slug: "appium", name: "Appium", blurb: "Android & iOS automation, capabilities, gestures.", icon: "Smartphone" },
  { slug: "performance-testing", name: "Performance Testing", blurb: "Load models, percentiles, JMeter, bottlenecks.", icon: "Gauge" },
  { slug: "frameworks", name: "Framework Development", blurb: "Hybrid, data-driven, keyword, BDD and Robot Framework in Java and Python.", icon: "Blocks" },
  { slug: "automation-tooling", name: "Git & CI/CD", blurb: "Git workflows, Maven, Jenkins, GitHub Actions.", icon: "GitBranch" },
  { slug: "ai-testing", name: "AI Quality Engineering", blurb: "Evals, hallucinations, prompt injection, agents.", icon: "Sparkles" },
  { slug: "career", name: "SDET & Leadership", blurb: "Frameworks, strategy, estimation, managerial rounds.", icon: "Briefcase" },
];

const fromLessons: Mcq[] = tracks.flatMap((t) => {
  const category = t.practiceCategory ?? "manual-testing";
  return t.modules.flatMap((m) =>
    m.lessons.flatMap((ref) =>
      (ref.lesson?.quiz ?? []).map((q, i): Mcq => ({
        id: `${t.slug}.${ref.slug}.${i + 1}`,
        category,
        topic: m.title,
        difficulty: t.level as Level,
        q: q.q,
        options: q.options,
        answer: q.answer,
        why: q.why,
        learn: `${t.slug}/${ref.slug}`,
      })),
    ),
  );
});

export const mcqs: Mcq[] = [...foundationMcqs, ...automationMcqs, ...sdetInterviewMcqs, ...lessonLinkedFoundationMcqs, ...lessonLinkedAutomationMcqs, ...lessonLinkedBasicsMcqs, ...lessonLinkedPromptMcqs, ...frameworkMcqs, ...fromLessons].map((q) => shuffleChoices(q, q.id));

export const getMcq = (id: string) => mcqs.find((q) => q.id === id);
export const mcqsIn = (category: string) => mcqs.filter((q) => q.category === category);
export const getMcqCategory = (slug: string) => mcqCategories.find((c) => c.slug === slug);

export function topicsIn(category: string) {
  const counts = new Map<string, number>();
  for (const q of mcqsIn(category)) counts.set(q.topic, (counts.get(q.topic) ?? 0) + 1);
  return [...counts].map(([name, count]) => ({ name, count }));
}

/** Title of the lesson a question links to (for "Study this" links). */
export function learnTitle(learn?: string) {
  if (!learn) return undefined;
  const [trackSlug, lessonSlug] = learn.split("/");
  const track = tracks.find((t) => t.slug === trackSlug);
  const ref = track?.modules.flatMap((m) => m.lessons).find((l) => l.slug === lessonSlug);
  return ref?.lesson ? { href: `/learn/${trackSlug}/${lessonSlug}`, title: ref.title, track: track!.title } : undefined;
}

/** Question plus its "Study this" lesson link, ready to hand to client components. */
export const toView = (q: Mcq) => ({ ...q, lesson: learnTitle(q.learn) });

/** Every written lesson's "Study this" link, keyed "track/lesson" (for questions loaded at runtime). */
export function lessonLinks() {
  const out: Record<string, { href: string; title: string; track: string }> = {};
  for (const t of tracks) for (const m of t.modules) for (const l of m.lessons)
    if (l.lesson) out[`${t.slug}/${l.slug}`] = { href: `/learn/${t.slug}/${l.slug}`, title: l.title, track: t.title };
  return out;
}

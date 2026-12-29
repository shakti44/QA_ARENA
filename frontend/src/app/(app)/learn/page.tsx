import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Compass } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CategoryIcon } from "@/components/category-icon";
import { ProgressBar } from "@/components/lesson/progress";
import { flatLessons, stages, trackStats, tracks } from "@/content/curriculum";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Learning hub" };

const STAGE_NOTE: Record<number, string> = {
  2: "Pick one language and finish it before moving on. Java pairs with Selenium; Python pairs with pytest and Playwright. Then do SQL.",
  3: "Do web automation first (Selenium or Playwright), then API testing. Mobile, BDD and performance build on those two. Finish with Framework development to tie it all together.",
};

/** One clear order through the courses. "Choose one" steps share a number. */
const PATH: Record<string, { step: number; tag: "Required" | "Choose one" | "Optional" }> = {
  "manual-testing": { step: 1, tag: "Required" },
  "java-for-testers": { step: 2, tag: "Choose one" },
  "python-for-testers": { step: 2, tag: "Choose one" },
  "sql-for-testers": { step: 3, tag: "Required" },
  "selenium-webdriver": { step: 4, tag: "Choose one" },
  playwright: { step: 4, tag: "Choose one" },
  "api-testing": { step: 5, tag: "Required" },
  appium: { step: 6, tag: "Optional" },
  "bdd-cucumber": { step: 7, tag: "Optional" },
  "performance-testing": { step: 8, tag: "Optional" },
  "framework-development": { step: 9, tag: "Required" },
  git: { step: 10, tag: "Required" },
  "ci-cd": { step: 11, tag: "Required" },
  "sdet-engineering": { step: 12, tag: "Required" },
  "prompt-engineering": { step: 13, tag: "Optional" },
  "ai-testing": { step: 14, tag: "Optional" },
};

const STARTS = [
  { who: "I'm completely new to testing", go: "Start at step 1", href: "/learn/manual-testing" },
  { who: "I know manual testing, not coding", go: "Start at step 2", href: "#level-2" },
  { who: "I can code and want automation", go: "Start at step 4", href: "#level-3" },
  { who: "I automate already and want SDET", go: "Start at step 12", href: "#level-6" },
];

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-12">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Learning hub</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">The QA career roadmap</h1>
        <p className="mt-3 max-w-2xl text-fg-mid">
          Follow the levels in order to grow from manual tester to automation engineer to SDET.
          Every lesson starts from scratch, then gives you practice and a quick check.
          Already experienced? Jump straight to any level.
        </p>
        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {STARTS.map((s) => (
            <Link key={s.who} href={s.href} className="rounded-lg border border-line bg-bg-1 p-3.5 transition-colors hover:border-accent/40 hover:bg-bg-2">
              <p className="text-sm text-fg-hi">{s.who}</p>
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-accent-hi">{s.go} <ArrowRight className="size-3" /></p>
            </Link>
          ))}
        </div>
        <Link href="/skill-check" className="mt-3 flex items-center gap-3 rounded-lg border border-accent/30 bg-accent/5 p-3.5 transition-colors hover:bg-accent/10">
          <Compass className="size-5 shrink-0 text-accent-hi" />
          <span className="min-w-0 flex-1 text-sm text-fg-hi">Not sure? Take the skill check. A few questions per course find the exact lesson to start from.</span>
          <ArrowRight className="size-4 shrink-0 text-accent-hi" />
        </Link>
      </header>

      <ol className="relative">
        {stages.map((s, si) => {
          const ts = tracks.filter((t) => t.stage === s.n).sort((a, b) => (PATH[a.slug]?.step ?? 99) - (PATH[b.slug]?.step ?? 99));
          return (
            <li key={s.n} id={`level-${s.n}`} className="relative scroll-mt-20 grid grid-cols-[40px_1fr] gap-5 pb-12 last:pb-0 md:grid-cols-[56px_1fr]">
              {si < stages.length - 1 && <span className="absolute top-12 bottom-0 left-[19px] w-px bg-gradient-to-b from-line-strong to-line md:left-[27px]" />}
              <span className={cn("relative z-10 grid size-10 place-items-center rounded-full border font-mono text-sm md:size-14 md:text-base",
                s.n === 1 ? "border-accent/60 bg-accent/10 text-accent-hi shadow-[0_0_24px_-4px_rgba(16,185,129,.5)]" : "border-line-strong bg-bg-1 text-fg-mid")}>
                {s.n}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2 pt-1.5 md:pt-3">
                  <h2 className="text-xl font-semibold tracking-tight">Level {s.n}: {s.title}</h2>
                  {s.n === 1 && <Badge tone="accent">Start here</Badge>}
                </div>
                <p className="mt-1 text-fg-mid">{s.summary}</p>
                {STAGE_NOTE[s.n] && <p className="mt-1 text-sm text-fg-lo">{STAGE_NOTE[s.n]}</p>}
                <div className={cn("mt-5 grid gap-3", ts.length > 1 && "sm:grid-cols-2")}>
                  {ts.map((t) => {
                    const st = trackStats(t);
                    const keys = flatLessons(t).filter((l) => l.lesson).map((l) => `${t.slug}/${l.slug}`);
                    return (
                      <Link key={t.slug} href={`/learn/${t.slug}`}
                        className="group flex flex-col rounded-[var(--radius-card)] border border-line bg-bg-1 p-5 transition-colors hover:border-accent/40 hover:bg-bg-2">
                        <div className="flex items-start gap-4">
                          <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-bg-2 text-accent-hi">
                            <CategoryIcon name={t.icon} className="size-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            {PATH[t.slug] && (
                              <p className="mb-1 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                                <span className="text-accent-hi">Step {PATH[t.slug].step}</span>
                                <span className={cn(PATH[t.slug].tag === "Optional" ? "text-fg-lo" : PATH[t.slug].tag === "Choose one" ? "text-amber-300/90" : "text-fg-mid")}>{PATH[t.slug].tag}</span>
                              </p>
                            )}
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-medium">{t.title}</h3>
                              <ArrowRight className="size-4 text-fg-lo transition-transform group-hover:translate-x-0.5 group-hover:text-accent-hi" />
                            </div>
                            <p className="mt-1 text-sm text-fg-lo">{t.summary}</p>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center gap-3 text-xs text-fg-lo">
                          <span>{t.modules.length} modules</span><span>·</span><span>{st.total} lessons</span>
                          {st.written < st.total && <Badge className="ml-auto">{st.written ? `${st.written} ready` : "Being written"}</Badge>}
                        </div>
                        {st.written > 0 && <ProgressBar keys={keys} className="mt-3" />}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

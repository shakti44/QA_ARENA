import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CategoryIcon } from "@/components/category-icon";
import { ProgressBar } from "@/components/lesson/progress";
import { flatLessons, stages, trackStats, tracks } from "@/content/curriculum";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Learning hub" };

const STAGE_NOTE: Record<number, string> = {
  2: "Pick one language to start: Java or Python. Add SQL alongside it.",
  3: "Start with web (Selenium or Playwright) and API. Mobile, BDD and performance build on them.",
};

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
      </header>

      <ol className="relative">
        {stages.map((s, si) => {
          const ts = tracks.filter((t) => t.stage === s.n);
          return (
            <li key={s.n} className="relative grid grid-cols-[40px_1fr] gap-5 pb-12 last:pb-0 md:grid-cols-[56px_1fr]">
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

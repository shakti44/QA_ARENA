import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { CategoryIcon } from "@/components/category-icon";
import { SearchResults, type IndexEntry } from "@/components/interview/search-results";
import { mcqCategories, mcqs, topicsIn } from "@/content/question-bank";

export const metadata: Metadata = { title: "Interview practice" };

export default function InterviewPage() {
  const catName = Object.fromEntries(mcqCategories.map((c) => [c.slug, c.name]));
  const index: IndexEntry[] = mcqs.map((q) => ({ id: q.id, q: q.q + (q.code ? " " + q.code : ""), label: q.q, topic: q.topic, cat: q.category, catName: catName[q.category] }));
  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Interview practice</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Question bank</h1>
        <p className="mt-2 max-w-2xl text-fg-mid">
          {mcqs.length} multiple-choice questions across {mcqCategories.length} disciplines. Pick an answer, see instantly whether
          you&apos;re right and why, and jump to the lesson that teaches it. Try a timed mock interview when you&apos;re ready.
        </p>
      </header>

      <Suspense fallback={null}>
        <SearchResults index={index} />
      </Suspense>

      <div className="grid gap-3 md:grid-cols-2">
        {mcqCategories.map((c) => {
          const topics = topicsIn(c.slug);
          const count = topics.reduce((n, t) => n + t.count, 0);
          return (
            <Link key={c.slug} href={`/interview/${c.slug}`}
              className="group min-w-0 rounded-[var(--radius-card)] border border-line bg-bg-1 p-5 transition-colors hover:border-accent/40 hover:bg-bg-2">
              <div className="flex items-center gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-bg-2 text-accent-hi">
                  <CategoryIcon name={c.icon} className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-medium">{c.name}</h2>
                    <span className="font-mono text-xs text-fg-mid">{count} questions</span>
                  </div>
                  <p className="truncate text-sm text-fg-lo">{c.blurb}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {topics.slice(0, 6).map((t) => <Badge key={t.name}>{t.name} <span className="text-fg-lo">{t.count}</span></Badge>)}
                {topics.length > 6 && <Badge>+{topics.length - 6} more</Badge>}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

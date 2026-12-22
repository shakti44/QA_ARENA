"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ChevronRight } from "lucide-react";

export type IndexEntry = { id: string; q: string; label: string; topic: string; cat: string; catName: string };

/** Client-side search over question text and code until Postgres full-text search exists (Phase 3). */
export function SearchResults({ index }: { index: IndexEntry[] }) {
  const q = (useSearchParams().get("q") ?? "").trim();
  const results = useMemo(() => {
    if (!q) return [];
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return index.filter((e) => {
      const hay = `${e.q} ${e.topic}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [q, index]);
  if (!q) return null;
  return (
    <section className="mb-12">
      <h2 className="mb-3 text-sm text-fg-mid">
        <span className="font-mono text-fg-hi">{results.length}</span> result{results.length === 1 ? "" : "s"} for “{q}”
      </h2>
      {results.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-line p-6 text-sm text-fg-lo">
          Nothing matches yet. Try a broader term like “wait”, “xpath” or “status code”.
        </p>
      ) : (
        <ul className="divide-y divide-line/70 overflow-hidden rounded-[var(--radius-card)] border border-line bg-bg-1">
          {results.slice(0, 50).map((r) => (
            <li key={r.id}>
              <Link href={`/interview/q/${r.id}`} className="group flex items-center gap-4 px-4 py-3 text-sm hover:bg-bg-2">
                <span className="flex-1">{r.label}</span>
                <span className="hidden text-xs text-fg-lo sm:block">{r.catName} · {r.topic}</span>
                <ChevronRight className="size-4 text-fg-lo group-hover:text-accent-hi" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

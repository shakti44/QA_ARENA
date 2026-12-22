"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Bookmark, BookmarkX, ChevronRight, Play } from "lucide-react";
import { DifficultyBadge } from "@/components/ui/badge";
import { RichText } from "@/components/lesson/rich-text";
import { useLocalStore } from "@/lib/local-store";
import { useAccount } from "@/lib/account";
import { fetchPublished } from "@/lib/published";
import type { Level } from "@/content/types";

const noop = () => () => {};

export type BookmarkIndexItem = { id: string; q: string; category: string; topic: string; difficulty: Level };

export function BookmarkList({ index, categories }: { index: BookmarkIndexItem[]; categories: { slug: string; name: string }[] }) {
  const { bookmarks, answers, toggleBookmark } = useLocalStore();
  const { status } = useAccount();
  const [published, setPublished] = useState<BookmarkIndexItem[]>([]);
  // Bookmarks live in browser storage, so render the list only after hydration (the server has none).
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const needsRemote = bookmarks.some((id) => id.startsWith("ref-"));
  useEffect(() => {
    if (!needsRemote) return;
    let live = true;
    fetchPublished().then((qs) => { if (live) setPublished(qs.map(({ id, q, category, topic, difficulty }) => ({ id, q, category, topic, difficulty }))); });
    return () => { live = false; };
  }, [needsRemote]);

  const byId = useMemo(() => new Map([...index, ...published].map((q) => [q.id, q])), [index, published]);
  const saved = bookmarks.map((id) => byId.get(id)).filter((q): q is BookmarkIndexItem => !!q);
  const groups = categories.map((c) => ({ ...c, items: saved.filter((q) => q.category === c.slug) })).filter((g) => g.items.length);

  if (!ready) return <div className="h-64 animate-pulse rounded-xl bg-bg-1" />;
  if (saved.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-bg-1 p-10 text-center">
        <Bookmark className="mx-auto size-8 text-fg-lo" strokeWidth={1.5} />
        <p className="mt-4 font-medium text-fg-hi">No bookmarks yet</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-fg-mid">
          In Interview practice, tap the bookmark icon on any question to save it here for revision.
          {status !== "signed-in" && " Sign in to keep your bookmarks on every device."}
        </p>
        <Link href="/interview" className="mt-5 inline-flex h-9 items-center rounded-[var(--radius-control)] bg-accent px-4 text-sm font-medium text-bg-0 hover:bg-accent-hi">
          Go to Interview practice
        </Link>
      </div>
    );
  }

  const answered = saved.filter((q) => answers[q.id] !== undefined).length;
  return (
    <div className="space-y-8">
      <p className="text-sm text-fg-lo">
        {saved.length} saved {saved.length === 1 ? "question" : "questions"} · {answered} answered
        {status !== "signed-in" && " · saved in this browser only. Sign in to keep them on every device."}
      </p>
      {groups.map((g) => (
        <section key={g.slug} aria-labelledby={`bm-${g.slug}`}>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <h2 id={`bm-${g.slug}`} className="text-sm font-medium text-fg-hi">
              {g.name} <span className="font-mono text-xs text-fg-lo">{g.items.length}</span>
            </h2>
            <Link href={`/interview/${g.slug}?show=saved`} className="ml-auto inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-hi">
              <Play className="size-3.5" /> Practise these
            </Link>
          </div>
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-bg-1">
            {g.items.map((q) => (
              <li key={q.id} className="flex items-center gap-3 px-4 py-3">
                <Link href={`/interview/q/${encodeURIComponent(q.id)}`} className="group flex min-w-0 flex-1 items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-fg-hi group-hover:text-accent-hi"><RichText text={q.q} /></p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-fg-lo">
                      <span>{q.topic}</span>
                      <DifficultyBadge level={q.difficulty} />
                      {answers[q.id] !== undefined && <span>Answered</span>}
                    </div>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-fg-lo" />
                </Link>
                <button onClick={() => toggleBookmark(q.id)} aria-label={`Remove bookmark: ${q.q.replaceAll("`", "")}`}
                  className="grid size-8 shrink-0 place-items-center rounded-md text-fg-lo hover:bg-bg-2 hover:text-fg-hi">
                  <BookmarkX className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

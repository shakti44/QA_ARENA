import type { Metadata } from "next";
import { BookmarkList, type BookmarkIndexItem } from "@/components/bookmarks/bookmark-list";
import { mcqCategories, mcqs } from "@/content/question-bank";

export const metadata: Metadata = { title: "Bookmarks" };

export default function Page() {
  // A compact index (no options, answers or explanations) so the page stays light; each row opens the full question.
  const index: BookmarkIndexItem[] = mcqs.map((q) => ({ id: q.id, q: q.q, category: q.category, topic: q.topic, difficulty: q.difficulty }));
  const categories = mcqCategories.map((c) => ({ slug: c.slug, name: c.name }));
  return (
    <div className="mx-auto max-w-4xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Bookmarks</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi">Saved questions</h1>
      <p className="mt-2 max-w-2xl text-fg-mid">Questions you bookmarked in Interview practice, grouped by skill. Practise them again or remove the ones you&apos;ve mastered.</p>
      <div className="mt-8"><BookmarkList index={index} categories={categories} /></div>
    </div>
  );
}

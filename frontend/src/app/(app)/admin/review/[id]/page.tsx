import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/admin-gate";
import { ReviewItem } from "@/components/admin/review-item";
import { tracks } from "@/content/curriculum";
import { mcqCategories } from "@/content/question-bank";

export const metadata: Metadata = { title: "Review item" };
// The admin gate (layout) hides this page from non-admins, so it can't be prerendered for instant-navigation checks.
export const instant = false;

export default function Page({ params }: PageProps<"/admin/review/[id]">) {
  const categories = mcqCategories.map((c) => ({ value: c.slug, label: c.name }));
  const lessons = tracks.flatMap((t) => t.modules.flatMap((m) => m.lessons.filter((l) => l.lesson)
    .map((l) => ({ value: `${t.slug}/${l.slug}`, label: `${t.title} · ${l.title}` }))));
  return (
    <div className="mx-auto max-w-7xl">
      <AdminGate>
        <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-bg-1" />}>
          {params.then(({ id }) => <ReviewItem id={Number(id)} categories={categories} lessons={lessons} />)}
        </Suspense>
      </AdminGate>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { SingleQuestion } from "./single-question";
import type { McqView } from "./mcq-card";
import { fetchPublished, type LessonLinks } from "@/lib/published";

/** A question published from the admin area: loaded from the API rather than built into the site. */
export function RemoteQuestion({ id, lessons, categoryNames }: { id: string; lessons: LessonLinks; categoryNames: Record<string, string> }) {
  const [q, setQ] = useState<McqView | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    fetchPublished().then((all) => {
      const found = all.find((x) => x.id === id);
      if (live) setQ(found ? { ...found, lesson: found.learn ? lessons[found.learn] : undefined } : null);
    });
    return () => { live = false; };
  }, [id, lessons]);

  if (q === undefined) return <div className="mx-auto h-72 max-w-3xl animate-pulse rounded-xl bg-bg-1" />;
  if (q === null) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-line bg-bg-1 p-8 text-center">
        <p className="font-medium text-fg-hi">This question isn&apos;t available.</p>
        <Link href="/interview" className="mt-3 inline-block text-sm text-accent">Back to Interview practice</Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/interview/${q.category}`} className="mb-6 inline-flex items-center gap-1.5 text-sm text-fg-lo hover:text-fg-hi">
        <ArrowLeft className="size-4" /> {categoryNames[q.category] ?? "Interview practice"}
      </Link>
      <SingleQuestion q={q} />
    </div>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Repeat } from "lucide-react";
import { getRevision, type Summary } from "@/lib/revision";

/** Dashboard strip: how many questions are due for revision (signed-in only, hidden when there's nothing in revision). */
export function RevisionNudge() {
  const [s, setS] = useState<Summary | null>(null);
  useEffect(() => { getRevision().then(setS).catch(() => {}); }, []);
  if (!s || s.total === 0) return null;
  return (
    <Link href="/revision" className="group flex items-center gap-3 rounded-xl border border-line bg-bg-1 px-5 py-4 hover:border-accent/40">
      <span className="grid size-9 place-items-center rounded-lg border border-line bg-bg-2"><Repeat className="size-4 text-accent" /></span>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-fg-hi">{s.due_count ? `${s.due_count} question${s.due_count === 1 ? "" : "s"} due for revision` : "Revision: all caught up"}</p>
        <p className="text-[13px] text-fg-mid">{s.total} in revision · {s.mastered} mastered · {s.reviewed_today} reviewed today</p>
      </div>
      <span className="inline-flex items-center gap-1 text-[13px] font-medium text-accent-hi">{s.due_count ? "Review now" : "Open"} <ArrowRight className="size-3.5" /></span>
    </Link>
  );
}

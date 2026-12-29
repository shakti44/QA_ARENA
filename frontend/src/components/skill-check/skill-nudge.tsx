"use client";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { useSkillResult } from "@/lib/skill-check-store";

/** Points new learners at the skill check, and returning ones at the lesson it picked. */
export function SkillNudge() {
  const r = useSkillResult();
  if (r === undefined) return null;
  const next = r?.courses.find((c) => c.start);
  const href = r && next?.start ? `/learn/${next.track}/${next.start.slug}` : "/skill-check";
  return (
    <Link href={href} className="group flex items-center gap-3 rounded-xl border border-line bg-bg-1 px-5 py-4 hover:border-accent/40">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-bg-2"><Compass className="size-4 text-accent" /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-fg-hi">{!r ? "Not sure where to start?" : next?.start ? `Next up: ${next.start.title}` : "You cleared every course you checked"}</p>
        <p className="text-[13px] text-fg-mid">{!r ? "Take the skill check: a few questions per course find the lesson to start from." : next ? `${next.title} · picked by your skill check` : "Retake the skill check with other courses."}</p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-accent-hi">{!r ? "Take it" : next ? "Continue" : "Open"} <ArrowRight className="size-3.5" /></span>
    </Link>
  );
}

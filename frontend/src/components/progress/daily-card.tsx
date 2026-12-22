"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarCheck, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { DIFFICULTY_TONE } from "@/lib/challenges";
import { useAccount } from "@/lib/account";
import type { Daily } from "@/lib/progress";

/** Today's challenge: the same one for everyone on a UTC day, with a bonus for solving it that day. */
export function DailyCard({ compact = false }: { compact?: boolean }) {
  const { status } = useAccount();
  const [d, setD] = useState<Daily | null>(null);
  useEffect(() => {
    if (status === "loading") return;
    api<Daily>("/daily", { auth: status === "signed-in" }).then(setD).catch(() => setD(null));
  }, [status]);
  if (!d?.challenge) return null;
  const c = d.challenge;
  return (
    <div className="relative overflow-hidden rounded-xl border border-accent/30 bg-gradient-to-br from-accent/10 via-bg-1 to-bg-1 p-5">
      <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-wider text-accent-hi">
        <CalendarCheck className="size-4" /> Daily challenge · {new Date(`${d.date}T00:00:00Z`).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })}
      </div>
      <h3 className="mt-2 text-lg font-semibold text-fg-hi">{c.title}</h3>
      {!compact && <p className="mt-1 max-w-xl text-[13.5px] text-fg-mid">{c.summary}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-fg-lo">
        <Badge tone={DIFFICULTY_TONE[c.difficulty] ?? "neutral"}>{c.difficulty}</Badge>
        <span>{c.category}</span><span>·</span><span>{c.xp} XP + {d.bonus} bonus today</span>
        <span>·</span><span>{d.solvers === 0 ? "No one has solved it yet today" : `Solved by ${d.solvers} today`}</span>
      </div>
      <div className="mt-4">
        {d.solved_by_me ? (
          <span className="inline-flex items-center gap-1.5 text-[13.5px] text-accent-hi"><CheckCircle2 className="size-4" /> Solved today, bonus earned</span>
        ) : (
          <Link href={`/challenges/${c.slug}`} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-[13.5px] font-medium text-accent-ink hover:bg-accent-hi">
            Solve it <ArrowRight className="size-4" />
          </Link>
        )}
      </div>
    </div>
  );
}

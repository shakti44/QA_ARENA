"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Bug, CheckCircle2, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DIFFICULTY_TONE } from "@/lib/challenges";
import { labApi } from "@/lib/lab";
import { useAccount } from "@/lib/account";
import type { MissionSummary } from "@/lib/weblab";

export function MissionList() {
  const { status } = useAccount();
  const [list, setList] = useState<MissionSummary[] | null>(null);
  useEffect(() => {
    if (status === "loading") return;
    labApi<MissionSummary[]>("/lab/web/missions").then(setList).catch(() => setList([]));
  }, [status]);
  if (!list) return <div className="grid gap-3 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-40 animate-pulse rounded-xl border border-line bg-bg-1" />)}</div>;
  if (!list.length) return <p className="text-fg-mid">Couldn&apos;t load missions. Is the API running?</p>;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {list.map((m) => (
        <Link key={m.slug} href={`/lab/web/${m.slug}`} className="group flex flex-col gap-2 rounded-xl border border-line bg-bg-1 p-5 transition-colors hover:border-accent/50">
          <div className="flex items-center gap-2">
            {m.kind === "bug_hunt" ? <Bug className="size-4 text-accent" /> : <ListChecks className="size-4 text-accent" />}
            <span className="text-[12px] text-fg-lo">{m.kind === "bug_hunt" ? `Bug hunt · ${m.bug_count} planted bugs` : "Test design"}</span>
            <Badge tone={DIFFICULTY_TONE[m.difficulty] ?? "neutral"} className="ml-auto">{m.difficulty}</Badge>
          </div>
          <h2 className="text-[16px] font-semibold text-fg-hi">{m.title}</h2>
          <p className="text-[13.5px] leading-6 text-fg-mid">{m.summary}</p>
          <div className="mt-auto flex items-center gap-3 pt-1 text-[12.5px]">
            <span className="text-fg-lo">{m.technique}</span>
            <span className="font-mono text-fg-lo">{m.xp} XP</span>
            {m.best_score !== null && (
              <span className={m.best_score === 100 ? "inline-flex items-center gap-1 text-emerald-300" : "text-fg-mid"}>
                {m.best_score === 100 && <CheckCircle2 className="size-3.5" />}Best {m.best_score}%
              </span>
            )}
            <ArrowRight className="ml-auto size-4 text-fg-lo transition-transform group-hover:translate-x-0.5" />
          </div>
        </Link>
      ))}
    </div>
  );
}

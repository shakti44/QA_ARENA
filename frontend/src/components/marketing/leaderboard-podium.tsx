"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Crown, Layers } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { fmt, type Leaderboard } from "@/lib/progress";

/** Top three of the all-time board, from the API. With no one ranked yet, an honest empty podium. */
export function LeaderboardPodium() {
  const [board, setBoard] = useState<Leaderboard | null>(null);
  useEffect(() => { api<Leaderboard>("/leaderboard?period=all&limit=3", { auth: false }).then(setBoard).catch(() => {}); }, []);
  const top = board?.entries ?? [];
  const slots = [{ h: "h-24", r: 1, i: 1 }, { h: "h-32", r: 0, i: 0 }, { h: "h-20", r: 2, i: 2 }];
  return (
    <>
      <div className="mx-auto flex max-w-md items-end justify-center gap-4">
        {slots.map((s) => {
          const e = top[s.i];
          return (
            <div key={s.i} className="flex flex-1 flex-col items-center gap-3">
              <div className={cn("grid size-11 place-items-center rounded-full border text-sm font-semibold",
                e ? "border-accent/40 bg-accent/10 text-accent" : "border-dashed border-line-strong text-fg-lo")}>
                {e ? e.display_name.slice(0, 1).toUpperCase() : s.i === 0 ? <Crown className="size-4" /> : <Layers className="size-4" />}
              </div>
              {e && (e.username
                ? <Link href={`/u/${e.username}`} className="max-w-full truncate text-[13px] text-fg-hi hover:text-accent-hi">{e.display_name}</Link>
                : <span className="max-w-full truncate text-[13px] text-fg-lo">{e.display_name}</span>)}
              <div className={cn("w-full rounded-t-lg border border-b-0", e ? "border-accent/30 bg-accent/5" : "border-dashed border-line-strong bg-bg-2/40", s.h)}>
                <div className="pt-3 text-center font-mono text-sm text-fg-lo">#{e ? e.rank : s.i + 1}</div>
                {e && <div className="text-center font-mono text-[12px] text-accent-hi">{fmt(e.xp)} XP</div>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-8 text-center">
        {top.length ? (
          <>
            <p className="font-medium">{board!.participants} tester{board!.participants === 1 ? "" : "s"} ranked so far</p>
            <Link href="/leaderboard" className="mt-1 inline-block text-sm text-accent-hi hover:underline">See the full leaderboard</Link>
          </>
        ) : (
          <>
            <p className="font-medium">No one is ranked yet</p>
            <p className="mt-1 text-sm text-fg-lo">Solve a challenge or finish a lab mission to be the first.</p>
          </>
        )}
      </div>
    </>
  );
}

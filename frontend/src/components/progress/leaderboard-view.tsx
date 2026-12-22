"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Crown, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import { useAccount } from "@/lib/account";
import { cn } from "@/lib/utils";
import { fmt, type Leaderboard } from "@/lib/progress";

const PERIODS = [["week", "This week"], ["month", "This month"], ["all", "All time"]] as const;
const CATS: [string, string][] = [["", "All skills"], ["coding", "Coding"], ["automation", "Automation"], ["api", "API"], ["manual", "Manual"], ["mobile", "Mobile"]];

export function LeaderboardView() {
  const { status } = useAccount();
  const [period, setPeriod] = useState<"week" | "month" | "all">("week");
  const [category, setCategory] = useState("");
  const [data, setData] = useState<Leaderboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (status === "loading") return;
    const q = new URLSearchParams({ period, ...(category ? { category } : {}) });
    api<Leaderboard>(`/leaderboard?${q}`, { auth: status === "signed-in" }).then((d) => { setData(d); setError(null); })
      .catch((e) => setError((e as Error).message));
  }, [period, category, status]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Period" className="inline-flex rounded-lg border border-line bg-bg-1 p-0.5">
          {PERIODS.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={period === k} onClick={() => setPeriod(k)}
              className={cn("rounded-md px-3 py-1.5 text-[13px]", period === k ? "bg-bg-3 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>{label}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label="Skill area">
          {CATS.map(([k, label]) => (
            <button key={k} aria-pressed={category === k} onClick={() => setCategory(k)}
              className={cn("rounded-full border px-3 py-1 text-[12.5px]", category === k ? "border-accent/60 bg-accent/10 text-accent-hi" : "border-line text-fg-lo hover:text-fg-hi")}>{label}</button>
          ))}
        </div>
      </div>

      {data?.me && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-[13.5px]">
          <span className="text-fg-mid">You</span>
          <span className="font-mono text-fg-hi">{data.me.rank ? `#${data.me.rank}` : "Not ranked yet"}</span>
          <span className="font-mono text-accent-hi">{fmt(data.me.xp)} XP</span>
          {!data.me.rank && <span className="text-fg-lo">Earn XP in this period to appear on the board.</span>}
        </div>
      )}
      {status === "signed-out" && <p className="text-[13px] text-fg-lo"><Link href="/login" className="text-accent-hi hover:underline">Sign in</Link> to see your own rank.</p>}

      {error ? <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">Couldn&apos;t load the leaderboard: {error}</p>
        : !data ? <div className="h-80 animate-pulse rounded-xl bg-bg-1" />
        : data.entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line p-10 text-center">
            <Trophy className="mx-auto size-7 text-fg-lo" />
            <p className="mt-3 font-medium text-fg-hi">No one has earned XP here {period === "all" ? "yet" : period === "week" ? "this week" : "this month"}.</p>
            <p className="mt-1 text-sm text-fg-mid">Solve a challenge or finish a lab mission and you&apos;ll be first on the board.</p>
            <Link href="/challenges" className="mt-4 inline-block text-[13.5px] text-accent-hi hover:underline">Browse challenges</Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-line">
            <table className="w-full text-[13.5px]">
              <thead className="bg-bg-1 text-left text-[12px] text-fg-lo">
                <tr><th className="w-16 px-4 py-2 font-normal">Rank</th><th className="px-4 py-2 font-normal">Tester</th><th className="px-4 py-2 text-right font-normal">XP</th></tr>
              </thead>
              <tbody>
                {data.entries.map((e, i) => (
                  <tr key={i} className={cn("border-t border-line", e.is_me && "bg-accent/5")}>
                    <td className="px-4 py-2.5 font-mono">
                      {e.rank <= 3 ? <span className={cn("inline-flex items-center gap-1", ["text-amber-300", "text-slate-200", "text-[#d4925a]"][e.rank - 1])}><Crown className="size-3.5" />{e.rank}</span> : <span className="text-fg-lo">{e.rank}</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      {e.username ? (
                        <Link href={`/u/${e.username}`} className="text-fg-hi hover:text-accent-hi">{e.display_name} <span className="font-mono text-[12px] text-fg-lo">@{e.username}</span></Link>
                      ) : <span className="text-fg-lo">{e.display_name}</span>}
                      {e.is_me && <span className="ml-2 rounded bg-accent/15 px-1.5 py-0.5 text-[11px] text-accent-hi">you</span>}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-fg-hi">{fmt(e.xp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-line bg-bg-1/50 px-4 py-2 text-[12px] text-fg-lo">
              {data.participants} tester{data.participants === 1 ? "" : "s"} earned XP {period === "all" ? "so far" : `since ${new Date(data.since!).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })}`}.
              XP comes only from server-scored challenges, lab missions, lab tasks and daily bonuses. Private profiles are listed without a name.
            </p>
          </div>
        )}
    </div>
  );
}

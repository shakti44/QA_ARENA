"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Flame, Trophy, Zap } from "lucide-react";
import { api } from "@/lib/api";
import { useAccount } from "@/lib/account";
import { fmt, SOURCE_LABEL, type BadgeItem, type MyStats } from "@/lib/progress";
import { BadgeGrid, NewBadges } from "./badges";
import { Heatmap, SkillBars } from "./heatmap";

export function SignInPrompt({ what }: { what: string }) {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-line bg-bg-1 p-8 text-center">
      <p className="font-medium text-fg-hi">Sign in to see {what}</p>
      <p className="mt-1 text-sm text-fg-mid">XP, streaks and badges are kept with your account, from work the server has scored.</p>
      <Link href="/login" className="mt-4 inline-block rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink hover:bg-accent-hi">Sign in</Link>
    </div>
  );
}

export function useMyProgress() {
  const { status } = useAccount();
  const [stats, setStats] = useState<MyStats | null>(null);
  const [badges, setBadges] = useState<BadgeItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (status !== "signed-in") return;
    // stats first: it also awards anything newly reached, so the badge list that follows is current
    api<MyStats>("/me/stats").then(async (s) => { setStats(s); setBadges(await api<BadgeItem[]>("/me/achievements")); })
      .catch((e) => setError((e as Error).message));
  }, [status]);
  return { status, stats, badges, error };
}

export function StatCard({ icon: Icon, label, value, sub, iconClassName }: { icon: React.ElementType; label: string; value: React.ReactNode; sub?: React.ReactNode; iconClassName?: string }) {
  return (
    <div className="rounded-xl border border-line bg-bg-1 p-4">
      <p className="flex items-center gap-1.5 text-[12px] text-fg-lo"><Icon className={`size-3.5 ${iconClassName ?? ""}`} /> {label}</p>
      <p className="mt-1 font-mono text-2xl text-fg-hi">{value}</p>
      {sub && <p className="mt-0.5 text-[12px] text-fg-lo">{sub}</p>}
    </div>
  );
}

export function ProgressView() {
  const { status, stats, badges, error } = useMyProgress();
  if (status === "signed-out" || status === "disabled") return <SignInPrompt what="your progress" />;
  if (error) return <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">Couldn&apos;t load your progress: {error}</p>;
  if (!stats || !badges) return <div className="h-96 animate-pulse rounded-xl bg-bg-1" />;
  const c = stats.counts;
  const earned = badges.filter((b) => b.earned_at).length;

  return (
    <div className="space-y-8">
      <NewBadges badges={stats.new_achievements} />
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Zap} label="Total XP" value={fmt(stats.xp)} />
        <StatCard icon={Trophy} label="Global rank" value={stats.rank ? `#${stats.rank}` : "–"} sub={stats.rank ? <Link href="/leaderboard" className="hover:text-fg-hi">See the leaderboard</Link> : "Earn XP to get ranked"} />
        <StatCard icon={Flame} label="Current streak" value={`${stats.streak.current} day${stats.streak.current === 1 ? "" : "s"}`} sub={`Longest: ${stats.streak.longest}`} />
        <StatCard icon={Trophy} label="Badges" value={`${earned} / ${badges.length}`} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="rounded-xl border border-line bg-bg-1 p-5">
          <h2 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">XP per week</h2>
          <div className="mt-4 h-48" role="img" aria-label={`XP over the last 12 weeks: ${stats.weekly_xp.map((w) => w.xp).join(", ")}`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weekly_xp} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <XAxis dataKey="week" tickFormatter={(w: string) => new Date(`${w}T00:00:00Z`).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })}
                  tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={18} />
                <YAxis allowDecimals={false} tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} contentStyle={{ background: "#111113", border: "1px solid #27272a", borderRadius: 8, fontSize: 12 }}
                  labelFormatter={(w) => `Week of ${new Date(`${w}T00:00:00Z`).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })}`}
                  formatter={(v) => [`${v} XP`, ""]} separator="" />
                <Bar dataKey="xp" fill="#10B981" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-xl border border-line bg-bg-1 p-5">
          <h2 className="mb-4 text-[13px] font-medium uppercase tracking-wider text-fg-lo">XP by skill area</h2>
          <SkillBars categories={stats.categories} />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-bg-1 p-5">
        <h2 className="mb-4 text-[13px] font-medium uppercase tracking-wider text-fg-lo">Activity</h2>
        <Heatmap days={stats.activity} />
        <dl className="mt-5 grid grid-cols-2 gap-3 text-[13px] sm:grid-cols-4">
          {[["Challenges solved", c.challenges_solved], ["Planted bugs found", c.bugs_found], ["Lab tasks done", c.lab_tasks], ["Perfect missions", c.missions_perfect],
            ["Lessons completed", c.lessons], ["Correct answers", c.correct_answers], ["Mock interviews", c.mocks], ["Daily challenges", c.daily_solved]].map(([k, v]) => (
            <div key={k as string}><dt className="text-fg-lo">{k}</dt><dd className="font-mono text-lg text-fg-hi">{fmt(v as number)}</dd></div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="mb-3 text-[13px] font-medium uppercase tracking-wider text-fg-lo">Badges</h2>
        <BadgeGrid items={[...badges].sort((a, b) => Number(!!b.earned_at) - Number(!!a.earned_at))} />
      </section>

      <section>
        <h2 className="mb-3 text-[13px] font-medium uppercase tracking-wider text-fg-lo">Recent XP</h2>
        {stats.recent.length === 0 ? <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-fg-lo">No XP yet. <Link href="/challenges" className="text-accent-hi hover:underline">Solve a challenge</Link> or try a <Link href="/lab" className="text-accent-hi hover:underline">lab mission</Link>.</p> : (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {stats.recent.map((e, i) => (
              <li key={i} className="flex items-center gap-3 px-4 py-2.5 text-[13.5px]">
                <span className="w-24 shrink-0 text-[12px] text-fg-lo">{SOURCE_LABEL[e.source]}</span>
                <span className="min-w-0 flex-1 truncate text-fg-hi">{e.title}</span>
                <span className="hidden text-[12px] text-fg-lo sm:inline">{new Date(e.created_at).toLocaleDateString()}</span>
                <span className="font-mono text-accent-hi">+{e.amount}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

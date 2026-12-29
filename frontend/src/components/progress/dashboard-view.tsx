"use client";
import Link from "next/link";
import { ArrowRight, BookOpen, Code2, FlaskConical, Flame, Mic, Trophy, Zap } from "lucide-react";
import { useAccount } from "@/lib/account";
import { fmt, SOURCE_LABEL } from "@/lib/progress";
import { BadgeIcon, NewBadges } from "./badges";
import { RevisionNudge } from "@/components/revision/revision-nudge";
import { SkillNudge } from "@/components/skill-check/skill-nudge";
import { DailyCard } from "./daily-card";
import { SignInPrompt, StatCard, useMyProgress } from "./progress-view";
import { Counter, FillBar } from "@/components/motion";

const PLACES = [
  { href: "/learn", icon: BookOpen, title: "Learning hub", body: "Step-by-step lessons, manual testing to CI/CD." },
  { href: "/interview", icon: Mic, title: "Interview practice", body: "Multiple-choice questions and timed mocks." },
  { href: "/challenges", icon: Code2, title: "Coding challenges", body: "Python, Java and pytest, run in a sandbox." },
  { href: "/lab", icon: FlaskConical, title: "Virtual QA Lab", body: "API, web and mobile testing on real apps." },
];

export function DashboardView() {
  const { me } = useAccount();
  const { status, stats, badges, error } = useMyProgress();
  if (status === "signed-out" || status === "disabled") return <SignInPrompt what="your dashboard" />;
  if (error) return <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">Couldn&apos;t load your dashboard: {error}</p>;
  if (!stats || !badges) return <div className="h-96 animate-pulse rounded-xl bg-bg-1" />;
  // closest unearned badges first
  const next = badges.filter((b) => !b.earned_at && b.target).sort((a, b) => (b.progress! / b.target!) - (a.progress! / a.target!)).slice(0, 3);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight text-fg-hi">Welcome back{me ? `, ${me.display_name.split(" ")[0]}` : ""}</h1>
      <NewBadges badges={stats.new_achievements} />
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Zap} label="Total XP" value={<Counter value={stats.xp} format={fmt} />} />
        <StatCard icon={Trophy} label="Global rank" value={stats.rank ? <Counter value={stats.rank} format={(n) => `#${n}`} /> : "–"} sub={stats.rank ? undefined : "Earn XP to get ranked"} />
        <StatCard icon={Flame} iconClassName={stats.streak.current ? "qa-flicker text-amber-400" : undefined} label="Streak" value={`${stats.streak.current} day${stats.streak.current === 1 ? "" : "s"}`} sub={stats.streak.current ? "Keep it going today" : "Do something scored today to start one"} />
        <StatCard icon={Code2} label="Challenges solved" value={<Counter value={stats.counts.challenges_solved} />} />
      </section>
      <SkillNudge />
      <RevisionNudge />
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <DailyCard />
        <div className="rounded-xl border border-line bg-bg-1 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">Next badges</h2>
            <Link href="/progress" className="text-[12.5px] text-accent-hi hover:underline">All badges</Link>
          </div>
          <ul className="mt-3 space-y-3">
            {next.map((b) => (
              <li key={b.slug} className="flex items-center gap-3">
                <BadgeIcon icon={b.icon} tier={b.tier} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-fg-hi">{b.title} <span className="text-fg-lo">· {b.description}</span></p>
                  <div className="mt-1 flex items-center gap-2"><FillBar className="flex-1" pct={(100 * b.progress!) / b.target!} />
                    <span className="font-mono text-[11px] text-fg-lo">{b.progress}/{b.target}</span></div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PLACES.map((p) => (
          <Link key={p.href} href={p.href} className="group rounded-xl border border-line bg-bg-1 p-4 hover:border-accent/40">
            <p.icon className="size-5 text-accent" strokeWidth={1.75} />
            <p className="mt-3 flex items-center gap-1 font-medium text-fg-hi">{p.title} <ArrowRight className="size-3.5 opacity-0 transition group-hover:opacity-100" /></p>
            <p className="mt-1 text-[13px] text-fg-mid">{p.body}</p>
          </Link>
        ))}
      </section>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">Recent XP</h2>
          <Link href="/progress" className="text-[12.5px] text-accent-hi hover:underline">Full progress</Link>
        </div>
        {stats.recent.length === 0 ? <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-fg-lo">Nothing scored yet. Today&apos;s daily challenge is a good start.</p> : (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {stats.recent.slice(0, 5).map((e, i) => (
              <li key={i} className="flex items-center gap-3 px-4 py-2.5 text-[13.5px]">
                <span className="w-24 shrink-0 text-[12px] text-fg-lo">{SOURCE_LABEL[e.source]}</span>
                <span className="min-w-0 flex-1 truncate text-fg-hi">{e.title}</span>
                <span className="font-mono text-accent-hi">+{e.amount}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

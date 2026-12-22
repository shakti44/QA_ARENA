"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, BookOpenCheck, CalendarDays, CheckCircle2, Flame, MapPin, Mic, Target, Trophy, Zap } from "lucide-react";
import { BadgeGrid } from "@/components/progress/badges";
import { Heatmap, SkillBars } from "@/components/progress/heatmap";
import { fmt, type PublicProgress } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import { api, ApiError, type PublicProfile } from "@/lib/api";

/** Public skill profile: real numbers from the API, never placeholders. */
export function PublicProfileView({ username }: { username: string }) {
  const [state, setState] = useState<{ profile?: PublicProfile; progress?: PublicProgress; error?: string }>({});
  useEffect(() => {
    const u = encodeURIComponent(username);
    Promise.all([api<PublicProfile>(`/profiles/${u}`, { auth: false }), api<PublicProgress>(`/profiles/${u}/progress`, { auth: false })])
      .then(([profile, progress]) => setState({ profile, progress }))
      .catch((e) => setState({ error: e instanceof ApiError && e.status === 404 ? "notfound" : "down" }));
  }, [username]);

  if (state.error) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-line bg-bg-1 p-8 text-center">
        <p className="font-medium text-fg-hi">{state.error === "notfound" ? "This profile doesn't exist or is private." : "Profiles can't be loaded right now."}</p>
        <p className="mt-1 text-sm text-fg-mid">{state.error === "notfound" ? `No public profile for @${username}.` : "The QA Arena API isn't reachable. Try again in a moment."}</p>
      </div>
    );
  }
  const p = state.profile;
  const g = state.progress;
  if (!p || !g) return <div className="mx-auto h-64 max-w-3xl animate-pulse rounded-xl bg-bg-1" />;
  const accuracy = p.questions_answered ? Math.round((100 * p.questions_correct) / p.questions_answered) : null;
  const since = new Date(p.member_since).toLocaleDateString(undefined, { month: "long", year: "numeric" });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-line bg-bg-1 p-6">
        <div className="flex items-start gap-4">
          <div className="grid size-14 shrink-0 place-items-center rounded-full border border-accent/40 bg-accent/10 text-xl font-semibold text-accent">
            {p.display_name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-fg-hi">{p.display_name}</h1>
            <p className="font-mono text-sm text-fg-lo">@{p.username}</p>
            {p.headline && <p className="mt-2 text-fg-mid">{p.headline}</p>}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-lo">
              {p.location && <span className="flex items-center gap-1"><MapPin className="size-3.5" />{p.location}</span>}
              {p.experience && <span>{p.experience} years in QA</span>}
              <span className="flex items-center gap-1"><CalendarDays className="size-3.5" />Joined {since}</span>
            </div>
          </div>
        </div>
        {p.bio && <p className="mt-5 whitespace-pre-line text-sm text-fg-mid">{p.bio}</p>}
        {p.skills.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{p.skills.map((s) => <Badge key={s}>{s}</Badge>)}</div>}
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={<Zap />} value={fmt(g.xp)} label="XP from scored work" />
        <Stat icon={<Trophy />} value={g.rank ? `#${g.rank}` : "–"} label="global rank" />
        <Stat icon={<Flame />} value={g.streak.longest} label={`longest streak (days)${g.streak.current ? `, ${g.streak.current} now` : ""}`} />
        <Stat icon={<CheckCircle2 />} value={g.counts.challenges_solved} label="challenges solved" />
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-line bg-bg-1 p-6">
          <h2 className="mb-4 text-sm font-medium text-fg-hi">Skill areas</h2>
          <SkillBars categories={g.categories} />
        </div>
        <div className="rounded-xl border border-line bg-bg-1 p-6">
          <h2 className="mb-4 text-sm font-medium text-fg-hi">Labs</h2>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-fg-lo">Planted bugs found</dt><dd className="font-mono text-xl text-fg-hi">{g.counts.bugs_found}</dd></div>
            <div><dt className="text-fg-lo">Perfect missions</dt><dd className="font-mono text-xl text-fg-hi">{g.counts.missions_perfect}</dd></div>
            <div><dt className="text-fg-lo">Lab tasks done</dt><dd className="font-mono text-xl text-fg-hi">{g.counts.lab_tasks}</dd></div>
            <div><dt className="text-fg-lo">Daily challenges</dt><dd className="font-mono text-xl text-fg-hi">{g.counts.daily_solved}</dd></div>
          </dl>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-bg-1 p-6">
        <h2 className="mb-4 text-sm font-medium text-fg-hi">Activity</h2>
        <Heatmap days={g.activity} />
      </section>

      {g.certificates.length > 0 && (
        <section aria-label="Certificates">
          <h2 className="mb-3 text-sm font-medium text-fg-hi">Certificates</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {g.certificates.map((c) => (
              <li key={c.code}>
                <Link href={`/certificate/${c.code}`} className="flex items-center gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 hover:border-accent/60">
                  <Award className="size-6 shrink-0 text-accent" />
                  <span className="min-w-0"><span className="block truncate font-medium text-fg-hi">{c.title}</span>
                    <span className="text-xs text-fg-lo">{c.score}% · {new Date(c.issued_at).toLocaleDateString()}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-sm font-medium text-fg-hi">Badges <span className="font-normal text-fg-lo">· {g.achievements.length} of {g.achievements_total}</span></h2>
        {g.achievements.length ? <BadgeGrid items={g.achievements} showLocked={false} /> : <p className="text-sm text-fg-mid">No badges yet.</p>}
      </section>

      {g.solved.length > 0 && (
        <section className="rounded-xl border border-line bg-bg-1 p-6">
          <h2 className="text-sm font-medium text-fg-hi">Solved challenges</h2>
          <ul className="mt-3 divide-y divide-line">
            {g.solved.map((s) => (
              <li key={s.slug} className="flex items-center justify-between gap-3 py-2 text-sm">
                <Link href={`/challenges/${s.slug}`} className="text-fg-hi hover:text-accent-hi">{s.title}</Link>
                <span className="text-xs text-fg-lo">{s.difficulty}{s.completed_at ? ` · ${new Date(s.completed_at).toLocaleDateString()}` : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={<BookOpenCheck />} value={p.lessons_completed} label="lessons completed" />
        <Stat icon={<CheckCircle2 />} value={p.questions_answered} label="questions answered" />
        <Stat icon={<Target />} value={accuracy === null ? "–" : `${accuracy}%`} label="answered correctly" />
        <Stat icon={<Mic />} value={p.mock_interviews} label="mock interviews" />
      </section>

      <section className="rounded-xl border border-line bg-bg-1 p-6">
        <h2 className="text-sm font-medium text-fg-hi">Interview practice by discipline</h2>
        {p.categories.length === 0
          ? <p className="mt-3 text-sm text-fg-mid">No questions answered yet.</p>
          : <ul className="mt-4 space-y-3">
              {p.categories.map((c) => (
                <li key={c.category}>
                  <div className="flex justify-between text-sm"><span className="text-fg-hi">{c.name}</span>
                    <span className="font-mono text-xs text-fg-mid">{c.correct}/{c.answered} correct · {c.answered}/{c.total} tried</span></div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-bg-3">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(100 * c.correct) / Math.max(1, c.total)}%` }} />
                  </div>
                </li>
              ))}
            </ul>}
      </section>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: React.ReactNode; label: string }) {
  return (
    <div className="rounded-lg border border-line bg-bg-1 p-4 [&_svg]:size-4 [&_svg]:text-accent">
      {icon}
      <div className="mt-2 text-2xl font-semibold text-fg-hi">{value}</div>
      <div className="text-xs text-fg-mid">{label}</div>
    </div>
  );
}

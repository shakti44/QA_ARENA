"use client";
import { useEffect, useState } from "react";
import { BookOpenCheck, CalendarDays, CheckCircle2, MapPin, Mic, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { api, ApiError, type PublicProfile } from "@/lib/api";

/** Public skill profile: real numbers from the API, never placeholders. */
export function PublicProfileView({ username }: { username: string }) {
  const [state, setState] = useState<{ profile?: PublicProfile; error?: string }>({});
  useEffect(() => {
    api<PublicProfile>(`/profiles/${encodeURIComponent(username)}`, { auth: false })
      .then((profile) => setState({ profile }))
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
  if (!p) return <div className="mx-auto h-64 max-w-3xl animate-pulse rounded-xl bg-bg-1" />;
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

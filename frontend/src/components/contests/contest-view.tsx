"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, CheckCircle2, CircleDashed, Clock, Flag, Loader2, Lock, Medal, Timer, Trophy, Users } from "lucide-react";
import { Badge, DifficultyBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { ApiError } from "@/lib/api";
import { clock, enterContest, getContest, listContests, minutes, type BoardRow, type ContestDetail, type PastContest } from "@/lib/contests";
import { cn } from "@/lib/utils";

/** The current time, ticking; 0 until the page is running in the browser (never read the clock while prerendering). */
function useNow(every = 1000) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, every);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [every]);
  return now;
}

export function ContestView() {
  const { status } = useAccount();
  const signedIn = status === "signed-in";
  const [c, setC] = useState<ContestDetail | null>(null);
  const [past, setPast] = useState<PastContest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const now = useNow();

  const load = useCallback(() => {
    getContest(signedIn).then(setC).catch(() => setError("The contest couldn't load. Is the API running?"));
  }, [signedIn]);
  useEffect(() => {
    if (status === "loading") return;
    load();
    listContests().then((d) => setPast(d.past)).catch(() => {});
  }, [status, load]);
  // refresh standings and my scores every 20 seconds while my timer runs
  useEffect(() => {
    if (!c?.me?.running) return;
    const t = setInterval(load, 20_000);
    return () => clearInterval(t);
  }, [c?.me?.running, load]);

  async function start() {
    if (!c) return;
    setBusy(true); setError(null);
    try { await enterContest(c.slug); load(); } catch (e) { setError(e instanceof ApiError ? e.message : "Couldn't start the contest."); }
    setBusy(false);
  }

  if (error && !c) return <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>;
  if (!c || !now) return <div className="h-96 animate-pulse rounded-xl bg-bg-1" />;

  const me = c.me;
  const left = me ? new Date(me.ends_at).getTime() - now : 0;
  const running = !!me && left > 0;
  const weekLeft = new Date(c.ends_at).getTime() - now;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-accent/30 bg-gradient-to-br from-accent/10 to-bg-1 p-6">
        <div className="flex flex-wrap items-start gap-4">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold text-fg-hi">{c.title}</h2>
              {c.open ? <Badge tone="accent">Open</Badge> : <Badge>Finished</Badge>}
            </div>
            <p className="text-[14px] text-fg-mid">
              Five problems, one {c.duration_minutes}-minute run. Start the timer when you&apos;re ready; every submission you make before it runs out counts.
              Ties go to whoever got there faster.
            </p>
            <p className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[12.5px] text-fg-lo">
              <span className="inline-flex items-center gap-1"><Users className="size-3.5" /> {c.entrants} entered</span>
              <span className="inline-flex items-center gap-1"><Flag className="size-3.5" /> {c.max_points} points to win</span>
              {c.open && <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> Closes in {weekLeft > 86_400_000 ? `${Math.floor(weekLeft / 86_400_000)} days` : clock(weekLeft)}</span>}
            </p>
          </div>
          <div className="text-right">
            {running ? (
              <div role="timer" aria-label="Time left" className="rounded-lg border border-accent/40 bg-bg-0 px-4 py-2">
                <p className="text-[11px] uppercase tracking-wider text-fg-lo">Time left</p>
                <p className={cn("font-mono text-2xl font-semibold", left < 600_000 ? "text-amber-300" : "text-fg-hi")}>{clock(left)}</p>
              </div>
            ) : me ? (
              <div className="rounded-lg border border-line bg-bg-0 px-4 py-2">
                <p className="text-[11px] uppercase tracking-wider text-fg-lo">Your result</p>
                <p className="font-mono text-2xl font-semibold text-fg-hi">{me.points}<span className="text-[13px] text-fg-lo"> / {c.max_points}</span></p>
                <p className="text-[12px] text-fg-mid">{me.rank ? `Rank #${me.rank}` : "No points scored"}</p>
              </div>
            ) : !signedIn ? (
              <Button asChild><Link href="/login?next=/contests"><Lock /> Sign in to compete</Link></Button>
            ) : c.open ? (
              <Button onClick={start} disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Timer />} Start the {c.duration_minutes}-minute timer</Button>
            ) : null}
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-[13px] text-rose-300">{error}</p>}
      </section>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <section aria-label="Problems" className="min-w-0">
          <h2 className="mb-3 text-[13px] font-medium uppercase tracking-wider text-fg-lo">Problems</h2>
          <ul className="space-y-2">
            {c.items.map((it, i) => {
              const s = me?.scores[it.key];
              const show = running || !c.open || !!me; // before starting, problems are listed but not linked
              return (
                <li key={it.key} className="flex items-center gap-3 rounded-xl border border-line bg-bg-1 p-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-bg-2 font-mono text-[13px] text-fg-mid">{String.fromCharCode(65 + i)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-fg-hi">{it.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px] text-fg-lo">{it.kind} <DifficultyBadge level={it.difficulty} /></p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[13px] text-fg-hi">{s ? s.points : 0}<span className="text-fg-lo"> / {it.points}</span></p>
                    {s && <p className="inline-flex items-center gap-1 text-[11.5px] text-fg-lo">{s.best_score === 100 ? <CheckCircle2 className="size-3 text-accent" /> : <CircleDashed className="size-3" />} best {s.best_score}%</p>}
                  </div>
                  {show && running && (
                    <Button size="sm" variant="secondary" asChild><Link href={it.href} target="_blank" rel="noopener">Solve <ArrowUpRight /></Link></Button>
                  )}
                </li>
              );
            })}
          </ul>
          {running && <p className="mt-3 text-[12.5px] text-fg-lo">Problems open in a new tab. Submit there as usual; scores here update every 20 seconds.</p>}
          {!me && c.open && signedIn && <p className="mt-3 text-[12.5px] text-fg-lo">The links appear once you start your timer. You get one run per contest.</p>}
        </section>

        <section aria-label="Standings" className="min-w-0">
          <h2 className="mb-3 flex items-center gap-2 text-[13px] font-medium uppercase tracking-wider text-fg-lo"><Trophy className="size-4" /> Standings</h2>
          <Board rows={c.leaderboard} />
        </section>
      </div>

      {past.length > 0 && (
        <section aria-label="Past contests">
          <h2 className="mb-3 text-[13px] font-medium uppercase tracking-wider text-fg-lo">Past contests</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {past.map((p) => (
              <li key={p.slug} className="rounded-xl border border-line bg-bg-1 p-4">
                <p className="font-medium text-fg-hi">{p.title}</p>
                <p className="text-[12px] text-fg-lo">{p.entrants} entered</p>
                <ol className="mt-2 space-y-1 text-[13px]">
                  {p.podium.length ? p.podium.map((r) => (
                    <li key={r.rank} className="flex items-center gap-2"><Medal className={cn("size-3.5", ["text-amber-300", "text-zinc-300", "text-orange-400"][r.rank - 1])} />
                      <span className="text-fg-hi">{r.display_name}</span><span className="ml-auto font-mono text-fg-lo">{r.points}</span></li>
                  )) : <li className="text-fg-lo">No one scored.</li>}
                </ol>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Board({ rows }: { rows: BoardRow[] }) {
  if (!rows.length) return <p className="rounded-xl border border-dashed border-line bg-bg-1 p-6 text-center text-[13px] text-fg-mid">No scores yet this week. Be the first.</p>;
  return (
    <table className="w-full overflow-hidden rounded-xl border border-line bg-bg-1 text-[13px]" aria-label="Contest standings">
      <thead><tr className="border-b border-line text-left text-[11.5px] uppercase tracking-wider text-fg-lo"><th className="px-3 py-2">#</th><th className="px-3 py-2">Learner</th><th className="px-3 py-2 text-right">Points</th><th className="px-3 py-2 text-right">Time</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.rank} className={cn("border-b border-line/60 last:border-0", r.is_me && "bg-accent/10")}>
            <td className="px-3 py-2 font-mono text-fg-lo">{r.rank}</td>
            <td className="px-3 py-2 text-fg-hi">{r.username ? <Link href={`/u/${r.username}`} className="hover:underline">{r.display_name}</Link> : r.display_name}{r.is_me && <span className="ml-1 text-[11px] text-accent-hi">(you)</span>}</td>
            <td className="px-3 py-2 text-right font-mono text-fg-hi">{r.points}</td>
            <td className="px-3 py-2 text-right font-mono text-fg-lo">{minutes(r.seconds)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, CalendarClock, CheckCircle2, Layers, Loader2, Mic, Repeat, Sparkles, Trophy } from "lucide-react";
import { McqCard, type McqView } from "@/components/interview/mcq-card";
import { Button } from "@/components/ui/button";
import type { Mcq } from "@/content/types";
import { useAccount } from "@/lib/account";
import { enrolLocal, knownLocal, readStore, reviewedTodayLocal, reviewLocal, useLocalStore } from "@/lib/local-store";
import { fetchPublished, type LessonLinks } from "@/lib/published";
import { getRevision, INTERVALS_DAYS, markKnown, sendReview, summarize, type Summary } from "@/lib/revision";
import { cn } from "@/lib/utils";

const BOX_LABEL = ["Again today", "1 day", "3 days", "1 week", "16 days", "5 weeks", "3 months"];

/** Full questions for these ids: the built-in bank through /api/mcq, plus admin-published ones from the API. */
async function loadQuestions(ids: string[], lessons: LessonLinks): Promise<Record<string, McqView>> {
  if (!ids.length) return {};
  const [bank, published] = await Promise.all([
    fetch("/api/mcq", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) })
      .then((r) => (r.ok ? r.json() as Promise<McqView[]> : [])).catch(() => [] as McqView[]),
    fetchPublished(),
  ]);
  const want = new Set(ids);
  const extra = published.filter((q: Mcq) => want.has(q.id)).map((q) => ({ ...q, lesson: q.learn ? lessons[q.learn] : undefined }));
  return Object.fromEntries([...bank, ...extra].map((q) => [q.id, q]));
}

export function RevisionView({ lessons }: { lessons: LessonLinks }) {
  const { status } = useAccount();
  const signedIn = status === "signed-in";
  const store = useLocalStore();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<{ queue: string[]; questions: Record<string, McqView> } | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    if (signedIn) {
      try { setSummary(await getRevision()); } catch { setError("Couldn't load your revision. Is the API running?"); }
      return;
    }
    // signed out: enrol this browser's answers and bookmarks, then work out the summary here
    const { answers } = readStore();
    const qs = await loadQuestions(Object.keys(answers), lessons);
    enrolLocal(Object.fromEntries(Object.entries(answers).filter(([id]) => qs[id]).map(([id, c]) => [id, c === qs[id].answer])));
    setSummary(summarize(readStore().reviews, reviewedTodayLocal()));
  }, [signedIn, lessons]);

  useEffect(() => {
    if (status === "loading") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads data from the API or this browser
    refresh();
  }, [status, refresh, store.bookmarks.length]);

  async function start() {
    if (!summary) return;
    const questions = await loadQuestions(summary.due, lessons);
    setSession({ queue: summary.due.filter((id) => questions[id]), questions });
  }

  if (error) return <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>;
  if (!summary) return <div className="h-96 animate-pulse rounded-xl bg-bg-1" />;
  if (session) return <ReviewSession {...session} signedIn={signedIn} onDone={() => { setSession(null); refresh(); }} />;

  const next = summary.upcoming.find((d) => d.count > 0);
  const peak = Math.max(1, ...summary.upcoming.map((d) => d.count));
  return (
    <div className="space-y-6">
      {!signedIn && status !== "loading" && (
        <p className="rounded-lg border border-line bg-bg-1 px-4 py-2.5 text-[13px] text-fg-mid">
          Your revision is kept in this browser. <Link href="/login?next=/revision" className="text-accent-hi hover:underline">Sign in</Link> to keep it on every device.
        </p>
      )}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Repeat} label="Due now" value={summary.due_count} />
        <Stat icon={CheckCircle2} label="Reviewed today" value={summary.reviewed_today} />
        <Stat icon={Layers} label="In revision" value={summary.total} />
        <Stat icon={Trophy} label="Mastered" value={summary.mastered} sub="Right at 16+ day gaps" />
      </section>

      {summary.total === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-bg-1 p-8 text-center">
          <Sparkles className="mx-auto size-6 text-accent" />
          <h2 className="mt-3 text-lg font-semibold text-fg-hi">Nothing to revise yet</h2>
          <p className="mx-auto mt-1 max-w-md text-[14px] text-fg-mid">Answer questions in Interview practice or bookmark them. Each one joins your revision: the ones you got wrong come back today, the rest in a day, then at longer and longer gaps.</p>
          <Button className="mt-4" asChild><Link href="/interview"><Mic /> Go to Interview practice</Link></Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-accent/30 bg-gradient-to-br from-accent/10 to-bg-1 p-6">
            {summary.due_count > 0 ? (
              <>
                <div>
                  <h2 className="text-xl font-semibold text-fg-hi">{summary.due_count} question{summary.due_count === 1 ? "" : "s"} to revise</h2>
                  <p className="mt-1 text-[14px] text-fg-mid">The ones you found hardest come first. Get one right and it comes back later; get it wrong and it comes back today.</p>
                </div>
                <Button className="self-start" onClick={start}>Start review <ArrowRight /></Button>
              </>
            ) : (
              <div>
                <h2 className="flex items-center gap-2 text-xl font-semibold text-fg-hi"><CheckCircle2 className="size-5 text-accent" /> All caught up</h2>
                <p className="mt-1 text-[14px] text-fg-mid">
                  {next ? <>Next review: <b className="text-fg-hi">{next.count}</b> on {new Date(`${next.date}T00:00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" })}.</> : "Nothing due in the next week."}
                </p>
              </div>
            )}
          </div>
          <div className="rounded-xl border border-line bg-bg-1 p-5">
            <h2 className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-wider text-fg-lo"><CalendarClock className="size-4" /> Coming up</h2>
            <ol className="mt-4 flex h-28 items-end gap-2" aria-label="Reviews due in the next week">
              {summary.upcoming.slice(1).map((d) => (
                <li key={d.date} className="flex flex-1 flex-col items-center gap-1" aria-label={`${d.date}: ${d.count}`}>
                  <span className="font-mono text-[11px] text-fg-lo">{d.count || ""}</span>
                  <span className="w-full rounded-t bg-accent/60" style={{ height: `${(70 * d.count) / peak}px`, minHeight: d.count ? 4 : 1 }} />
                  <span className="text-[11px] text-fg-lo">{new Date(`${d.date}T00:00:00`).toLocaleDateString(undefined, { weekday: "narrow" })}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {summary.total > 0 && (
        <section className="rounded-xl border border-line bg-bg-1 p-5">
          <h2 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">How well you know them</h2>
          <ul className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {summary.boxes.map((n, b) => (
              <li key={b} className={cn("rounded-lg border p-3 text-center", b >= 5 ? "border-accent/40 bg-accent/5" : "border-line bg-bg-0")}>
                <p className="font-mono text-lg font-semibold text-fg-hi">{n}</p>
                <p className="mt-0.5 text-[11px] leading-4 text-fg-lo">{BOX_LABEL[b]}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12.5px] text-fg-lo">Each box is how long until a question comes back. A right answer when it&apos;s due moves it one box along (up to {INTERVALS_DAYS[INTERVALS_DAYS.length - 1]} days); a wrong one sends it back to the start.</p>
        </section>
      )}
    </div>
  );
}

function Stat({ icon: Icon, label, value, sub }: { icon: typeof Repeat; label: string; value: number; sub?: string }) {
  return (
    <div className="rounded-xl border border-line bg-bg-1 p-4">
      <p className="flex items-center gap-1.5 text-[12.5px] text-fg-lo"><Icon className="size-3.5" /> {label}</p>
      <p className="mt-1 font-mono text-2xl font-semibold text-fg-hi">{value}</p>
      {sub && <p className="text-[11.5px] text-fg-lo">{sub}</p>}
    </div>
  );
}

function ReviewSession({ queue, questions, signedIn, onDone }: {
  queue: string[]; questions: Record<string, McqView>; signedIn: boolean; onDone: () => void;
}) {
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<number | undefined>(undefined);
  const [right, setRight] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const done = i >= queue.length;
  const q = questions[queue[i]];

  async function choose(c: number) {
    setChoice(c);
    setError(null);
    const ok = c === q.answer;
    setRight((n) => n + (ok ? 1 : 0));
    if (signedIn) {
      try { await sendReview(q.id, c); } catch { setError("This review couldn't be saved. Check your connection."); }
    } else reviewLocal(q.id, ok);
  }
  async function known() {
    setBusy(true);
    if (signedIn) await markKnown(q.id).catch(() => setError("Couldn't save that. Check your connection."));
    else knownLocal(q.id);
    setBusy(false);
    next();
  }
  function next() { setChoice(undefined); setI((n) => n + 1); }

  if (done) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-line bg-bg-1 p-8 text-center">
        <CheckCircle2 className="mx-auto size-8 text-accent" />
        <h2 className="mt-3 text-xl font-semibold text-fg-hi">Review done</h2>
        <p className="mt-1 text-fg-mid">You got <b className="text-fg-hi">{right}</b> of {queue.length} right. The ones you missed will come back today.</p>
        <Button className="mt-5" onClick={onDone}>Back to revision</Button>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-1.5 flex-1 rounded-full bg-bg-3"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(100 * i) / queue.length}%` }} /></div>
        <Button size="sm" variant="ghost" onClick={onDone}>End review</Button>
      </div>
      <McqCard key={q.id} q={q} choice={choice} onChoose={choose} index={i} total={queue.length} />
      {error && <p role="alert" className="mt-3 text-[13px] text-rose-300">{error}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {choice === undefined
          ? <Button variant="secondary" onClick={known} disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Sparkles />} I know this, skip for 3 months</Button>
          : <Button onClick={next}>{i + 1 === queue.length ? "Finish" : "Next question"} <ArrowRight /></Button>}
      </div>
    </div>
  );
}

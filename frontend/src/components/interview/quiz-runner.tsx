"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, ChevronRight, Circle, Clock, ListChecks, RotateCcw, Shuffle, Timer, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DifficultyBadge } from "@/components/ui/badge";
import { useLocalStore } from "@/lib/local-store";
import { cn } from "@/lib/utils";
import { SavedWhere } from "@/components/account/saved-where";
import { usePublished, type LessonLinks } from "@/lib/published";
import { McqCard, renderInline, type McqView } from "./mcq-card";

type Mode = "practice" | "quick" | "mock";
type Session = { mode: Mode; ids: string[]; picks: Record<string, number>; index: number; limitMs?: number };

const MODES: { mode: Mode; icon: typeof ListChecks; title: string; body: string }[] = [
  { mode: "practice", icon: ListChecks, title: "Practice in order", body: "Every question in your filter, unanswered first. Instant feedback." },
  { mode: "quick", icon: Shuffle, title: "Quick 10", body: "Ten random questions with instant feedback. Good for a daily warm-up." },
  { mode: "mock", icon: Timer, title: "Mock interview", body: "15 random questions in 15 minutes. Results only at the end, like the real thing." },
];

function shuffle<T>(xs: T[]) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function QuizRunner({ questions: bundled, category, lessons }: { questions: McqView[]; category: string; lessons: LessonLinks }) {
  const published = usePublished(lessons, category);
  const questions = useMemo(() => [...bundled, ...published], [bundled, published]);
  const { answers, bookmarks, answerMcq, recordMock } = useLocalStore();
  const [topic, setTopic] = useState<string | null>(null);
  const [diff, setDiff] = useState<string | null>(null);
  const [status, setStatus] = useState<"all" | "new" | "wrong" | "saved">(useSearchParams().get("show") === "saved" ? "saved" : "all");
  const [session, setSession] = useState<Session | null>(null);
  const [finished, setFinished] = useState(false);
  const finishedRef = useRef(false);

  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const topics = useMemo(() => {
    const m = new Map<string, number>();
    for (const q of questions) m.set(q.topic, (m.get(q.topic) ?? 0) + 1);
    return [...m];
  }, [questions]);
  const diffs = useMemo(() => [...new Set(questions.map((q) => q.difficulty))], [questions]);

  const isRight = useCallback((q: McqView) => answers[q.id] === q.answer, [answers]);
  const filtered = questions.filter((q) =>
    (!topic || q.topic === topic) && (!diff || q.difficulty === diff) &&
    (status === "all" || (status === "new" && answers[q.id] === undefined) ||
      (status === "wrong" && answers[q.id] !== undefined && !isRight(q)) || (status === "saved" && bookmarks.includes(q.id))));
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const rightCount = questions.filter(isRight).length;

  function start(mode: Mode, pool = filtered) {
    if (pool.length === 0) return;
    const ids = mode === "practice"
      ? [...pool.filter((q) => answers[q.id] === undefined), ...pool.filter((q) => answers[q.id] !== undefined)].map((q) => q.id)
      : shuffle(pool).slice(0, mode === "quick" ? 10 : 15).map((q) => q.id);
    setSession({ mode, ids, picks: {}, index: 0, limitMs: mode === "mock" ? 15 * 60_000 : undefined });
    setFinished(false);
    finishedRef.current = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (session) {
    return finished
      ? <Results session={session} byId={byId} onRetry={(ids) => start(session.mode === "mock" ? "quick" : session.mode, ids.map((id) => byId.get(id)!))}
          onExit={() => setSession(null)} />
      : <SessionView session={session} byId={byId} setSession={setSession} onFinish={(elapsedMs) => {
            if (finishedRef.current) return;
            finishedRef.current = true;
            setFinished(true);
            if (session.mode === "mock") recordMock(questions[0].category, session.picks, Math.round(elapsedMs / 1000));
          }}
          onPick={(id, i) => answerMcq(id, i, session.mode)} onExit={() => setSession(null)} />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[230px_1fr]">
      <aside className="space-y-6">
        <div className="rounded-lg border border-line bg-bg-1 p-3">
          <div className="flex justify-between text-xs text-fg-mid"><span>Answered</span><span className="font-mono">{answeredCount}/{questions.length}</span></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg-3">
            <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-fg-mid">
            Correct: <span className="font-mono text-fg-hi">{rightCount}</span>
            {answeredCount > 0 && <span className="text-fg-lo"> ({Math.round((rightCount / answeredCount) * 100)}%)</span>}
          </p>
          <SavedWhere className="mt-1 text-[11px] text-fg-lo" />
        </div>
        <Filter title="Show">
          <Chip active={status === "all"} onClick={() => setStatus("all")} label="All questions" />
          <Chip active={status === "new"} onClick={() => setStatus("new")} label="Not answered yet" />
          <Chip active={status === "wrong"} onClick={() => setStatus("wrong")} label="Got wrong" />
          <Chip active={status === "saved"} onClick={() => setStatus("saved")} label="Bookmarked" />
        </Filter>
        <Filter title="Topics">
          <Chip active={!topic} onClick={() => setTopic(null)} label="All" count={questions.length} />
          {topics.map(([name, n]) => <Chip key={name} active={topic === name} onClick={() => setTopic(name)} label={name} count={n} />)}
        </Filter>
        {diffs.length > 1 && (
          <Filter title="Difficulty">
            <Chip active={!diff} onClick={() => setDiff(null)} label="Any" />
            {diffs.map((d) => <Chip key={d} active={diff === d} onClick={() => setDiff(d)} label={d} />)}
          </Filter>
        )}
      </aside>

      <div className="min-w-0">
        <div className="grid gap-3 sm:grid-cols-3">
          {MODES.map(({ mode, icon: Icon, title, body }) => (
            <button key={mode} onClick={() => start(mode)} disabled={filtered.length === 0}
              className="group rounded-[var(--radius-card)] border border-line bg-bg-1 p-4 text-left transition-colors hover:border-accent/50 hover:bg-bg-2 disabled:pointer-events-none disabled:opacity-50">
              <Icon className="size-5 text-accent-hi" />
              <p className="mt-3 font-medium">{title}</p>
              <p className="mt-1 text-sm text-fg-lo">{body}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm text-accent-hi">
                Start <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-fg-lo">
          {filtered.length} question{filtered.length === 1 ? "" : "s"} match your filters. Sessions use only these.
        </p>

        <ul className="mt-6 divide-y divide-line/70 overflow-hidden rounded-[var(--radius-card)] border border-line bg-bg-1">
          {filtered.slice(0, 200).map((q) => {
            const picked = answers[q.id];
            return (
              <li key={q.id}>
                <Link href={`/interview/q/${q.id}`} className="group flex items-center gap-4 px-4 py-3 text-sm transition-colors hover:bg-bg-2">
                  <span className="w-5 shrink-0">
                    {picked === undefined ? <Circle className="size-4 text-fg-lo/60" />
                      : picked === q.answer ? <CheckCircle2 className="size-4 text-accent" /> : <XCircle className="size-4 text-rose-400" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-fg-hi">{renderInline(q.q)}{q.code ? " (code)" : ""}</span>
                    <span className="text-xs text-fg-lo">{q.topic}</span>
                  </span>
                  {bookmarks.includes(q.id) && <Bookmark className="size-4 fill-accent/30 text-accent" />}
                  <span className="hidden sm:block"><DifficultyBadge level={q.difficulty} /></span>
                  <ChevronRight className="size-4 text-fg-lo group-hover:text-accent-hi" />
                </Link>
              </li>
            );
          })}
          {filtered.length === 0 && <li className="p-6 text-sm text-fg-lo">No questions match these filters.</li>}
          {filtered.length > 200 && <li className="p-4 text-center text-xs text-fg-lo">Showing 200 of {filtered.length}. Narrow by topic to see the rest, or start a session.</li>}
        </ul>
      </div>
    </div>
  );
}

function SessionView({ session, byId, setSession, onFinish, onPick, onExit }: {
  session: Session;
  byId: Map<string, McqView>;
  setSession: (s: Session) => void;
  onFinish: (elapsedMs: number) => void;
  onPick: (id: string, i: number) => void;
  onExit: () => void;
}) {
  const q = byId.get(session.ids[session.index])!;
  const choice = session.picks[q.id];
  const last = session.index === session.ids.length - 1;
  const answeredInSession = Object.keys(session.picks).length;
  const remaining = useCountdown(session.limitMs, onFinish);
  const elapsed = session.limitMs && remaining !== null ? session.limitMs - remaining : 0;

  const choose = useCallback((i: number) => {
    if (session.picks[q.id] !== undefined) return;
    setSession({ ...session, picks: { ...session.picks, [q.id]: i } });
    onPick(q.id, i);
  }, [session, q.id, setSession, onPick]);
  const go = useCallback((delta: number) => {
    const index = session.index + delta;
    if (index < 0) return;
    if (index >= session.ids.length) return onFinish(elapsed);
    setSession({ ...session, index });
  }, [session, setSession, onFinish, elapsed]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      const n = "1234abcd".indexOf(e.key.toLowerCase());
      if (n >= 0 && n % 4 < q.options.length) choose(n % 4);
      else if ((e.key === "Enter" || e.key === "ArrowRight") && session.picks[q.id] !== undefined) go(1);
      else if (e.key === "ArrowLeft") go(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, go, q, session.picks]);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <button onClick={onExit} className="inline-flex items-center gap-1.5 text-sm text-fg-lo hover:text-fg-hi">
          <ArrowLeft className="size-4" /> Leave session
        </button>
        <span className="ml-auto font-mono text-xs text-fg-lo">{answeredInSession}/{session.ids.length} answered</span>
        {remaining !== null && (
          <span className={cn("inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-xs",
            remaining < 60_000 ? "border-rose-400/50 text-rose-300" : "border-line text-fg-mid")}>
            <Clock className="size-3.5" /> {fmt(remaining)}
          </span>
        )}
      </div>
      <div className="mb-6 h-1 overflow-hidden rounded-full bg-bg-3">
        <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${((session.index + 1) / session.ids.length) * 100}%` }} />
      </div>

      <McqCard key={q.id} q={q} choice={choice} onChoose={choose} hideResult={session.mode === "mock"}
        index={session.index} total={session.ids.length} />

      <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
        <Button variant="secondary" onClick={() => go(-1)} disabled={session.index === 0}><ArrowLeft /> Previous</Button>
        <span className="hidden text-xs text-fg-lo sm:block">Keys: 1–4 to answer · Enter for next</span>
        <Button onClick={() => go(1)} variant={choice === undefined ? "secondary" : "primary"}>
          {last ? "See results" : choice === undefined ? "Skip" : "Next"} <ArrowRight />
        </Button>
      </div>
    </div>
  );
}

function Results({ session, byId, onRetry, onExit }: {
  session: Session;
  byId: Map<string, McqView>;
  onRetry: (ids: string[]) => void;
  onExit: () => void;
}) {
  const qs = session.ids.map((id) => byId.get(id)!);
  const right = qs.filter((q) => session.picks[q.id] === q.answer);
  const missed = qs.filter((q) => session.picks[q.id] !== q.answer);
  const pct = Math.round((right.length / qs.length) * 100);
  const byTopic = new Map<string, { right: number; total: number }>();
  for (const q of qs) {
    const t = byTopic.get(q.topic) ?? { right: 0, total: 0 };
    t.total++;
    if (session.picks[q.id] === q.answer) t.right++;
    byTopic.set(q.topic, t);
  }
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-[var(--radius-panel)] border border-line bg-bg-1 p-6 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          {session.mode === "mock" ? "Mock interview result" : "Session result"}
        </p>
        <p className="mt-3 font-mono text-5xl font-semibold tracking-tight">{right.length}<span className="text-fg-lo">/{qs.length}</span></p>
        <p className="mt-2 text-fg-mid">
          {pct}% correct. {pct >= 80 ? "Interview-ready on this set." : pct >= 50 ? "Good base: review the misses below." : "Study the linked lessons, then try again."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {missed.length > 0 && <Button onClick={() => onRetry(missed.map((q) => q.id))}><RotateCcw /> Retry the {missed.length} missed</Button>}
          <Button variant="secondary" onClick={onExit}>Back to questions</Button>
        </div>
      </div>

      {byTopic.size > 1 && (
        <div className="mt-6 rounded-[var(--radius-card)] border border-line bg-bg-1 p-4">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-fg-lo">By topic</p>
          <ul className="space-y-2">
            {[...byTopic].map(([name, t]) => (
              <li key={name} className="grid grid-cols-[1fr_60px] items-center gap-3 text-sm">
                <div>
                  <div className="flex justify-between"><span className="text-fg-mid">{name}</span></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-bg-3">
                    <div className={cn("h-full rounded-full", t.right / t.total >= 0.7 ? "bg-accent" : "bg-amber-400")} style={{ width: `${(t.right / t.total) * 100}%` }} />
                  </div>
                </div>
                <span className="text-right font-mono text-xs text-fg-mid">{t.right}/{t.total}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {missed.length > 0 && (
        <div className="mt-6">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-fg-lo">Review what you missed</p>
          <ul className="space-y-2">
            {missed.map((q) => (
              <li key={q.id} className="rounded-[var(--radius-card)] border border-line bg-bg-1">
                <button onClick={() => setOpen(open === q.id ? null : q.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm">
                  <XCircle className="size-4 shrink-0 text-rose-400" />
                  <span className="flex-1">{renderInline(q.q)}{q.code ? " (code)" : ""}</span>
                  <ChevronRight className={cn("size-4 text-fg-lo transition-transform", open === q.id && "rotate-90")} />
                </button>
                {open === q.id && (
                  <div className="border-t border-line p-4">
                    <McqCard q={q} choice={session.picks[q.id] ?? -1} onChoose={() => {}} />
                    {session.picks[q.id] === undefined && <p className="mt-3 text-xs text-fg-lo">You skipped this one.</p>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function useCountdown(limitMs: number | undefined, onDone: (elapsedMs: number) => void) {
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);
  const endsAt = limitMs ? startedAt + limitMs : undefined;
  useEffect(() => {
    if (!endsAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [endsAt]);
  const left = endsAt ? Math.max(0, endsAt - now) : null;
  useEffect(() => {
    if (left === 0 && limitMs) onDone(limitMs);
  }, [left, onDone, limitMs]);
  return left;
}

const fmt = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

function Filter({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-fg-lo">{title}</p>
      <div className="flex flex-wrap gap-1 lg:flex-col">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count?: number }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={cn("flex h-8 items-center justify-between gap-3 rounded-md px-2.5 text-left text-[13px] transition-colors",
        active ? "bg-accent/10 text-accent-hi" : "text-fg-mid hover:bg-bg-2 hover:text-fg-hi")}>
      <span className="truncate">{label}</span>{count !== undefined && <span className="font-mono text-[11px] text-fg-lo">{count}</span>}
    </button>
  );
}

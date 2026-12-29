"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, BookOpen, Check, Clock, Compass, Mic, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CategoryIcon } from "@/components/category-icon";
import { CodeBlock } from "@/components/lesson/code-block";
import { renderInline } from "@/components/interview/mcq-card";
import { FillBar, PopIn, Stagger } from "@/components/motion";
import { cn } from "@/lib/utils";
import {
  buildQuiz, grade, MAX_COURSES, SECONDS_PER_QUESTION,
  type Asked, type CourseResult, type Level, type PoolTrack,
} from "@/lib/skill-check";
import { saveResult, useSkillResult } from "@/lib/skill-check-store";

const LETTERS = "ABCDEF";
const GROUPS = ["Foundations", "Manual", "Automation", "SDET"] as const;
const LEVEL_TONE: Record<Level, string> = {
  "New to this": "border-sky-400/40 bg-sky-400/10 text-sky-300",
  "Know the basics": "border-amber-400/40 bg-amber-400/10 text-amber-300",
  Experienced: "border-violet-400/40 bg-violet-400/10 text-violet-300",
  Strong: "border-accent/50 bg-accent/10 text-accent-hi",
};

type Run = { asked: Asked[]; picks: (number | undefined)[]; i: number; deadline: number; pool: PoolTrack[] };

export function SkillCheck({ pool }: { pool: PoolTrack[] }) {
  const saved = useSkillResult();
  const [chosen, setChosen] = useState<string[]>([]);
  const [run, setRun] = useState<Run | null>(null);
  const [fresh, setFresh] = useState(false);
  const [retake, setRetake] = useState(false);

  const finish = (r: Run, picks: (number | undefined)[]) => {
    saveResult({ at: Date.now(), courses: grade(r.pool, r.asked, picks) });
    setRun(null); setRetake(false); setFresh(true);
    window.scrollTo({ top: 0 });
  };

  if (run) return <Quiz run={run} setRun={setRun} onDone={(picks) => finish(run, picks)} />;
  if (saved === undefined) return <div className="h-96 animate-pulse rounded-xl bg-bg-1" />;
  if (saved && !retake) return <Results courses={saved.courses} at={saved.at} fresh={fresh} onRetake={() => { setRetake(true); setFresh(false); setChosen(saved.courses.map((c) => c.track)); }} />;

  const count = chosen.reduce((n, s) => n + (pool.find((p) => p.slug === s)?.sections.length ?? 0), 0);
  const toggle = (slug: string) => setChosen((c) => c.includes(slug) ? c.filter((s) => s !== slug) : c.length >= MAX_COURSES ? c : [...c, slug]);
  const start = () => {
    const asked = buildQuiz(pool, chosen);
    setRun({ asked, picks: asked.map(() => undefined), i: 0, deadline: Date.now() + asked.length * SECONDS_PER_QUESTION * 1000, pool });
  };

  return (
    <div>
      <p className="text-fg-mid">
        Pick up to {MAX_COURSES} courses. For each one you get a question from every part of the course, easiest part first.
        Your starting point is the first part you miss, so you skip what you already know. Nothing is scored and no XP is involved.
      </p>
      <div className="mt-8 space-y-7">
        {GROUPS.map((g) => {
          const ts = pool.filter((t) => t.audience === g);
          if (!ts.length) return null;
          return (
            <section key={g}>
              <h2 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">{g}</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {ts.map((t) => {
                  const on = chosen.includes(t.slug);
                  const full = !on && chosen.length >= MAX_COURSES;
                  return (
                    <button key={t.slug} type="button" aria-pressed={on} disabled={full} onClick={() => toggle(t.slug)}
                      className={cn("flex min-w-0 items-center gap-3 rounded-[var(--radius-card)] border p-3 text-left transition-colors",
                        on ? "border-accent/60 bg-accent/10" : "border-line bg-bg-1 hover:border-accent/40 hover:bg-bg-2", full && "opacity-40")}>
                      <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg border", on ? "border-accent/50 text-accent-hi" : "border-line bg-bg-2 text-fg-mid")}>
                        {on ? <Check className="size-4" /> : <CategoryIcon name={t.icon} className="size-4" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-fg-hi">{t.title}</span>
                        <span className="block text-xs text-fg-lo">{t.sections.length} questions · {t.lessons} lessons</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <div className="sticky bottom-20 mt-8 flex flex-wrap items-center gap-3 rounded-[var(--radius-card)] border border-line bg-bg-1/95 p-4 backdrop-blur lg:bottom-4">
        <p className="min-w-0 flex-1 text-sm text-fg-mid">
          {chosen.length ? <>{chosen.length} of {MAX_COURSES} courses · {count} questions · about {Math.ceil((count * SECONDS_PER_QUESTION) / 60)} minutes</> : "Choose at least one course."}
        </p>
        {saved && <Button variant="ghost" onClick={() => setRetake(false)}>Back to my result</Button>}
        <Button disabled={!chosen.length} onClick={start}>Start the check <ArrowRight /></Button>
      </div>
    </div>
  );
}

function useClock(deadline: number) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 500);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [deadline]);
  return now ? Math.max(0, Math.ceil((deadline - now) / 1000)) : null;
}

function Quiz({ run, setRun, onDone }: { run: Run; setRun: (r: Run) => void; onDone: (picks: (number | undefined)[]) => void }) {
  const left = useClock(run.deadline);
  const [pick, setPick] = useState<number | undefined>(undefined);
  const a = run.asked[run.i];
  const track = run.pool.find((t) => t.slug === a.track)!;
  const ended = useRef(false);

  useEffect(() => {
    if (left === 0 && !ended.current) { ended.current = true; onDone(run.picks); }
  }, [left, onDone, run.picks]);

  const next = (choice: number | undefined) => {
    const picks = run.picks.map((p, i) => (i === run.i ? choice : p));
    setPick(undefined);
    if (run.i + 1 >= run.asked.length) { ended.current = true; onDone(picks); return; }
    setRun({ ...run, picks, i: run.i + 1 });
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Badge><CategoryIcon name={track.icon} className="size-3.5" /> {track.title}</Badge>
        <span className="font-mono text-xs text-fg-lo">Question {run.i + 1} of {run.asked.length}</span>
        <span role="timer" aria-label="Time left" className={cn("ml-auto inline-flex items-center gap-1.5 font-mono text-sm", left !== null && left <= 30 ? "text-amber-300" : "text-fg-mid")}>
          <Clock className="size-4" /> {left === null ? "–" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}
        </span>
      </div>
      <FillBar className="mt-3 h-1" barClassName="bg-accent" pct={(100 * run.i) / run.asked.length} />

      <AnimatePresence mode="wait">
        <motion.div key={run.i} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="mt-6">
          <h2 className="text-xl leading-snug font-semibold tracking-tight text-balance md:text-2xl">{renderInline(a.q.q)}</h2>
          {a.q.code && <div className="mt-4"><CodeBlock code={a.q.code} lang={a.q.codeLang ?? "text"} /></div>}
          <ul className="mt-6 space-y-2" role="radiogroup" aria-label="Answer options">
            {a.q.options.map((opt, i) => (
              <li key={i}>
                <button role="radio" aria-checked={pick === i} onClick={() => setPick(i)}
                  className={cn("group flex w-full items-start gap-3 rounded-[var(--radius-card)] border px-4 py-3 text-left text-[15px] transition-colors",
                    pick === i ? "border-accent/60 bg-accent/10" : "border-line bg-bg-1 hover:border-accent/50 hover:bg-bg-2")}>
                  <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border font-mono text-xs",
                    pick === i ? "border-accent text-accent-hi" : "border-line-strong text-fg-lo group-hover:text-fg-hi")}>{LETTERS[i]}</span>
                  <span className="min-w-0 flex-1 break-words">{renderInline(opt)}</span>
                </button>
              </li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
        <Button variant="ghost" onClick={() => next(undefined)}>I don&apos;t know</Button>
        <Button disabled={pick === undefined} onClick={() => next(pick)}>
          {run.i + 1 >= run.asked.length ? "See my result" : "Next"} <ArrowRight />
        </Button>
      </div>
      <p className="mt-4 text-right text-xs text-fg-lo">Guessing only moves your start later than it should be. &quot;I don&apos;t know&quot; is a fine answer.</p>
    </div>
  );
}

function Results({ courses, at, fresh, onRetake }: { courses: CourseResult[]; at: number; fresh: boolean; onRetake: () => void }) {
  const first = useMemo(() => courses.find((c) => c.start), [courses]);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {fresh && <PopIn><span className="grid size-10 place-items-center rounded-full bg-accent/15 text-accent-hi"><Compass className="size-5" /></span></PopIn>}
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold tracking-tight text-fg-hi">{fresh ? "Here's where to start" : "Your starting points"}</h2>
          <p className="text-sm text-fg-lo">From your skill check on {new Date(at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}. Saved on this device.</p>
        </div>
        <Button variant="secondary" onClick={onRetake}><RotateCcw /> Take it again</Button>
      </div>

      {first?.start && (
        <Link href={`/learn/${first.track}/${first.start.slug}`}
          className="mt-6 flex items-center gap-4 rounded-[var(--radius-card)] border border-accent/40 bg-accent/5 p-5 transition-colors hover:bg-accent/10">
          <BookOpen className="size-6 shrink-0 text-accent-hi" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs uppercase tracking-wider text-accent-hi">Your next lesson</span>
            <span className="block truncate text-lg font-medium text-fg-hi">{first.start.title}</span>
            <span className="block text-sm text-fg-lo">{first.title}</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-accent-hi" />
        </Link>
      )}

      <Stagger className="mt-6 space-y-3">
        {courses.map((c) => (
          <div key={c.track} className="rounded-[var(--radius-card)] border border-line bg-bg-1 p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-bg-2 text-accent-hi"><CategoryIcon name={c.icon} className="size-4" /></span>
              <h3 className="min-w-0 flex-1 truncate font-medium text-fg-hi">{c.title}</h3>
              <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium", LEVEL_TONE[c.level])}>{c.level}</span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <FillBar className="flex-1" barClassName="bg-accent" pct={(100 * c.cleared) / c.total} />
              <span className="font-mono text-xs text-fg-lo">{c.correct}/{c.total} right</span>
            </div>
            {c.start ? (
              <p className="mt-3 text-sm text-fg-mid">
                You cleared {c.cleared} of {c.total} parts in a row. Start at{" "}
                <Link className="text-accent-hi hover:underline" href={`/learn/${c.track}/${c.start.slug}`}>{c.start.title}</Link>.
              </p>
            ) : (
              <p className="mt-3 text-sm text-fg-mid">
                You answered every part correctly. Skip the lessons and test yourself
                {c.practice ? <> in <Link className="text-accent-hi hover:underline" href={`/interview/${c.practice}`}>interview practice</Link></> : null}
                {" "}or on the <Link className="text-accent-hi hover:underline" href="/challenges">coding challenges</Link>.
              </p>
            )}
            {c.review.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-fg-lo">Also missed later in the course:</p>
                <ul className="mt-1 flex flex-wrap gap-2">
                  {c.review.map((r) => (
                    <li key={r.slug}><Link href={`/learn/${c.track}/${r.slug}`} className="inline-flex items-center gap-1 rounded-md border border-line bg-bg-2 px-2 py-1 text-xs text-fg-mid hover:text-fg-hi"><X className="size-3 text-rose-300" />{r.title}</Link></li>
                  ))}
                </ul>
              </div>
            )}
            {c.practice && c.start && (
              <Link href={`/interview/${c.practice}`} className="mt-3 inline-flex items-center gap-1.5 text-xs text-fg-lo hover:text-fg-hi"><Mic className="size-3.5" /> Practise this topic</Link>
            )}
          </div>
        ))}
      </Stagger>
    </div>
  );
}

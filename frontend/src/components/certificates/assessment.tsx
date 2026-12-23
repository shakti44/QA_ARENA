"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Award, CheckCircle2, Clock, Loader2, Send, XCircle } from "lucide-react";
import { CodeBlock } from "@/components/lesson/code-block";
import { renderInline } from "@/components/interview/mcq-card";
import { NewBadges } from "@/components/progress/badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { ApiError } from "@/lib/api";
import { getAttempt, submitAttempt, type Attempt, type AttemptResult } from "@/lib/certificates";
import { clock } from "@/lib/contests";
import { cn } from "@/lib/utils";
import { Burst, PopIn } from "@/components/motion";

const LETTERS = "ABCDEF";

export function Assessment({ id }: { id: number }) {
  const { status } = useAccount();
  const [a, setA] = useState<Attempt | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [i, setI] = useState(0);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(0); // set after mount: never read the clock while prerendering
  const sent = useRef(false);
  const key = `qa-arena:assessment:${id}`;

  useEffect(() => {
    if (status !== "signed-in") return;
    getAttempt(id).then((x) => {
      setA(x);
      try { setAnswers(JSON.parse(sessionStorage.getItem(key) ?? "{}")); } catch {}
    }).catch((e) => setError(e instanceof ApiError ? e.message : "Couldn't load the assessment."));
  }, [status, id, key]);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, []);
  useEffect(() => { if (a) sessionStorage.setItem(key, JSON.stringify(answers)); }, [a, answers, key]);

  const submit = useCallback(async () => {
    if (!a || sent.current) return;
    sent.current = true;
    setBusy(true); setError(null);
    try { setResult(await submitAttempt(a.id, answers)); sessionStorage.removeItem(key); }
    catch (e) { sent.current = false; setError(e instanceof ApiError ? e.message : "Couldn't submit. Check your connection and try again."); }
    setBusy(false);
  }, [a, answers, key]);

  const left = a ? new Date(a.deadline).getTime() - now : 1;
  // hand in automatically when time runs out
  const submitRef = useRef(submit);
  useEffect(() => { submitRef.current = submit; }, [submit]);
  useEffect(() => {
    if (!a) return;
    const t = setTimeout(() => submitRef.current(), Math.max(0, new Date(a.deadline).getTime() - Date.now()));
    return () => clearTimeout(t);
  }, [a]);

  if (status === "signed-out") return <p className="text-fg-mid"><Link href="/login" className="text-accent-hi hover:underline">Sign in</Link> to take assessments.</p>;
  if (error && !a) return <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">{error} <Link href="/certificates" className="underline">Back to certificates</Link></p>;
  if (!a || !now) return <div className="h-96 animate-pulse rounded-xl bg-bg-1" />;
  if (result) return <ResultView r={result} />;

  const q = a.questions[i];
  const answered = Object.keys(answers).length;
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="sticky top-14 z-10 -mx-2 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg-0/95 px-4 py-3 backdrop-blur">
        <span className="font-mono text-[13px] text-fg-mid">{answered}/{a.questions.length} answered</span>
        <span role="timer" aria-label="Time left" className={cn("ml-auto inline-flex items-center gap-1.5 font-mono text-lg font-semibold", left < 120_000 ? "text-amber-300" : "text-fg-hi")}>
          <Clock className="size-4" /> {clock(left)}
        </span>
        <Button size="sm" onClick={submit} disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Send />} Submit</Button>
      </div>
      <nav aria-label="Questions" className="flex flex-wrap gap-1.5">
        {a.questions.map((x, n) => (
          <button key={x.id} onClick={() => setI(n)} aria-current={n === i ? "step" : undefined} aria-label={`Question ${n + 1}${x.id in answers ? ", answered" : ""}`}
            className={cn("size-8 rounded-md border font-mono text-[12px]", n === i ? "border-accent text-accent-hi" : x.id in answers ? "border-line bg-bg-3 text-fg-hi" : "border-line text-fg-lo hover:text-fg-hi")}>
            {n + 1}
          </button>
        ))}
      </nav>
      <div>
        <div className="mb-3 flex items-center gap-2"><span className="font-mono text-xs text-fg-lo">Question {i + 1} of {a.questions.length}</span><Badge>{q.topic}</Badge></div>
        <h2 className="text-xl font-semibold leading-snug tracking-tight text-fg-hi">{renderInline(q.prompt)}</h2>
        {q.code && <div className="mt-4"><CodeBlock code={q.code} lang="text" /></div>}
        <ul className="mt-5 space-y-2" role="radiogroup" aria-label="Answer options">
          {q.options.map((opt, n) => {
            const picked = answers[q.id] === n;
            return (
              <li key={n}>
                <button role="radio" aria-checked={picked} onClick={() => setAnswers((s) => ({ ...s, [q.id]: n }))}
                  className={cn("flex w-full items-start gap-3 rounded-[var(--radius-card)] border px-4 py-3 text-left text-[15px] transition-colors",
                    picked ? "border-accent/60 bg-accent/10" : "border-line bg-bg-1 hover:border-accent/50 hover:bg-bg-2")}>
                  <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border font-mono text-xs", picked ? "border-accent text-accent-hi" : "border-line-strong text-fg-lo")}>{LETTERS[n]}</span>
                  <span className="min-w-0 flex-1 break-words">{renderInline(opt)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {error && <p role="alert" className="text-[13px] text-rose-300">{error}</p>}
      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => setI((n) => n - 1)} disabled={i === 0}><ArrowLeft /> Previous</Button>
        {i + 1 < a.questions.length
          ? <Button variant="secondary" onClick={() => setI((n) => n + 1)}>Next <ArrowRight /></Button>
          : <Button onClick={submit} disabled={busy}><Send /> Submit {answered < a.questions.length ? `(${a.questions.length - answered} unanswered)` : ""}</Button>}
      </div>
    </div>
  );
}

function ResultView({ r }: { r: AttemptResult }) {
  const missed = r.results.filter((x) => !x.correct);
  const topics = [...new Set(missed.map((x) => x.topic))];
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className={cn("rounded-xl border p-8 text-center", r.passed ? "border-accent/40 bg-accent/10" : "border-line bg-bg-1")}>
        {r.passed ? <PopIn className="relative mx-auto"><Burst spread={2.2} /><Award className="size-10 text-accent" /></PopIn> : <XCircle className="mx-auto size-10 text-rose-300" />}
        <h2 className="mt-3 text-2xl font-semibold text-fg-hi">{r.passed ? "You passed" : r.late ? "Time ran out" : "Not this time"}</h2>
        <p className="mt-1 text-fg-mid">{r.correct} of {r.total} right: <b className="text-fg-hi">{r.score}%</b> (pass mark {r.pass_mark}%).</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {r.certificate && <Button asChild><Link href={`/certificate/${r.certificate}`}><Award /> See your certificate</Link></Button>}
          <Button variant="secondary" asChild><Link href="/certificates">Back to certificates</Link></Button>
        </div>
        {!r.passed && r.retry_at && <p className="mt-3 text-[13px] text-fg-lo">You can try again from {new Date(r.retry_at).toLocaleString()}.</p>}
      </div>
      <NewBadges badges={r.new_achievements} />
      {topics.length > 0 && (
        <div className="rounded-xl border border-line bg-bg-1 p-5">
          <h3 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">Topics to review</h3>
          <ul className="mt-2 space-y-1 text-[14px] text-fg-mid">{topics.map((t) => <li key={t} className="flex items-center gap-2"><CheckCircle2 className="size-3.5 text-fg-lo" /> {t}</li>)}</ul>
          <p className="mt-3 text-[12.5px] text-fg-lo">Go back over these lessons, then practise their questions in Interview practice before your next try.</p>
        </div>
      )}
    </div>
  );
}

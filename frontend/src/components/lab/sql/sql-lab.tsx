"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, ChevronRight, Circle, CircleDot, Database, Lightbulb, Loader2, Play, Send, Table2, XCircle } from "lucide-react";
import { CodeEditor } from "@/components/challenges/code-editor";
import { NewBadges } from "@/components/progress/badges";
import { Badge, DifficultyBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { ApiError } from "@/lib/api";
import { getInfo, getMine, parseSchema, SqlRunner, submitTask, type Mine, type RunOutcome, type SqlInfo, type SqlTask,
  type SubmitResult } from "@/lib/sqllab";
import { cn } from "@/lib/utils";
import { ResultTable } from "./result-table";
import { XpGain } from "@/components/motion";

const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
const EXPLORE = "SELECT * FROM orders\nORDER BY created_at DESC\nLIMIT 10;";
const draftKey = (slug: string | null) => `qa-arena:sqllab:${slug ?? "explore"}`;

function starter(t: SqlTask | null) {
  if (!t) return EXPLORE;
  return t.mode === "query"
    ? `-- ${t.title}\n-- Return: ${t.columns.join(", ")}\nSELECT \n`
    : `-- ${t.title}\n-- Every run starts from a fresh copy of the database.\n-- Add a SELECT at the end to see what your statements changed.\n`;
}

function loadDraft(t: SqlTask | null) {
  try { return localStorage.getItem(draftKey(t?.slug ?? null)) ?? starter(t); } catch { return starter(t); }
}

export function SqlLab() {
  const { status } = useAccount();
  const [info, setInfo] = useState<SqlInfo | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mine, setMine] = useState<Mine | null>(null);
  const [task, setTask] = useState<SqlTask | null>(null);
  const [sql, setSql] = useState(EXPLORE);
  const [run, setRun] = useState<RunOutcome | null>(null);
  const [verdict, setVerdict] = useState<SubmitResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"run" | "submit" | null>(null);
  const [showHint, setShowHint] = useState(false);
  const runner = useRef<SqlRunner | null>(null);

  useEffect(() => {
    let live = true;
    getInfo().then((d) => {
      if (!live) return;
      setInfo(d);
      runner.current = new SqlRunner(d.practice_sql);
      // ?task=<slug> opens that task (links from the weekly contest)
      const wanted = d.tasks.find((t) => t.slug === new URLSearchParams(window.location.search).get("task")) ?? null;
      setTask(wanted);
      setSql(loadDraft(wanted));
    }).catch(() => live && setLoadError("The lab couldn't load. Check that the API is running, then reload."));
    return () => { live = false; runner.current?.dispose(); };
  }, []);

  useEffect(() => {
    if (status !== "signed-in") return;
    let live = true;
    getMine().then((m) => live && setMine(m)).catch(() => {});
    return () => { live = false; };
  }, [status]);

  const tables = useMemo(() => (info ? parseSchema(info.schema) : []), [info]);

  function choose(t: SqlTask | null) {
    setTask(t);
    setSql(loadDraft(t));
    setRun(null);
    setVerdict(null);
    setSubmitError(null);
    setShowHint(false);
  }

  function edit(v: string) {
    setSql(v);
    try { localStorage.setItem(draftKey(task?.slug ?? null), v); } catch {}
  }

  async function doRun(current?: string) {
    if (!runner.current || busy) return;
    setBusy("run");
    setVerdict(null);
    setRun(await runner.current.run(current ?? sql));
    setBusy(null);
  }

  async function doSubmit() {
    if (!task || busy) return;
    setBusy("submit");
    setSubmitError(null);
    try {
      const r = await submitTask(task.slug, sql);
      setVerdict(r);
      setMine((m) => {
        const base = m ?? { best: {}, why: {} };
        return { best: { ...base.best, [task.slug]: Math.max(base.best[task.slug] ?? 0, r.score) },
          why: r.why ? { ...base.why, [task.slug]: r.why } : base.why };
      });
    } catch (e) {
      setSubmitError(e instanceof ApiError ? e.message : "Couldn't reach the grader. Try again.");
    }
    setBusy(null);
  }

  if (loadError) return <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 p-4 text-[14px] text-fg-hi">{loadError}</p>;
  if (!info) return <div className="h-96 animate-pulse rounded-xl border border-line bg-bg-1" aria-label="Loading the SQL lab" />;

  const solved = info.tasks.filter((t) => mine?.best[t.slug] === 100).length;

  return (
    <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="space-y-5">
        <nav aria-label="SQL tasks" className="rounded-xl border border-line bg-bg-1 p-2">
          <button type="button" onClick={() => choose(null)} aria-current={task === null ? "true" : undefined}
            className={cn("flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13.5px]", task === null ? "bg-bg-3 text-fg-hi" : "text-fg-mid hover:bg-bg-2")}>
            <Database className="size-4 text-accent" /> Explore the database
          </button>
          <p className="px-3 pb-1 pt-3 text-[12px] text-fg-lo">
            {status === "signed-in" ? `${solved} of ${info.tasks.length} tasks solved` : `${info.tasks.length} tasks`}
          </p>
          {LEVELS.map((level) => (
            <section key={level} aria-labelledby={`sql-${level}`}>
              <h2 id={`sql-${level}`} className="px-3 pb-1 pt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-lo">{level}</h2>
              <ul>
                {info.tasks.filter((t) => t.level === level).map((t) => {
                  const best = mine?.best[t.slug];
                  const Icon = best === 100 ? CheckCircle2 : best ? CircleDot : Circle;
                  return (
                    <li key={t.slug}>
                      <button type="button" onClick={() => choose(t)} aria-current={task?.slug === t.slug ? "true" : undefined}
                        className={cn("flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-[13.5px]",
                          task?.slug === t.slug ? "bg-bg-3 text-fg-hi" : "text-fg-mid hover:bg-bg-2")}>
                        <Icon aria-label={best === 100 ? "Solved" : best ? `Best score ${best}%` : "Not solved"}
                          className={cn("size-3.5 shrink-0", best === 100 ? "text-accent" : best ? "text-warn" : "text-fg-lo")} />
                        <span className="min-w-0 flex-1 truncate">{t.title}</span>
                        <span className="font-mono text-[11px] text-fg-lo">{t.xp}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </nav>
        <section aria-labelledby="sql-schema" className="rounded-xl border border-line bg-bg-1 p-3">
          <h2 id="sql-schema" className="mb-2 flex items-center gap-2 text-[13px] font-medium text-fg-hi"><Table2 className="size-4 text-accent" /> Tables</h2>
          <div className="space-y-1">
            {tables.map((t) => (
              <details key={t.table} className="group rounded-md">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[12.5px] text-fg-hi hover:bg-bg-2">
                  <ChevronRight className="size-3 text-fg-lo transition-transform group-open:rotate-90" />{t.table}
                </summary>
                <ul className="ml-6 space-y-0.5 py-1">
                  {t.columns.map((c) => (
                    <li key={c.name} className="flex justify-between gap-2 font-mono text-[11.5px]">
                      <span className="text-fg-mid">{c.name}</span><span className="truncate text-fg-lo">{c.type}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
      </aside>

      <div className="min-w-0 space-y-4">
        <section aria-labelledby="sql-task" className="rounded-xl border border-line bg-bg-1 p-5">
          {task ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <DifficultyBadge level={task.level} />
                <Badge>{task.xp} XP</Badge>
                {task.mode === "change" && <Badge tone="info">Data fix</Badge>}
                {mine?.best[task.slug] === 100 && <Badge tone="accent">Solved</Badge>}
              </div>
              <h2 id="sql-task" className="mt-3 text-xl font-semibold text-fg-hi">{task.title}</h2>
              <p className="mt-2 text-[14px] leading-6 text-fg-mid">{task.brief}</p>
              <p className="mt-3 text-[13px] text-fg-mid">
                {task.mode === "query" ? "Return these columns, in this order: " : "Checked afterwards: "}
                {task.columns.map((c) => <code key={c} className="mr-1 rounded bg-bg-3 px-1.5 py-0.5 font-mono text-[12px] text-fg-hi">{c}</code>)}
                {task.mode === "change" && " tables"}
              </p>
              <div className="mt-3">
                <button type="button" onClick={() => setShowHint((v) => !v)} aria-expanded={showHint}
                  className="inline-flex items-center gap-1.5 text-[13px] text-fg-lo hover:text-fg-hi">
                  <Lightbulb className="size-3.5" /> {showHint ? "Hide hint" : "Show a hint"}
                </button>
                {showHint && <p className="mt-2 rounded-lg border border-line bg-bg-2 px-3 py-2 text-[13px] text-fg-mid">{task.hint}</p>}
              </div>
              {mine?.why[task.slug] && !verdict && (
                <p className="mt-3 rounded-lg border border-accent/30 bg-accent/5 px-3 py-2 text-[13px] text-fg-mid"><span className="font-medium text-fg-hi">Why it matters: </span>{mine.why[task.slug]}</p>
              )}
            </>
          ) : (
            <>
              <h2 id="sql-task" className="text-xl font-semibold text-fg-hi">Explore the shop database</h2>
              <p className="mt-2 text-[14px] leading-6 text-fg-mid">
                A small online shop: customers, products, orders, order items and payments. The data has problems in it, as real data does.
                Look around with any SQL you like, then pick a task to find and fix them. Every run starts from a fresh copy, so you can&apos;t break anything.
              </p>
            </>
          )}
        </section>

        <section aria-label="SQL editor" className="overflow-hidden rounded-xl border border-line bg-bg-1">
          <div className="h-56 border-b border-line"><CodeEditor value={sql} language="sql" onChange={edit} onRun={doRun} /></div>
          <div className="flex flex-wrap items-center gap-2 px-4 py-3">
            <Button size="sm" variant="secondary" onClick={() => doRun()} disabled={busy !== null}>
              {busy === "run" ? <Loader2 className="animate-spin" /> : <Play />} Run
            </Button>
            {task && (status === "signed-in" ? (
              <Button size="sm" onClick={doSubmit} disabled={busy !== null}>
                {busy === "submit" ? <Loader2 className="animate-spin" /> : <Send />} Submit
              </Button>
            ) : (
              <span className="text-[13px] text-fg-lo"><Link href="/login" className="text-accent-hi hover:underline">Sign in</Link> to submit and earn XP.</span>
            ))}
            <span className="ml-auto text-[12px] text-fg-lo">Run checks your SQL here in your browser. Submit grades it on the server, on this copy and a hidden one.</span>
          </div>
        </section>

        <div aria-live="polite" className="space-y-3">
          {submitError && <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-[13.5px] text-fg-hi">{submitError}</p>}
          {verdict && <VerdictPanel v={verdict} task={task!} />}
          {run && !verdict && <RunPanel run={run} />}
        </div>
      </div>
    </div>
  );
}

function RunPanel({ run }: { run: RunOutcome }) {
  if (!run.ok) return <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 font-mono text-[13px] text-fg-hi">{run.error}</p>;
  if (run.results.length === 0) {
    return <p className="rounded-lg border border-line bg-bg-1 px-4 py-3 text-[13.5px] text-fg-mid">
      Ran in {run.ms} ms. No rows to show{run.changes ? `; the last statement changed ${run.changes} row${run.changes === 1 ? "" : "s"}` : ""}. Add a SELECT to see data.
    </p>;
  }
  return (
    <div className="space-y-3">
      <p className="text-[12.5px] text-fg-lo">Ran in {run.ms} ms{run.results.length > 1 ? `, ${run.results.length} result sets` : ""}.</p>
      {run.results.map((r, i) => <ResultTable key={i} columns={r.columns} rows={r.rows} total={r.total} label={`Result ${i + 1}`} />)}
    </div>
  );
}

function VerdictPanel({ v, task }: { v: SubmitResult; task: SqlTask }) {
  const rows: [string, typeof v.practice][] = [["Practice copy", v.practice], ["Hidden copy", v.hidden]];
  return (
    <div className="space-y-3 rounded-xl border border-line bg-bg-1 p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-lg font-semibold text-fg-hi">{v.score === 100 ? "Solved" : "Not yet"}</h3>
        <Badge tone={v.score === 100 ? "accent" : v.score ? "warn" : "danger"}>Score {v.score}%</Badge>
        {v.xp_awarded > 0 && <XpGain amount={v.xp_awarded} />}
        {v.score === 100 && v.xp_awarded === 0 && <span className="text-[12.5px] text-fg-lo">Already solved: no extra XP.</span>}
      </div>
      <ul className="space-y-2">
        {rows.map(([name, r]) => (
          <li key={name} className="flex gap-2 text-[13.5px]">
            {r.passed ? <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" /> : <XCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />}
            <span><span className="font-medium text-fg-hi">{name}: </span><span className="text-fg-mid">{r.message}</span></span>
          </li>
        ))}
      </ul>
      {v.why && <p className="rounded-lg border border-accent/30 bg-accent/5 px-3 py-2 text-[13px] text-fg-mid"><span className="font-medium text-fg-hi">Why it matters: </span>{v.why}</p>}
      {task.mode === "query" && v.practice.columns && v.practice.rows && !v.practice.passed && (
        <div className="space-y-2">
          <p className="text-[12.5px] text-fg-lo">Your rows on the practice copy{v.practice.expected_rows !== undefined ? ` (the right answer has ${v.practice.expected_rows})` : ""}:</p>
          <ResultTable columns={v.practice.columns} rows={v.practice.rows} label="Your rows" />
        </div>
      )}
      <NewBadges badges={v.new_achievements} />
    </div>
  );
}

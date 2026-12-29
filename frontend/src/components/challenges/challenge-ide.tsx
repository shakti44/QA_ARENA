"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, BookOpen, Bug, CheckCircle2, ChevronDown, Clock, Eye, Loader2, Lock, Play, RotateCcw, Send, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/markdown";
import { NewBadges } from "@/components/progress/badges";
import { CodeEditor } from "./code-editor";
import { api, ApiError } from "@/lib/api";
import { useAccount } from "@/lib/account";
import { DIFFICULTY_TONE, show, type CaseResult, type ChallengeDetail, type Language, type RunResult } from "@/lib/challenges";
import { ActivePill, PopIn, Stagger, XpGain } from "@/components/motion";
import { WriteupPanel } from "./writeup";

type Attempt = { id: number; language: string; status: string; score: number; passed: number; total: number; xp_awarded: number; created_at: string; code: string };
type Mine = { best_score: number | null; xp_earned: number; completed: boolean; attempts: Attempt[] };

const draftKey = (slug: string, lang: string) => `qa-arena:code:${slug}:${lang}`;

export function ChallengeIde({ slug }: { slug: string }) {
  const { status } = useAccount();
  const [c, setC] = useState<ChallengeDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lang, setLang] = useState<Language>("python");
  const [code, setCode] = useState("");
  const [tab, setTab] = useState<"problem" | "attempts" | "writeup">("problem");
  const [busy, setBusy] = useState<"run" | "submit" | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [consoleTab, setConsoleTab] = useState<"results" | "output">("results");
  const [mine, setMine] = useState<Mine | null>(null);
  const [showModel, setShowModel] = useState(false);

  useEffect(() => {
    api<ChallengeDetail>(`/challenges/${slug}`, { auth: false }).then((d) => {
      const l = d.languages[0];
      setC(d); setLang(l);
      document.title = `${d.title} · QA Arena`;
      setCode(localStorage.getItem(draftKey(slug, l)) ?? d.starter[l] ?? "");
    }).catch((e) => setLoadError(e instanceof ApiError && e.status === 404 ? "not-found" : e.message));
  }, [slug]);

  const loadMine = useCallback(() => {
    if (status === "signed-in") api<Mine>(`/challenges/${slug}/mine`).then(setMine).catch(() => {});
  }, [slug, status]);
  useEffect(() => { loadMine(); }, [loadMine]);

  function edit(v: string) {
    setCode(v);
    localStorage.setItem(draftKey(slug, lang), v);
  }
  function switchLang(l: Language) {
    if (!c) return;
    setLang(l);
    setCode(localStorage.getItem(draftKey(slug, l)) ?? c.starter[l] ?? "");
    setResult(null);
  }
  function reset() {
    if (!c) return;
    localStorage.removeItem(draftKey(slug, lang));
    setCode(c.starter[lang] ?? "");
  }

  const go = useCallback(async (mode: "run" | "submit") => {
    if (!c || busy || status !== "signed-in") return;
    setBusy(mode); setRunError(null); setConsoleTab("results");
    try {
      const r = await api<RunResult>(`/challenges/${slug}/${mode}`, { method: "POST", body: { language: lang, code } });
      setResult(r);
      if (r.status !== "passed" && r.status !== "failed" && r.log) setConsoleTab("output");
      if (mode === "submit") loadMine();
    } catch (e) {
      setRunError(e instanceof Error ? e.message : String(e));
    } finally { setBusy(null); }
  }, [c, busy, status, slug, lang, code, loadMine]);

  if (loadError === "not-found") return <Centered><p className="text-fg-hi">This challenge doesn&apos;t exist.</p><Link href="/challenges" className="mt-2 text-sm text-accent">All challenges</Link></Centered>;
  if (loadError) return <Centered><p className="text-fg-mid">The challenge couldn&apos;t be loaded ({loadError}).</p></Centered>;
  if (!c) return <div className="h-[calc(100dvh-3.5rem)] animate-pulse bg-bg-1" />;

  const canRun = c.executable && status === "signed-in";
  const editorValue = showModel && c.reference_solution ? c.reference_solution[lang] ?? "" : code;

  return (
    <div className="flex flex-col lg:h-[calc(100dvh-3.5rem)] lg:flex-row">
      {/* Problem */}
      <section className="flex min-h-0 flex-col border-line lg:w-[42%] lg:border-r">
        <div className="flex h-11 shrink-0 items-center gap-1 border-b border-line px-3">
          <Link href="/challenges" className="mr-2 rounded p-1 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="All challenges"><ArrowLeft className="size-4" /></Link>
          <TabButton group="side" active={tab === "problem"} onClick={() => setTab("problem")}>Problem</TabButton>
          {c.executable && <TabButton group="side" active={tab === "attempts"} onClick={() => setTab("attempts")}>Submissions{mine?.attempts.length ? ` (${mine.attempts.length})` : ""}</TabButton>}
          {c.executable && <TabButton group="side" active={tab === "writeup"} onClick={() => setTab("writeup")}>Write-up{!mine?.completed && <Lock className="ml-1 inline size-3 text-fg-lo" />}</TabButton>}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 md:p-6">
          {tab === "problem" ? (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge tone={DIFFICULTY_TONE[c.difficulty]}>{c.difficulty}</Badge>
                <Badge>{c.category_name}</Badge>
                {c.executable && <Badge>{c.xp} XP</Badge>}
                {mine?.completed ? <Badge tone="accent"><CheckCircle2 /> Solved</Badge> : mine?.best_score != null ? <Badge>Best {mine.best_score}%</Badge> : null}
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-fg-hi">{c.title}</h1>
              {!c.executable && (
                <div className="mt-4 flex gap-3 rounded-lg border border-amber-400/30 bg-amber-400/5 p-3 text-sm text-amber-100/90">
                  <Lock className="mt-0.5 size-4 shrink-0 text-amber-300" /><p>{c.not_executable_reason}</p>
                </div>
              )}
              <div className="mt-5"><Markdown>{c.statement}</Markdown></div>
              {c.kind === "function" && (
                <div className="mt-6 space-y-2">
                  <h2 className="text-sm font-medium text-fg-hi">Signature</h2>
                  <pre className="overflow-x-auto rounded-lg border border-line bg-bg-0 p-3 font-mono text-[13px] text-fg-hi">{c.signatures[lang]}</pre>
                </div>
              )}
              {c.examples.length > 0 && (
                <div className="mt-6 space-y-3">
                  <h2 className="text-sm font-medium text-fg-hi">Examples</h2>
                  {c.examples.map((e, i) => (
                    <div key={i} className="rounded-lg border border-line bg-bg-0 p-3 font-mono text-[13px] leading-6">
                      <div><span className="text-fg-lo">Input: </span><span className="text-fg-hi">{e.input.map(show).join(", ")}</span></div>
                      <div><span className="text-fg-lo">Output: </span><span className="text-accent-hi">{show(e.expected)}</span></div>
                    </div>
                  ))}
                  <p className="text-xs text-fg-lo">Submitting also runs {c.hidden_cases} hidden test{c.hidden_cases === 1 ? "" : "s"}.</p>
                </div>
              )}
              {c.kind === "pytest" && (
                <p className="mt-6 rounded-lg border border-line bg-bg-0 p-3 text-xs leading-5 text-fg-mid">
                  <Bug className="mr-1.5 inline size-3.5 text-accent" />
                  {c.module
                    ? <><b className="text-fg-hi">Run</b> checks your tests against the correct <code className="font-mono">{c.module}</code> module.{" "}</>
                    : <><b className="text-fg-hi">Run</b> checks your tests in a real headless browser against the correct practice site.{" "}</>}
                  <b className="text-fg-hi">Submit</b> also runs them against {c.hidden_cases} versions with a planted bug.
                </p>
              )}
            </>
          ) : tab === "writeup" ? <WriteupPanel slug={slug} signedIn={status === "signed-in"} solved={status === "signed-in" ? (mine ? mine.completed : undefined) : false} />
          : <Attempts mine={mine} signedIn={status === "signed-in"} onLoad={(a) => { switchLang(a.language as Language); edit(a.code); }} />}
        </div>
      </section>

      {/* Editor + console */}
      <section className="flex min-h-[80dvh] min-w-0 flex-1 flex-col lg:min-h-0">
        <div className="flex min-h-11 shrink-0 flex-wrap items-center gap-2 border-y border-line px-3 py-1.5 lg:border-t-0">
          {c.languages.length > 1 ? (
            <div className="flex rounded-md border border-line p-0.5 text-xs">
              {c.languages.map((l) => (
                <button key={l} onClick={() => switchLang(l)} className={`rounded px-2.5 py-1 ${lang === l ? "bg-bg-3 text-fg-hi" : "text-fg-mid hover:text-fg-hi"}`}>{l === "python" ? "Python" : "Java"}</button>
              ))}
            </div>
          ) : <span className="font-mono text-xs text-fg-lo">{c.test_file ?? (lang === "python" ? "solution.py" : "Solution.java")}</span>}
          {!showModel && <button onClick={reset} className="ml-1 rounded p-1.5 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" title="Reset to the starter code"><RotateCcw className="size-3.5" /></button>}
          <div className="ml-auto flex items-center gap-2">
            {!c.executable ? (
              <Button size="sm" variant={showModel ? "secondary" : "outline"} onClick={() => setShowModel((s) => !s)}>
                <Eye /> {showModel ? "Back to my answer" : "Compare with model answer"}
              </Button>
            ) : status !== "signed-in" ? (
              <Button size="sm" asChild><Link href={`/login?next=/challenges/${slug}`}><Lock /> Sign in to run code</Link></Button>
            ) : (
              <>
                <Button size="sm" variant="secondary" disabled={!canRun || !!busy} onClick={() => go("run")} title="Run the examples (Ctrl/⌘ + Enter)">
                  {busy === "run" ? <Loader2 className="animate-spin" /> : <Play />} Run
                </Button>
                <Button size="sm" disabled={!canRun || !!busy} onClick={() => go("submit")}>
                  {busy === "submit" ? <Loader2 className="animate-spin" /> : <Send />} Submit
                </Button>
              </>
            )}
          </div>
        </div>
        <div className="min-h-[320px] flex-1">
          <CodeEditor value={editorValue} language={lang} onChange={showModel ? undefined : edit} readOnly={showModel} onRun={canRun ? () => go("run") : undefined} />
        </div>
        {c.executable && (
          <Console result={result} error={runError} busy={busy} tab={consoleTab} setTab={setConsoleTab} pytest={c.kind === "pytest"} onWriteup={() => { setTab("writeup"); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
        )}
      </section>
    </div>
  );
}

const STATUS: Record<string, { label: string; tone: string; icon: typeof CheckCircle2 }> = {
  passed: { label: "Accepted", tone: "text-accent", icon: CheckCircle2 },
  failed: { label: "Some tests failed", tone: "text-rose-300", icon: XCircle },
  error: { label: "Runtime error", tone: "text-rose-300", icon: AlertTriangle },
  compile_error: { label: "Compile error", tone: "text-rose-300", icon: AlertTriangle },
  timeout: { label: "Time limit exceeded", tone: "text-amber-300", icon: Clock },
  invalid: { label: "Not ready to score", tone: "text-amber-300", icon: AlertTriangle },
};

function Console({ result, error, busy, tab, setTab, pytest, onWriteup }: {
  result: RunResult | null; error: string | null; busy: string | null; tab: "results" | "output"; setTab: (t: "results" | "output") => void; pytest: boolean; onWriteup: () => void;
}) {
  return (
    <div className="flex h-[42%] min-h-[220px] shrink-0 flex-col border-t border-line bg-bg-1">
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-line px-3">
        <TabButton group="console" active={tab === "results"} onClick={() => setTab("results")}>Test results</TabButton>
        <TabButton group="console" active={tab === "output"} onClick={() => setTab("output")}>Output</TabButton>
        {result && <span className="ml-auto font-mono text-[11px] text-fg-lo">{result.mode === "run" ? "Run" : "Submit"} · {result.duration_ms} ms</span>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 text-sm">
        {busy ? (
          <p className="flex items-center gap-2 text-fg-mid"><Loader2 className="size-4 animate-spin text-accent" /> {busy === "run" ? "Running in the sandbox…" : "Running every test in the sandbox…"}</p>
        ) : error ? (
          <p role="alert" className="text-rose-300">{error}</p>
        ) : !result ? (
          <p className="text-fg-lo">Run your code to see results here. <span className="font-mono text-xs">Ctrl/⌘ + Enter</span> runs the examples.</p>
        ) : tab === "output" ? (
          <pre className="whitespace-pre-wrap font-mono text-xs leading-5 text-fg-mid">{result.log || "No output."}</pre>
        ) : <Results r={result} pytest={pytest} onWriteup={onWriteup} />}
      </div>
    </div>
  );
}

function Results({ r, pytest, onWriteup }: { r: RunResult; pytest: boolean; onWriteup: () => void }) {
  const s = STATUS[r.status] ?? STATUS.failed;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <PopIn className={`items-center gap-1.5 font-medium ${s.tone}`}><s.icon className="size-4" /> {s.label}</PopIn>
        {r.total > 0 && <span className="font-mono text-xs text-fg-mid">{r.passed}/{r.total} {pytest && r.mode === "submit" ? "bugs caught" : "tests passed"}{r.mode === "submit" ? ` · score ${r.score}%` : ""}</span>}
        {r.mode === "submit" && (r.xp_awarded > 0
          ? <XpGain amount={r.xp_awarded} />
          : r.best_score != null && <span className="text-xs text-fg-lo">No new XP (your best is {r.best_score}%)</span>)}
        {r.daily_bonus ? <span className="text-xs text-amber-300">+{r.daily_bonus} daily challenge bonus</span> : null}
        {r.mode === "submit" && r.score === 100 && (
          <button onClick={onWriteup} className="ml-auto inline-flex items-center gap-1 rounded-md border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent-hi hover:bg-accent/20">
            Read the write-up <BookOpen className="size-3.5" />
          </button>
        )}
      </div>
      <NewBadges badges={r.new_achievements} />
      {r.message && <p className="text-fg-mid">{r.message}</p>}
      {(r.status === "compile_error" || (r.status === "error" && r.cases.every((c) => c.status === "not_run"))) && r.log && (
        <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-md bg-bg-0 p-3 font-mono text-xs text-rose-200">{r.log}</pre>
      )}
      <Stagger className="space-y-1.5">{r.cases.map((c, i) => <CaseRow key={i} c={c} n={i + 1} pytest={pytest} />)}</Stagger>
    </div>
  );
}

function CaseRow({ c, n, pytest }: { c: CaseResult; n: number; pytest: boolean }) {
  const [open, setOpen] = useState(!c.hidden && !c.passed && n <= 2);
  const label = pytest ? `Planted bug ${n}` : c.hidden ? `Hidden test ${n}` : `Example ${n}`;
  const tone = c.passed ? "text-accent" : c.status === "not_run" ? "text-fg-lo" : "text-rose-300";
  const verdict = pytest ? (c.passed ? "Caught" : "Not caught")
    : { passed: "Passed", wrong_answer: "Wrong answer", error: "Error", timeout: "Too slow", not_run: "Not run" }[c.status];
  const detail = !c.hidden;
  return (
    <div className="rounded-md border border-line bg-bg-0/60">
      <button className="flex w-full items-center gap-2 px-3 py-2 text-left" onClick={() => detail && setOpen((o) => !o)} disabled={!detail}>
        {c.passed ? <CheckCircle2 className="size-4 text-accent" /> : <XCircle className={`size-4 ${tone}`} />}
        <span className="text-fg-hi">{label}</span>
        {c.note && <span className="truncate text-xs text-fg-lo">· {c.note}</span>}
        <span className={`ml-auto text-xs ${tone}`}>{verdict}</span>
        {detail && <ChevronDown className={`size-4 text-fg-lo transition-transform ${open ? "rotate-180" : ""}`} />}
      </button>
      {detail && open && (
        <div className="space-y-1 border-t border-line px-3 py-2 font-mono text-xs leading-5">
          <Row k="Input" v={(c.input ?? []).map(show).join(", ")} />
          <Row k="Expected" v={show(c.expected)} tone="text-accent-hi" />
          {c.status === "wrong_answer" || c.status === "passed" ? <Row k="Your output" v={show(c.actual)} tone={c.passed ? "text-accent-hi" : "text-rose-200"} /> : null}
          {c.error && <Row k="Error" v={c.error} tone="text-rose-200" />}
          {c.output && <Row k="Printed" v={c.output} />}
        </div>
      )}
    </div>
  );
}

function Row({ k, v, tone = "text-fg-hi" }: { k: string; v: string; tone?: string }) {
  return <div className="flex gap-3"><span className="w-20 shrink-0 text-fg-lo">{k}</span><span className={`whitespace-pre-wrap break-all ${tone}`}>{v}</span></div>;
}

function Attempts({ mine, signedIn, onLoad }: { mine: Mine | null; signedIn: boolean; onLoad: (a: Attempt) => void }) {
  if (!signedIn) return <p className="text-sm text-fg-mid">Sign in to keep your submissions.</p>;
  if (!mine) return <div className="h-32 animate-pulse rounded-lg bg-bg-2" />;
  if (!mine.attempts.length) return <p className="text-sm text-fg-mid">No submissions yet. Submit to get a score and XP.</p>;
  return (
    <div className="space-y-3">
      <p className="text-sm text-fg-mid">Best score <b className="text-fg-hi">{mine.best_score}%</b> · {mine.xp_earned} XP earned</p>
      <ul className="divide-y divide-line rounded-lg border border-line">
        {mine.attempts.map((a) => (
          <li key={a.id} className="flex items-center gap-3 px-3 py-2 text-sm">
            {a.status === "passed" ? <CheckCircle2 className="size-4 text-accent" /> : <XCircle className="size-4 text-rose-300" />}
            <span className="font-mono text-xs text-fg-hi">{a.score}%</span>
            <span className="text-xs text-fg-lo">{a.language === "python" ? "Python" : "Java"} · {new Date(a.created_at).toLocaleString()}</span>
            {a.xp_awarded > 0 && <span className="text-xs text-accent-hi">+{a.xp_awarded} XP</span>}
            <button onClick={() => onLoad(a)} className="ml-auto text-xs text-accent hover:text-accent-hi">Load code</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TabButton({ group, active, onClick, children }: { group: string; active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`relative rounded px-2.5 py-1 text-[13px] transition-colors ${active ? "text-fg-hi" : "text-fg-mid hover:text-fg-hi"}`}>
      {active && <ActivePill group={`ide-${group}`} className="bg-bg-2" />}
      <span className="relative">{children}</span>
    </button>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="flex h-[60dvh] flex-col items-center justify-center text-center">{children}</div>;
}

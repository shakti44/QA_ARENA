"use client";
import { NewBadges } from "@/components/progress/badges";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Loader2, Lock, Search, Send, Smartphone, Sparkles, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/markdown";
import { useAccount } from "@/lib/account";
import { API_BASE, ApiError } from "@/lib/api";
import { DIFFICULTY_TONE } from "@/lib/challenges";
import { labApi } from "@/lib/lab";
import { cn } from "@/lib/utils";
import type { HuntResult, MissionDetail, Report } from "@/lib/weblab";
import {
  PLAYGROUND_STARTER, STRATEGY_HINT, type AppiumTask, type DeviceState, type LocateResult, type LocatorMission, type LocatorResult,
} from "@/lib/mobilelab";
import { ReportForm, ReportList } from "../web/bug-reports";
import { ResultBanner } from "../web/web-mission";
import { AppiumPanel, AppiumReference } from "./appium-panel";
import { Inspector, strategiesFor } from "./inspector";
import { PhoneFrame, PhoneShell } from "./phone-frame";
import { XpGain } from "@/components/motion";

type Any = (MissionDetail & { kind: "bug_hunt" }) | LocatorMission | AppiumTask;

function saved<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback; } catch { return fallback; }
}

function useDevice(status: string) {
  const [base, setBase] = useState<string | null>(null);
  const [state, setState] = useState<DeviceState | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (status === "loading") return;
    labApi<{ base: string; token: string }>("/lab/mobile/session", { method: "POST" })
      .then((s) => { setBase(s.base); return labApi<DeviceState>(`/lab/mobile/device/${s.token}/state`); })
      .then(setState).catch(() => setError("Couldn't start the simulated phone. Is the API running?"));
  }, [status]);
  return { base, state, setState, error, setError };
}

export function Header({ title, difficulty, technique, xp, score, children }: { title: string; difficulty?: string; technique: string; xp?: number; score?: number | null; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
      <Link href="/lab/mobile" className="rounded-md p-1.5 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="All mobile missions"><ArrowLeft className="size-4" /></Link>
      <Smartphone className="size-4 text-accent" />
      <h1 className="text-[14px] font-semibold text-fg-hi">{title}</h1>
      {difficulty && <Badge tone={DIFFICULTY_TONE[difficulty] ?? "neutral"}>{difficulty}</Badge>}
      <Badge>{technique}</Badge>
      {xp !== undefined && <span className="font-mono text-[11.5px] text-fg-lo">{xp} XP</span>}
      <div className="ml-auto flex items-center gap-2">
        {score != null && <span className={cn("font-mono text-[13px] font-semibold", score === 100 ? "text-emerald-300" : "text-fg-hi")} data-testid="mission-score">Score {score}%</span>}
        {children}
      </div>
    </header>
  );
}

export function Tabs<T extends string>({ tabs, tab, setTab }: { tabs: [T, string][]; tab: T; setTab: (t: T) => void }) {
  return (
    <div role="tablist" className="flex gap-1 border-b border-line p-1.5">
      {tabs.map(([id, label]) => (
        <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
          className={cn("flex-1 rounded-md px-2 py-1.5 text-[12.5px]", tab === id ? "bg-bg-2 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>{label}</button>
      ))}
    </div>
  );
}

export const SHELL = "flex min-h-[calc(100dvh-3.5rem)] flex-col bg-bg-0 lg:h-[calc(100dvh-3.5rem)] lg:min-h-0";

export function MobileMission({ slug }: { slug: string }) {
  const [m, setM] = useState<Any | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    if (slug === "playground") { document.title = "Mobile playground · QA Arena"; return; }
    labApi<Any>(`/lab/mobile/missions/${slug}`).then((d) => { setM(d); document.title = `${d.title} · QA Arena`; }).catch(() => setMissing(true));
  }, [slug]);
  if (slug === "playground") return <Playground />;
  if (missing) return <div className="p-10 text-center text-fg-mid">This mission doesn&apos;t exist. <Link className="text-accent-hi" href="/lab/mobile">All missions</Link></div>;
  if (!m) return <div className="h-[calc(100dvh-3.5rem)] animate-pulse bg-bg-1" />;
  if (m.kind === "bug_hunt") return <Hunt m={m} />;
  if (m.kind === "locators") return <Locators m={m} />;
  return <AppiumMission t={m} />;
}

// ── bug hunt ─────────────────────────────────────────────────────────────────

function Hunt({ m }: { m: MissionDetail }) {
  const { status } = useAccount();
  const signedIn = status === "signed-in";
  const { base, state, setState, error, setError } = useDevice(status);
  const key = `qa-arena:lab:mobile:${m.slug}`;
  const [tab, setTab] = useState<"brief" | "work" | "list" | "inspect">("brief");
  const [reports, setReports] = useState<Report[]>(() => saved<Report[]>(key, []));
  const [result, setResult] = useState<HuntResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  useEffect(() => { localStorage.setItem(key, JSON.stringify(reports)); }, [reports, key]);
  const onError = useCallback((msg: string) => { setError(msg); setTimeout(() => setError(null), 4000); }, [setError]);

  async function submit() {
    setSubmitting(true); setError(null);
    try {
      setResult(await labApi<HuntResult>(`/lab/mobile/missions/${m.slug}/submit`, { method: "POST", body: { reports: reports.map((r) => ({ title: r.title, area: r.area, category: r.category, steps: r.steps, expected: r.expected, actual: r.actual, severity: r.severity, priority: r.priority })) } }));
      setTab("list");
    } catch (e) { setError(e instanceof ApiError ? e.message : "Couldn't submit. Is the API running?"); } finally { setSubmitting(false); }
  }

  return (
    <div className={SHELL}>
      <Header title={m.title} difficulty={m.difficulty} technique={m.technique} xp={m.xp} score={result?.score}>
        {signedIn
          ? <Button size="sm" onClick={submit} disabled={submitting || !reports.length}>{submitting ? <Loader2 className="animate-spin" /> : <Send />} Submit for scoring</Button>
          : <Button size="sm" variant="secondary" asChild><Link href={`/login?next=/lab/mobile/${m.slug}`}><Lock /> Sign in to submit</Link></Button>}
      </Header>
      {(flash || error) && <div className={cn("border-b border-line px-4 py-1.5 text-[12.5px]", error ? "bg-rose-500/10 text-rose-200" : "bg-accent/10 text-accent-hi")}>{error ?? flash}</div>}
      <div className="grid flex-1 gap-3 p-3 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_430px]">
        <div className="overflow-auto py-2 lg:min-h-0">{base ? <PhoneFrame base={base} state={state} setState={setState} onError={onError} /> : <div className="mx-auto h-[640px] w-[320px] animate-pulse rounded-[36px] border border-line bg-bg-1" />}</div>
        <aside className="flex min-h-[480px] flex-col overflow-hidden rounded-xl border border-line bg-bg-1/50 lg:min-h-0">
          <Tabs tab={tab} setTab={setTab} tabs={[["brief", "Brief"], ["work", "Report a bug"], ["list", `My reports (${reports.length})`], ["inspect", "Inspector"]]} />
          <div className="min-h-0 flex-1 overflow-auto p-4">
            {result && tab !== "brief" && tab !== "inspect" && <ResultBanner result={result} isHunt />}
            {tab === "brief" && (
              <div className="space-y-4 text-[13.5px]">
                <div className="text-fg-mid"><Markdown>{m.brief}</Markdown></div>
                <div>
                  <p className="mb-1.5 text-[12px] uppercase tracking-wider text-fg-lo">Requirements</p>
                  <ol className="list-decimal space-y-1.5 pl-5 text-fg-hi">{m.requirements.map((r) => <li key={r}>{r}</li>)}</ol>
                </div>
                <div className="rounded-lg border border-line bg-bg-1 p-3 text-[12.5px] text-fg-mid">
                  <p className="font-medium text-fg-hi">{m.bug_count} bugs are planted in this app.</p>
                  <p className="mt-1">Many only appear when you use the device controls under the phone. A report counts when it names the right <b>screen</b> and <b>kind of problem</b> for a bug you reproduced in this session. &quot;Reinstall&quot; restores the app and forgets what you reproduced.</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => setTab("work")}>Report a bug</Button>
              </div>
            )}
            {tab === "work" && <ReportForm mission={m} onSave={(r) => { setReports([...reports, r]); setFlash("Report added. Submit when you're ready, or keep testing."); setTimeout(() => setFlash(null), 3500); }} />}
            {tab === "list" && <ReportList mission={m} reports={reports} setReports={(r) => { setReports(r); setResult(null); }} result={result} />}
            {tab === "inspect" && base && state && <Inspector path={base} platform={state.platform} refreshKey={state} />}
          </div>
        </aside>
      </div>
    </div>
  );
}

// ── locator missions ─────────────────────────────────────────────────────────

type Answer = { strategy: string; value: string };

function Locators({ m }: { m: LocatorMission }) {
  const { status } = useAccount();
  const signedIn = status === "signed-in";
  const key = `qa-arena:lab:mobile:${m.slug}`;
  const [answers, setAnswers] = useState<Record<string, Answer>>(() => saved<Record<string, Answer>>(key, {}));
  const [current, setCurrent] = useState(m.targets[0].key);
  const [tests, setTests] = useState<Record<string, LocateResult>>({});
  const [result, setResult] = useState<LocatorResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { localStorage.setItem(key, JSON.stringify(answers)); }, [answers, key]);
  const t = m.targets.find((x) => x.key === current)!;
  const scenePath = `/lab/mobile/scenes/${m.platform}/${t.scene}`;
  const options = strategiesFor(m.platform);
  const a = answers[t.key] ?? { strategy: "id", value: "" };
  const rows = Object.fromEntries((result?.rows ?? []).map((r) => [r.key, r]));

  async function test() {
    if (!a.value.trim()) return;
    try { setTests({ ...tests, [t.key]: await labApi<LocateResult>(`${scenePath}/locate`, { method: "POST", body: a }) }); }
    catch (e) { setTests({ ...tests, [t.key]: { count: 0, matches: [], error: (e as Error).message } }); }
  }

  async function submit() {
    setSubmitting(true); setError(null);
    try {
      setResult(await labApi<LocatorResult>(`/lab/mobile/missions/${m.slug}/submit`, { method: "POST", body: { answers } }));
    } catch (e) { setError(e instanceof ApiError ? e.message : "Couldn't submit. Is the API running?"); } finally { setSubmitting(false); }
  }

  const tr = tests[t.key];
  return (
    <div className={SHELL}>
      <Header title={m.title} difficulty={m.difficulty} technique={m.technique} xp={m.xp} score={result?.score}>
        {signedIn
          ? <Button size="sm" onClick={submit} disabled={submitting || !Object.values(answers).some((x) => x.value.trim())}>{submitting ? <Loader2 className="animate-spin" /> : <Send />} Submit for scoring</Button>
          : <Button size="sm" variant="secondary" asChild><Link href={`/login?next=/lab/mobile/${m.slug}`}><Lock /> Sign in to submit</Link></Button>}
      </Header>
      {error && <div className="border-b border-line bg-rose-500/10 px-4 py-1.5 text-[12.5px] text-rose-200">{error}</div>}
      <div className="grid flex-1 gap-3 p-3 lg:min-h-0 lg:grid-cols-[280px_auto_minmax(0,1fr)]">
        <aside className="space-y-3 overflow-auto lg:min-h-0">
          <p className="text-[13px] leading-6 text-fg-mid">{m.brief}</p>
          {result && (
            <div className="rounded-lg border border-accent/30 bg-accent/10 p-3 text-[13px] font-medium text-accent-hi">
              <span className="inline-flex items-center gap-2">{result.score === 100 ? <CheckCircle2 className="size-4" /> : <Sparkles className="size-4" />}Score {result.score}%</span>
              {result.xp_awarded > 0 && <XpGain amount={result.xp_awarded} className="ml-2" />}
              <span className="ml-2 text-[12px] font-normal text-fg-mid">Best {result.best_score}%</span>
            </div>
          )}
          {result && <NewBadges badges={result.new_achievements} />}
          <ol className="space-y-1">
            {m.targets.map((x, i) => {
              const r = rows[x.key];
              return (
                <li key={x.key}>
                  <button onClick={() => setCurrent(x.key)} className={cn("w-full rounded-lg border px-3 py-2 text-left text-[12.5px]", x.key === current ? "border-accent/50 bg-bg-2" : "border-line bg-bg-1 hover:border-line-strong")}>
                    <span className="flex items-center gap-2">
                      {r ? (r.correct ? <CheckCircle2 className="size-3.5 text-emerald-300" /> : <XCircle className="size-3.5 text-rose-300" />) : <span className="font-mono text-[11px] text-fg-lo">{i + 1}</span>}
                      <span className="flex-1 text-fg-hi">{x.label}</span>
                      <span className="font-mono text-[11px] text-fg-lo">{r ? `${r.points}/${r.max}` : x.points}</span>
                    </span>
                    <span className="mt-0.5 block pl-5 text-[11.5px] text-fg-lo">{x.scene_title}{answers[x.key]?.value ? ` · ${answers[x.key].strategy}` : ""}</span>
                    {r?.note && <span className="mt-1 block pl-5 text-[11.5px] text-amber-200">{r.note}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
        <div className="flex justify-center py-2"><PhoneShell src={`${API_BASE}${scenePath}`} platform={m.platform} orientation="portrait" nonce={0} /></div>
        <section className="flex min-h-[480px] flex-col overflow-hidden rounded-xl border border-line bg-bg-1/50 lg:min-h-0">
          <div className="space-y-2 border-b border-line p-3">
            <p className="text-[13px] font-medium text-fg-hi">{t.label}</p>
            <div className="flex flex-wrap gap-2">
              <select aria-label="Your strategy" value={options.includes(a.strategy) ? a.strategy : "id"} onChange={(e) => setAnswers({ ...answers, [t.key]: { ...a, strategy: e.target.value } })}
                className="rounded-md border border-line bg-bg-0 px-2 py-1.5 font-mono text-[12px] text-fg-hi">
                {options.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input aria-label="Your locator" value={a.value} onChange={(e) => setAnswers({ ...answers, [t.key]: { ...a, value: e.target.value } })}
                onKeyDown={(e) => { if (e.key === "Enter") test(); }} placeholder={STRATEGY_HINT[a.strategy]}
                className="min-w-0 flex-1 rounded-md border border-line bg-bg-0 px-2.5 py-1.5 font-mono text-[12px] text-fg-hi placeholder:text-fg-lo" />
              <Button size="sm" variant="secondary" onClick={test} disabled={!a.value.trim()}><Search /> Test</Button>
            </div>
            {tr && <p className={cn("text-[12px]", tr.error ? "text-rose-200" : tr.count === 1 ? "text-emerald-300" : "text-amber-200")} data-testid="answer-test">
              {tr.error ?? (tr.count === 1 ? `Matches 1 element: ${tr.matches[0].tag}` : `Matches ${tr.count} elements`)}
            </p>}
            <p className="text-[11.5px] text-fg-lo">Testing shows what a locator matches on this screen. Whether it&apos;s the <i>right</i> element is checked when you submit.</p>
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-3"><Inspector key={scenePath} path={scenePath} platform={m.platform} compact /></div>
        </section>
      </div>
    </div>
  );
}

// ── Appium tasks and playground ──────────────────────────────────────────────

function AppiumMission({ t }: { t: AppiumTask }) {
  const { status } = useAccount();
  const key = `qa-arena:lab:mobile:${t.slug}`;
  const [code, setCode] = useState(() => saved<string>(key, t.starter));
  useEffect(() => { localStorage.setItem(key, JSON.stringify(code)); }, [code, key]);
  return (
    <div className={SHELL}>
      <Header title={t.title} difficulty={t.difficulty} technique="Appium with Python" xp={t.xp}>
        <Button size="sm" variant="secondary" asChild><Link href="/lab/mobile/playground"><Smartphone /> Open the phone</Link></Button>
      </Header>
      <div className="border-b border-line px-4 py-2.5 text-[13px] text-fg-mid"><span className="font-medium text-fg-hi">Goal: </span>{t.goal}</div>
      <AppiumPanel code={code} setCode={setCode} starter={t.starter} task={t.slug} signedIn={status === "signed-in"} next={`/lab/mobile/${t.slug}`}>
        <AppiumReference />
      </AppiumPanel>
    </div>
  );
}

function Playground() {
  const { status } = useAccount();
  const { base, state, setState, error, setError } = useDevice(status);
  const [tab, setTab] = useState<"inspect" | "appium">("inspect");
  const key = "qa-arena:lab:mobile:playground";
  const [code, setCode] = useState(() => saved<string>(key, PLAYGROUND_STARTER));
  useEffect(() => { localStorage.setItem(key, JSON.stringify(code)); }, [code, key]);
  const onError = useCallback((msg: string) => { setError(msg); setTimeout(() => setError(null), 4000); }, [setError]);
  return (
    <div className={SHELL}>
      <Header title="Mobile playground" technique="Explore, inspect, automate" />
      {error && <div className="border-b border-line bg-rose-500/10 px-4 py-1.5 text-[12.5px] text-rose-200">{error}</div>}
      <div className="grid flex-1 gap-3 p-3 lg:min-h-0 lg:grid-cols-[auto_minmax(0,1fr)]">
        <div className="overflow-auto py-2 lg:min-h-0">{base ? <PhoneFrame base={base} state={state} setState={setState} onError={onError} /> : <div className="mx-auto h-[640px] w-[320px] animate-pulse rounded-[36px] border border-line bg-bg-1" />}</div>
        <section className="flex min-h-[520px] flex-col overflow-hidden rounded-xl border border-line bg-bg-1/50 lg:min-h-0">
          <Tabs tab={tab} setTab={setTab} tabs={[["inspect", "Inspector"], ["appium", "Appium tests"]]} />
          {tab === "inspect" && <div className="min-h-0 flex-1 overflow-auto p-4">{base && state && <Inspector path={base} platform={state.platform} refreshKey={state} />}</div>}
          {tab === "appium" && (
            <AppiumPanel code={code} setCode={setCode} starter={PLAYGROUND_STARTER} signedIn={status === "signed-in"} next="/lab/mobile/playground">
              <p className="text-[12.5px] text-fg-mid">Tests run in the sandbox on their own fresh copy of the phone, not the one on the left. Use the phone and the inspector to find locators, then automate.</p>
              <AppiumReference />
            </AppiumPanel>
          )}
        </section>
      </div>
    </div>
  );
}

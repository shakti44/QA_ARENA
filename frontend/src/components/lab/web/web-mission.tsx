"use client";
import { NewBadges } from "@/components/progress/badges";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Globe, Loader2, Lock, Send, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/markdown";
import { cn } from "@/lib/utils";
import { useAccount } from "@/lib/account";
import { ApiError } from "@/lib/api";
import { DIFFICULTY_TONE } from "@/lib/challenges";
import { labApi } from "@/lib/lab";
import type { DesignResult, HuntResult, MissionDetail, Report, Row } from "@/lib/weblab";
import { BrowserFrame } from "./browser-frame";
import { ReportForm, ReportList } from "./bug-reports";
import { DesignTable, newRow } from "./design-table";
import { XpGain } from "@/components/motion";

type Tab = "brief" | "work" | "list";

function readSaved(key: string): { reports: Report[]; rows: Row[] } {
  if (typeof window === "undefined") return { reports: [], rows: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    return { reports: Array.isArray(saved.reports) ? saved.reports : [], rows: Array.isArray(saved.rows) && saved.rows.length ? saved.rows : [newRow(), newRow(), newRow()] };
  } catch {
    return { reports: [], rows: [newRow(), newRow(), newRow()] };
  }
}

export function WebMission({ slug }: { slug: string }) {
  const { status } = useAccount();
  const signedIn = status === "signed-in";
  const [m, setM] = useState<MissionDetail | null>(null);
  const [missing, setMissing] = useState(false);
  const [base, setBase] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("brief");
  const key = `qa-arena:lab:web:${slug}`;
  // safe to read in the initializer: nothing below renders until the mission has loaded on the client
  const [reports, setReports] = useState<Report[]>(() => readSaved(key).reports);
  const [rows, setRows] = useState<Row[]>(() => readSaved(key).rows);
  const [hunt, setHunt] = useState<HuntResult | null>(null);
  const [design, setDesign] = useState<DesignResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    labApi<MissionDetail>(`/lab/web/missions/${slug}`).then((d) => { setM(d); document.title = `${d.title} · QA Arena`; }).catch(() => setMissing(true));
  }, [slug]);
  useEffect(() => { localStorage.setItem(key, JSON.stringify({ reports, rows })); }, [reports, rows, key]);
  useEffect(() => {
    if (status === "loading") return;
    labApi<{ base: string }>("/lab/web/session", { method: "POST" }).then((s) => setBase(s.base)).catch(() => setError("Couldn't start the practice apps. Is the API running?"));
  }, [status]);

  if (missing) return <div className="p-10 text-center text-fg-mid">This mission doesn&apos;t exist. <Link className="text-accent-hi" href="/lab/web">All missions</Link></div>;
  if (!m) return <div className="h-[calc(100dvh-3.5rem)] animate-pulse bg-bg-1" />;
  const isHunt = m.kind === "bug_hunt";
  const result = isHunt ? hunt : design;

  async function submit() {
    if (!m || submitting) return;
    setSubmitting(true); setError(null);
    try {
      if (isHunt) {
        const r = await labApi<HuntResult>(`/lab/web/missions/${slug}/submit`, { method: "POST", body: { reports: reports.map((r) => ({ title: r.title, area: r.area, category: r.category, steps: r.steps, expected: r.expected, actual: r.actual, severity: r.severity, priority: r.priority })) } });
        setHunt(r); setTab("list");
      } else {
        const r = await labApi<DesignResult>(`/lab/web/missions/${slug}/submit`, { method: "POST", body: { rows: rows.map(({ value, expected }) => ({ value, expected })) } });
        setDesign(r);
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't submit. Is the API running?");
    } finally { setSubmitting(false); }
  }

  async function resetApp() {
    if (!base) return;
    const token = base.split("/").pop();
    await labApi(`/lab/web/apps/${token}/${m!.app}/reset`, { method: "POST" }).catch(() => {});
    setFlash("The app's data was reset. Bugs you reproduced before need reproducing again.");
    setTimeout(() => setFlash(null), 5000);
  }

  const tabs: [Tab, string][] = isHunt ? [["brief", "Brief"], ["work", "Report a bug"], ["list", `My reports (${reports.length})`]] : [["brief", "Brief"], ["work", "Test values"]];
  const canSubmit = isHunt ? reports.length > 0 : rows.length > 0;

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col bg-bg-0 lg:h-[calc(100dvh-3.5rem)] lg:min-h-0">
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        <Link href="/lab/web" className="rounded-md p-1.5 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="All missions"><ArrowLeft className="size-4" /></Link>
        <Globe className="size-4 text-accent" />
        <h1 className="text-[14px] font-semibold text-fg-hi">{m.title}</h1>
        <Badge tone={DIFFICULTY_TONE[m.difficulty] ?? "neutral"}>{m.difficulty}</Badge>
        <Badge>{m.technique}</Badge>
        <span className="font-mono text-[11.5px] text-fg-lo">{m.xp} XP</span>
        <div className="ml-auto flex items-center gap-2">
          {result && <span className={cn("font-mono text-[13px] font-semibold", result.score === 100 ? "text-emerald-300" : "text-fg-hi")} data-testid="mission-score">Score {result.score}%</span>}
          {signedIn
            ? <Button size="sm" onClick={submit} disabled={submitting || !canSubmit}>{submitting ? <Loader2 className="animate-spin" /> : <Send />} Submit for scoring</Button>
            : <Button size="sm" variant="secondary" asChild><Link href={`/login?next=/lab/web/${slug}`}><Lock /> Sign in to submit</Link></Button>}
        </div>
      </header>
      {(flash || error) && <div className={cn("border-b border-line px-4 py-1.5 text-[12.5px]", error ? "bg-rose-500/10 text-rose-200" : "bg-accent/10 text-accent-hi")}>{error ?? flash}</div>}

      <div className="grid flex-1 gap-3 p-3 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_430px]">
        <div className="lg:min-h-0">{base ? <BrowserFrame base={base} app={m.app} onReset={resetApp} /> : <div className="h-full min-h-[520px] animate-pulse rounded-xl border border-line bg-bg-1" />}</div>
        <aside className="flex min-h-[480px] flex-col overflow-hidden rounded-xl border border-line bg-bg-1/50 lg:min-h-0">
          <div role="tablist" className="flex gap-1 border-b border-line p-1.5">
            {tabs.map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={cn("flex-1 rounded-md px-2 py-1.5 text-[12.5px]", tab === id ? "bg-bg-2 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>{label}</button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-4">
            {result && (tab !== "brief") && <ResultBanner result={result} isHunt={isHunt} />}
            {tab === "brief" && (
              <div className="space-y-4 text-[13.5px]">
                <div className="text-fg-mid"><Markdown>{m.brief}</Markdown></div>
                <div>
                  <p className="mb-1.5 text-[12px] uppercase tracking-wider text-fg-lo">Requirements</p>
                  <ol className="list-decimal space-y-1.5 pl-5 text-fg-hi">{m.requirements.map((r) => <li key={r}>{r}</li>)}</ol>
                </div>
                {isHunt ? (
                  <div className="rounded-lg border border-line bg-bg-1 p-3 text-[12.5px] text-fg-mid">
                    <p className="font-medium text-fg-hi">{m.bug_count} bugs are planted in this app.</p>
                    <p className="mt-1">A report counts when it names the right <b>page</b> and <b>kind of problem</b> for a bug you reproduced in this session. Clear steps, separate expected and actual results, and a sensible severity raise your score. Reports that match nothing cost points after the first two.</p>
                  </div>
                ) : (
                  <div className="rounded-lg border border-line bg-bg-1 p-3 text-[12.5px] text-fg-mid">
                    <p>Each value is checked against the <b>requirement</b>, not against what the app does (the app may have bugs). You score for covering the important classes and boundaries, and for getting each expectation right.</p>
                  </div>
                )}
                <Button size="sm" variant="secondary" onClick={() => setTab("work")}>{isHunt ? "Report a bug" : "Write test values"}</Button>
              </div>
            )}
            {tab === "work" && isHunt && <ReportForm mission={m} onSave={(r) => { setReports([...reports, r]); setFlash("Report added. Submit when you're ready, or keep hunting."); setTimeout(() => setFlash(null), 3500); }} />}
            {tab === "work" && !isHunt && <DesignTable mission={m} rows={rows} setRows={(r) => { setRows(r); setDesign(null); }} result={design} />}
            {tab === "list" && isHunt && <ReportList mission={m} reports={reports} setReports={(r) => { setReports(r); setHunt(null); }} result={hunt} />}
          </div>
        </aside>
      </div>
    </div>
  );
}

export function ResultBanner({ result, isHunt }: { result: HuntResult | DesignResult; isHunt: boolean }) {
  return (
    <div className="mb-4 rounded-lg border border-accent/30 bg-accent/10 p-3 text-[13px]">
      <div className="flex items-center gap-2 font-medium text-accent-hi">
        {result.score === 100 ? <CheckCircle2 className="size-4" /> : <Sparkles className="size-4" />}
        Score {result.score}% {result.xp_awarded > 0 && <XpGain amount={result.xp_awarded} className="ml-1" />}
        <span className="ml-auto text-[12px] font-normal text-fg-mid">Best {result.best_score}%</span>
      </div>
      {isHunt ? (() => { const r = result as HuntResult; return (
        <p className="mt-1 text-fg-mid">Found {r.found} of {r.total} planted bugs.{r.penalty ? ` ${r.false_reports} reports matched nothing (−${r.penalty}).` : ""}</p>
      ); })() : (() => { const r = result as DesignResult; return (
        <div className="mt-1 space-y-1 text-fg-mid">
          <p>{r.correct} of {r.total_rows} expectations right.</p>
          {r.missed.length > 0 && <p>Not covered yet: {r.missed.join("; ")}.</p>}
        </div>
      ); })()}
      <div className="mt-2"><NewBadges badges={result.new_achievements} /></div>
    </div>
  );
}

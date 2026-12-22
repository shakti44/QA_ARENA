"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bug, Loader2, Lock, Send } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { labApi } from "@/lib/lab";
import { cn } from "@/lib/utils";
import type { HuntResult, MissionDetail, Report } from "@/lib/weblab";
import { ReportForm, ReportList } from "./web/bug-reports";
import { ResultBanner } from "./web/web-mission";

const SLUG = "hunt-shoplite-v2-api";
const SAVE_KEY = "qa-arena:lab:api:hunt";
type Detail = MissionDetail & { base_url: string; best_score: number | null };
type View = "brief" | "report" | "list";

function saved(): Report[] {
  try { const r = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "[]"); return Array.isArray(r) ? r : []; } catch { return []; }
}

/** The API bug hunt, inside the API lab's side panel: brief and contract, bug reports, and scoring. */
export function ApiHunt({ signedIn, onTarget }: { signedIn: boolean; onTarget: (url: string) => void }) {
  const [m, setM] = useState<Detail | null>(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<View>("brief");
  const [reports, setReports] = useState<Report[]>(saved); // the tab only mounts in the browser
  const [result, setResult] = useState<HuntResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { labApi<Detail>(`/lab/api/missions/${SLUG}`).then(setM).catch(() => setFailed(true)); }, []);
  useEffect(() => { localStorage.setItem(SAVE_KEY, JSON.stringify(reports)); }, [reports]);

  if (failed) return <p className="p-2 text-[13px] text-fg-mid">The bug hunt couldn&apos;t load. Is the API running?</p>;
  if (!m) return <div className="h-40 animate-pulse rounded-lg bg-bg-2" aria-label="Loading the bug hunt" />;

  async function submit() {
    setBusy(true); setError(null);
    try {
      const r = await labApi<HuntResult>(`/lab/api/missions/${SLUG}/submit`, {
        method: "POST",
        body: { reports: reports.map(({ title, area, category, steps, expected, actual, severity, priority }) => ({ title, area, category, steps, expected, actual, severity, priority })) },
      });
      setResult(r); setView("list");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't submit. Is the API running?");
    } finally { setBusy(false); }
  }

  const views: [View, string][] = [["brief", "Brief"], ["report", "Report a bug"], ["list", `Reports (${reports.length})`]];
  return (
    <div className="space-y-3 p-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <Bug className="size-4 text-accent" />
        <h2 className="text-[14px] font-semibold text-fg-hi">{m.title}</h2>
        <Badge>{m.difficulty}</Badge>
        <span className="font-mono text-[11.5px] text-fg-lo">{m.xp} XP</span>
        {m.best_score !== null && <span className="ml-auto font-mono text-[11.5px] text-fg-lo">Best {m.best_score}%</span>}
      </div>
      <div className="flex gap-1 rounded-lg bg-bg-0 p-1" aria-label="Bug hunt sections">
        {views.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}
            className={cn("flex-1 rounded-md px-1.5 py-1 text-[12px]", view === id ? "bg-bg-2 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>{label}</button>
        ))}
      </div>
      {error && <p role="alert" className="rounded-md bg-rose-500/10 px-3 py-2 text-[12.5px] text-rose-200">{error}</p>}
      {result && view !== "brief" && <ResultBanner result={result} isHunt />}

      {view === "brief" && (
        <div className="space-y-3 text-[13px]">
          <div className="text-fg-mid"><Markdown>{m.brief}</Markdown></div>
          <Button size="sm" variant="secondary" onClick={() => onTarget("{{v2Url}}/products")}>Point the request at v2</Button>
          <div>
            <p className="mb-1.5 text-[11.5px] uppercase tracking-wider text-fg-lo">The contract</p>
            <ol className="list-decimal space-y-1.5 pl-5 text-fg-hi">{m.requirements.map((r) => <li key={r}>{r}</li>)}</ol>
          </div>
          <p className="rounded-lg border border-line bg-bg-1 p-3 text-[12.5px] text-fg-mid">
            <span className="font-medium text-fg-hi">{m.bug_count} bugs are planted in v2. </span>
            A report counts when it names the right <b>area</b> and <b>kind of problem</b> for a bug your requests reproduced.
            Clear steps, expected and actual results, and a sensible severity raise your score.
          </p>
        </div>
      )}
      {view === "report" && (
        <ReportForm mission={m} onSave={(r) => { setReports([...reports, r]); setResult(null); setView("list"); }} />
      )}
      {view === "list" && <ReportList mission={m} reports={reports} setReports={(r) => { setReports(r); setResult(null); }} result={result} />}

      <div className="border-t border-line pt-3">
        {signedIn
          ? <Button size="sm" className="w-full" onClick={submit} disabled={busy || reports.length === 0}>{busy ? <Loader2 className="animate-spin" /> : <Send />} Submit for scoring</Button>
          : <Button size="sm" variant="secondary" className="w-full" asChild><Link href="/login?next=/lab/api"><Lock /> Sign in to submit</Link></Button>}
      </div>
    </div>
  );
}

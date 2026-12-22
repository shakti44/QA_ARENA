"use client";
import { useState } from "react";
import { Bug, CheckCircle2, Pencil, Plus, Trash2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { uid } from "@/lib/lab";
import type { HuntResult, MissionDetail, Report } from "@/lib/weblab";

const input = "w-full rounded-md border border-line bg-bg-0 px-2.5 py-1.5 text-[13px] text-fg-hi placeholder:text-fg-lo/60 focus:border-accent/60 focus:outline-none";
const SEV_TONE: Record<string, string> = { Critical: "text-rose-300", High: "text-amber-300", Medium: "text-sky-300", Low: "text-fg-mid" };

const blank = (m: MissionDetail): Report => ({
  id: uid(), title: "", area: m.areas?.[0] ?? "", category: m.categories?.[0] ?? "Functional", steps: "",
  expected: "", actual: "", severity: "Medium", priority: "P3",
});

export function ReportForm({ mission, initial, onSave, onCancel }: {
  mission: MissionDetail; initial?: Report; onSave: (r: Report) => void; onCancel?: () => void;
}) {
  const [r, setR] = useState<Report>(initial ?? blank(mission));
  const set = (p: Partial<Report>) => setR((x) => ({ ...x, ...p }));
  const ready = r.title.trim().length >= 3 && r.steps.trim() && r.expected.trim() && r.actual.trim();
  const sel = (label: string, value: string, options: string[], onChange: (v: string) => void) => (
    <label className="block space-y-1">
      <span className="text-[12px] text-fg-mid">{label}</span>
      <select className={input} value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>
    </label>
  );
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (ready) { onSave(r); if (!initial) setR(blank(mission)); } }}>
      <label className="block space-y-1">
        <span className="text-[12px] text-fg-mid">Title</span>
        <input className={input} value={r.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Age 17 is accepted on the sign-up form" maxLength={200} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        {sel("Page", r.area, mission.areas ?? [], (area) => set({ area }))}
        {sel("Kind of problem", r.category, mission.categories ?? [], (category) => set({ category }))}
      </div>
      <label className="block space-y-1">
        <span className="text-[12px] text-fg-mid">Steps to reproduce</span>
        <textarea className={cn(input, "min-h-24 font-mono text-[12.5px]")} value={r.steps} onChange={(e) => set({ steps: e.target.value })} maxLength={4000}
          placeholder={"1. Open the …\n2. Enter …\n3. Click …"} />
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block space-y-1"><span className="text-[12px] text-fg-mid">Expected result</span>
          <textarea className={cn(input, "min-h-16")} value={r.expected} onChange={(e) => set({ expected: e.target.value })} maxLength={2000} /></label>
        <label className="block space-y-1"><span className="text-[12px] text-fg-mid">Actual result</span>
          <textarea className={cn(input, "min-h-16")} value={r.actual} onChange={(e) => set({ actual: e.target.value })} maxLength={2000} /></label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {sel("Severity (impact)", r.severity, mission.severities ?? [], (v) => set({ severity: v as Report["severity"] }))}
        {sel("Priority (urgency)", r.priority, mission.priorities ?? [], (v) => set({ priority: v as Report["priority"] }))}
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!ready}>{initial ? "Save changes" : <><Plus /> Add to my reports</>}</Button>
        {onCancel && <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}

export function ReportList({ mission, reports, setReports, result }: {
  mission: MissionDetail; reports: Report[]; setReports: (r: Report[]) => void; result: HuntResult | null;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  if (!reports.length) return <p className="text-[13px] text-fg-lo">No reports yet. Reproduce a bug in the app, then describe it in <b>Report a bug</b>.</p>;
  return (
    <ul className="space-y-2">
      {reports.map((r, i) => {
        const res = result?.reports[i];
        return (
          <li key={r.id} className="rounded-lg border border-line bg-bg-1 p-3">
            {editing === r.id ? (
              <ReportForm mission={mission} initial={r} onCancel={() => setEditing(null)}
                onSave={(n) => { setReports(reports.map((x) => (x.id === r.id ? n : x))); setEditing(null); }} />
            ) : <>
              <div className="flex items-start gap-2">
                {res ? (res.matched ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" /> : <XCircle className="mt-0.5 size-4 shrink-0 text-amber-400" />)
                  : <Bug className="mt-0.5 size-4 shrink-0 text-fg-lo" />}
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium text-fg-hi">{r.title}</p>
                  <p className="mt-0.5 text-[12px] text-fg-lo">{r.area} · {r.category} · <span className={SEV_TONE[r.severity]}>{r.severity}</span> · {r.priority}</p>
                </div>
                <button className="rounded-md p-1 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="Edit report" onClick={() => setEditing(r.id)}><Pencil className="size-3.5" /></button>
                <button className="rounded-md p-1 text-fg-lo hover:bg-bg-2 hover:text-rose-300" aria-label="Delete report" onClick={() => setReports(reports.filter((x) => x.id !== r.id))}><Trash2 className="size-3.5" /></button>
              </div>
              {res && (
                <div className="mt-2 space-y-1 border-t border-line pt-2 text-[12.5px]">
                  {res.matched ? <p className="text-emerald-300">Found: {res.bug} <span className="text-fg-lo">· report quality {res.quality}/100</span></p>
                    : null}
                  {res.notes.map((n) => <p key={n} className={res.matched ? "text-fg-mid" : "text-amber-200"}>{n}</p>)}
                </div>
              )}
            </>}
          </li>
        );
      })}
    </ul>
  );
}

"use client";
import { BLANK, SAMPLE, SEVERITY_HELP, review, toJira, toMarkdown, toText, type Bug, type Severity } from "@/lib/tools/bugreport";
import { cn } from "@/lib/utils";
import { CodeTabs, Field, Findings, Panel, SmallButton, TextArea, fieldCls, useDraft, useMounted } from "./ui";

export function BugReportTool() {
  const [b, setB] = useDraft<Bug>("bug-report", SAMPLE);
  const mounted = useMounted();
  const set = (p: Partial<Bug>) => setB({ ...b, ...p });
  const r = review(b);
  const text = (k: keyof Bug, label: string, hint?: string, rows = 3, placeholder?: string, mono = false) => (
    <Field label={label} hint={hint}><TextArea mono={mono} rows={rows} className="min-h-0" placeholder={placeholder} value={b[k]} onChange={(e) => set({ [k]: e.target.value })} /></Field>
  );
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Panel title="Bug report" actions={
          <div className="flex gap-1.5">
            <SmallButton onClick={() => setB(SAMPLE)}>Load example</SmallButton>
            <SmallButton onClick={() => { if (confirm("Clear the report?")) setB(BLANK); }}>Clear</SmallButton>
          </div>}>
          <Field label="Title" hint="what goes wrong, where, under which condition">
            <input className={fieldCls} value={b.title} onChange={(e) => set({ title: e.target.value })} placeholder="Checkout total ignores a valid discount code on Safari" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            {text("environment", "Environment", "device, OS, browser, URL", 3)}
            <div className="space-y-3">
              <Field label="Build / version"><input className={fieldCls} value={b.build} onChange={(e) => set({ build: e.target.value })} placeholder="4.12.0 (build 2291)" /></Field>
              <Field label="Reproducibility"><input className={fieldCls} value={b.reproducibility} onChange={(e) => set({ reproducibility: e.target.value })} placeholder="Always (3/3)" /></Field>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Severity" hint="impact on the user">
              <select className={fieldCls} value={b.severity} onChange={(e) => set({ severity: e.target.value as Severity })}>{Object.keys(SEVERITY_HELP).map((s) => <option key={s}>{s}</option>)}</select>
            </Field>
            <Field label="Priority" hint="how soon to fix">
              <select className={fieldCls} value={b.priority} onChange={(e) => set({ priority: e.target.value as Bug["priority"] })}>{(["P1", "P2", "P3", "P4"] as const).map((p) => <option key={p}>{p}</option>)}</select>
            </Field>
          </div>
          <p className="text-[12px] text-fg-lo">{b.severity}: {SEVERITY_HELP[b.severity]}.</p>
          {text("preconditions", "Preconditions", "account, data, settings", 2)}
          {text("steps", "Steps to reproduce", "one action per line", 4, "1. Open …\n2. Click …")}
          <div className="grid gap-3 sm:grid-cols-2">
            {text("expected", "Expected result", undefined, 3)}
            {text("actual", "Actual result", "what you saw, exactly", 3)}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {text("evidence", "Evidence", "screenshots, recordings", 2)}
            {text("logs", "Logs / requests", "console, network, stack trace", 2, undefined, true)}
          </div>
        </Panel>
        <Panel title="Review" actions={mounted && <span className={cn("font-mono text-[12px]", r.score === r.total ? "text-accent-hi" : "text-warn")}>{r.score}/{r.total}</span>}>
          {mounted && <Findings items={r.checks} />}
          <p className="border-t border-line pt-3 text-[11.5px] leading-5 text-fg-lo">Saved in this browser only. Nothing you type is sent anywhere.</p>
        </Panel>
      </div>
      <CodeTabs title="Copy into your bug tracker" tabs={[
        { label: "Markdown", lang: "markdown", code: toMarkdown(b), file: "bug-report.md", needs: "nothing: GitHub, GitLab, Azure DevOps, Linear and Jira Cloud's editor accept it" },
        { label: "Jira wiki", lang: "text", code: toJira(b), file: "bug-report.jira.txt", needs: "Jira Server / Data Center, or Jira Cloud's text mode" },
        { label: "Plain text", lang: "text", code: toText(b), file: "bug-report.txt", needs: "nothing: email or chat" },
      ]} />
    </div>
  );
}

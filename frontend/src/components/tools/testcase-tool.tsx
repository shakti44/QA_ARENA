"use client";
import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from "lucide-react";
import { SAMPLE, TYPES, blankCase, review, toCsv, toGherkin, toMarkdown, type TestCase } from "@/lib/tools/testcase";
import { cn } from "@/lib/utils";
import { CodeTabs, Field, Findings, Panel, SmallButton, TextArea, fieldCls, useDraft, useMounted } from "./ui";

const EMPTY_STATE: { cases: TestCase[]; active: number } = { cases: SAMPLE, active: 0 };

export function TestCaseTool() {
  const [state, setState] = useDraft("test-cases", EMPTY_STATE);
  const mounted = useMounted();
  const cases = state.cases.length ? state.cases : [blankCase(1)];
  const active = Math.min(state.active, cases.length - 1);
  const tc = cases[active];
  const put = (next: TestCase[], a = active) => setState({ cases: next, active: a });
  const patch = (p: Partial<TestCase>) => put(cases.map((c, i) => (i === active ? { ...c, ...p } : c)));
  const setStep = (i: number, p: Partial<TestCase["steps"][number]>) => patch({ steps: tc.steps.map((s, j) => (j === i ? { ...s, ...p } : s)) });
  const moveStep = (i: number, d: number) => { const s = [...tc.steps]; [s[i], s[i + d]] = [s[i + d], s[i]]; patch({ steps: s }); };
  const nextId = () => { const n = Math.max(0, ...cases.map((c) => Number(c.id.match(/\d+/)?.[0] ?? 0))) + 1; return n; };
  const checks = review(tc, cases);
  const issues = mounted ? cases.map((c) => review(c, cases).filter((x) => x.level === "bad").length) : cases.map(() => 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <Panel title={`Test cases (${cases.length})`} actions={
          <SmallButton tone="accent" onClick={() => put([...cases, blankCase(nextId())], cases.length)}><Plus className="size-3.5" /> New</SmallButton>}>
          <ul className="space-y-1" aria-label="Test cases">
            {cases.map((c, i) => (
              <li key={i}>
                <button type="button" onClick={() => setState({ cases, active: i })} aria-current={i === active}
                  className={cn("block w-full min-w-0 rounded-md px-2.5 py-1.5 text-left text-[12.5px] transition-colors", i === active ? "bg-bg-2 text-fg-hi" : "text-fg-mid hover:bg-bg-2/60")}>
                  <span className="font-mono text-[11px] text-accent-hi">{c.id}</span>
                  {issues[i] > 0 && <span className="ml-1.5 text-[11px] text-danger">{issues[i]} to fix</span>}
                  <span className="block truncate">{c.title || "Untitled"}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-1.5 border-t border-line pt-3">
            <SmallButton onClick={() => put([...cases.slice(0, active + 1), { ...structuredClone(tc), id: `TC-${String(nextId()).padStart(3, "0")}`, title: tc.title ? `${tc.title} (copy)` : "" }, ...cases.slice(active + 1)], active + 1)}><Copy className="size-3.5" /> Duplicate</SmallButton>
            <SmallButton tone="danger" onClick={() => put(cases.filter((_, i) => i !== active), Math.max(0, active - 1))}><Trash2 className="size-3.5" /> Delete</SmallButton>
            <SmallButton onClick={() => { if (confirm("Clear every test case and start empty?")) put([blankCase(1)], 0); }}>Start empty</SmallButton>
          </div>
          <p className="text-[11.5px] leading-5 text-fg-lo">Saved in this browser only.</p>
        </Panel>

        <div className="min-w-0 space-y-5">
          <Panel title="Test case">
            <div className="grid gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
              <Field label="ID"><input className={cn(fieldCls, "font-mono")} value={tc.id} onChange={(e) => patch({ id: e.target.value })} /></Field>
              <Field label="Title" hint="what is checked, under which condition"><input className={fieldCls} value={tc.title} onChange={(e) => patch({ title: e.target.value })} placeholder="Verify sign-in is refused with a wrong password" /></Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Feature"><input className={fieldCls} value={tc.feature} onChange={(e) => patch({ feature: e.target.value })} placeholder="Sign in" /></Field>
              <Field label="Priority">
                <select className={fieldCls} value={tc.priority} onChange={(e) => patch({ priority: e.target.value as TestCase["priority"] })}>
                  {(["P1", "P2", "P3", "P4"] as const).map((p) => <option key={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="Type">
                <select className={fieldCls} value={tc.type} onChange={(e) => patch({ type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Preconditions" hint="one per line"><TextArea mono={false} rows={3} value={tc.preconditions} onChange={(e) => patch({ preconditions: e.target.value })} /></Field>
              <Field label="Test data" hint="exact values"><TextArea mono={false} rows={3} value={tc.data} onChange={(e) => patch({ data: e.target.value })} /></Field>
            </div>
            <div className="space-y-2">
              <p className="text-[12px] font-medium text-fg-mid">Steps</p>
              {tc.steps.map((s, i) => (
                <div key={i} className="grid items-start gap-2 sm:grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_auto]">
                  <span className="pt-2 font-mono text-[12px] text-fg-lo">{i + 1}.</span>
                  <TextArea mono={false} aria-label={`Step ${i + 1} action`} rows={2} className="min-h-0" placeholder="Action" value={s.action} onChange={(e) => setStep(i, { action: e.target.value })} />
                  <TextArea mono={false} aria-label={`Step ${i + 1} expected result`} rows={2} className="min-h-0" placeholder="Expected result" value={s.expected} onChange={(e) => setStep(i, { expected: e.target.value })} />
                  <div className="flex gap-1 pt-1">
                    <button type="button" aria-label="Move step up" disabled={i === 0} onClick={() => moveStep(i, -1)} className="rounded p-1 text-fg-lo hover:text-fg-hi disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
                    <button type="button" aria-label="Move step down" disabled={i === tc.steps.length - 1} onClick={() => moveStep(i, 1)} className="rounded p-1 text-fg-lo hover:text-fg-hi disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
                    <button type="button" aria-label="Remove step" disabled={tc.steps.length === 1} onClick={() => patch({ steps: tc.steps.filter((_, j) => j !== i) })} className="rounded p-1 text-fg-lo hover:text-danger disabled:opacity-30"><Trash2 className="size-3.5" /></button>
                  </div>
                </div>
              ))}
              <SmallButton onClick={() => patch({ steps: [...tc.steps, { action: "", expected: "" }] })}><Plus className="size-3.5" /> Add step</SmallButton>
            </div>
          </Panel>
          <Panel title="Review">{mounted && <Findings items={checks} />}</Panel>
        </div>
      </div>
      <CodeTabs title="Export all test cases" tabs={[
        { label: "CSV", lang: "csv", code: toCsv(cases), file: "test-cases.csv", needs: "nothing: opens in Excel or Google Sheets, and imports into most test-management tools" },
        { label: "Markdown", lang: "markdown", code: toMarkdown(cases), file: "test-cases.md" },
        { label: "Gherkin", lang: "gherkin", code: toGherkin(cases), file: `${(cases[0]?.feature || "feature").toLowerCase().replace(/[^a-z0-9]+/g, "_")}.feature`, needs: "a BDD runner (behave, pytest-bdd, Cucumber) to automate it" },
      ]} />
    </div>
  );
}

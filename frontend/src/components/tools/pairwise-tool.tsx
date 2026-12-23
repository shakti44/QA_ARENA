"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { generate, parseFactors, pytestCode, toCsv } from "@/lib/tools/pairwise";
import { CodeTabs, DownloadButton, ErrorNote, Panel, TextArea } from "./ui";

const SAMPLE = `Browser: Chrome, Firefox, Safari, Edge
OS: Windows, macOS, Linux
Payment: Card, PayPal, Gift card
User: Guest, Registered
Language: English, Spanish`;

export function PairwiseTool() {
  const [text, setText] = useState(SAMPLE);
  const deferred = useDeferredValue(text); // typing stays smooth while a big set is worked out
  const parsed = useMemo(() => parseFactors(deferred), [deferred]);
  const r = useMemo(() => (parsed.error ? null : generate(parsed.factors)), [parsed]);
  return (
    <div className="space-y-5">
      <Panel title="Factors and their values" actions={<span className="text-[12px] text-fg-lo">One factor per line: <code className="font-mono">Name: value, value</code></span>}>
        <TextArea aria-label="Factors" value={text} onChange={(e) => setText(e.target.value)} rows={6} />
      </Panel>
      {parsed.error && <ErrorNote>{parsed.error}</ErrorNote>}
      {r && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="All combinations" value={r.exhaustive.toLocaleString()} />
            <Stat label="Pairwise runs" value={String(r.rows.length)} accent />
            <Stat label="Pairs covered" value={`${r.pairs} of ${r.pairs}`} />
          </div>
          <Panel title={`${r.rows.length} runs`} actions={<DownloadButton text={toCsv(r)} file="pairwise.csv" mime="text/csv" label="CSV" />}>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead><tr className="text-left text-[11.5px] uppercase tracking-wider text-fg-lo"><th className="py-1.5 pr-3 font-medium">#</th>{r.factors.map((f) => <th key={f.name} className="py-1.5 pr-3 font-medium">{f.name}</th>)}</tr></thead>
                <tbody>
                  {r.rows.map((row, i) => (
                    <tr key={i} className="border-t border-line"><td className="py-1.5 pr-3 font-mono text-fg-lo">{i + 1}</td>{row.map((v, j) => <td key={j} className="py-1.5 pr-3 text-fg-hi">{v}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[12.5px] leading-5 text-fg-lo">Every value of every factor appears next to every value of every other factor at least once. Most bugs caused by settings show up with just two of them combined. Some combinations can&apos;t happen (Safari on Linux, say): replace that cell with any other value of the same factor, then check the pair it was covering still appears in another run.</p>
          </Panel>
          <CodeTabs tabs={[{ label: "pytest", lang: "python", code: pytestCode(r), file: "test_combinations.py", run: "pytest -v", needs: "pytest" }]} />
        </>
      )}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-bg-1 px-4 py-3">
      <p className="text-[12px] text-fg-lo">{label}</p>
      <p className={accent ? "text-2xl font-semibold text-accent-hi" : "text-2xl font-semibold text-fg-hi"}>{value}</p>
    </div>
  );
}

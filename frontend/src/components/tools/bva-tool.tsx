"use client";
import { useState } from "react";
import { analyse, junitCode, pytestCode, type BvaKind } from "@/lib/tools/bva";
import { pascal, snake } from "@/lib/tools/registry";
import { cn } from "@/lib/utils";
import { CodeTabs, ErrorNote, Field, Panel, Segmented, fieldCls } from "./ui";

export function BvaTool() {
  const [field, setField] = useState("age");
  const [kind, setKind] = useState<BvaKind>("integer");
  const [min, setMin] = useState("18");
  const [max, setMax] = useState("60");
  const [step, setStep] = useState("0.01");
  const [twoValue, setTwoValue] = useState(false);
  const input = { field: field || "value", kind, min: Number(min === "" ? NaN : min), max: Number(max === "" ? NaN : max), step: Number(step), twoValue };
  const r = analyse(input);
  const show = (v: number) => (kind === "length" ? `${v} character${v === 1 ? "" : "s"}` : String(v));
  return (
    <div className="space-y-5">
      <Panel title="The field">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Field name"><input className={fieldCls} value={field} onChange={(e) => setField(e.target.value)} placeholder="age" /></Field>
          <Field label="Minimum valid" hint={kind === "length" ? "characters" : undefined}><input className={fieldCls} inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value)} aria-label="Minimum valid" /></Field>
          <Field label="Maximum valid" hint={kind === "length" ? "characters" : undefined}><input className={fieldCls} inputMode="decimal" value={max} onChange={(e) => setMax(e.target.value)} aria-label="Maximum valid" /></Field>
          {kind === "decimal" && <Field label="Smallest step" hint="e.g. 0.01 for cents"><input className={fieldCls} inputMode="decimal" value={step} onChange={(e) => setStep(e.target.value)} /></Field>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Value type" value={kind} onChange={setKind}
            options={[{ value: "integer", label: "Whole number" }, { value: "decimal", label: "Decimal" }, { value: "length", label: "Text length" }]} />
          <Segmented label="Boundary style" value={twoValue ? "two" : "three"} onChange={(v) => setTwoValue(v === "two")}
            options={[{ value: "three", label: "3-value BVA" }, { value: "two", label: "2-value BVA" }]} />
        </div>
      </Panel>
      {r.error ? <ErrorNote>{r.error}</ErrorNote> : (
        <>
          <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
            <Panel title="Equivalence partitions">
              <ul className="space-y-2">
                {r.partitions.map((p) => (
                  <li key={p.name} className="flex items-start justify-between gap-3 rounded-md border border-line bg-bg-2/50 px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-fg-hi">{p.name}</p>
                      <p className="text-[12.5px] text-fg-lo">{p.range}{p.representative !== null && <> · try {show(p.representative)}</>}</p>
                    </div>
                    <Verdict ok={p.expected} />
                  </li>
                ))}
              </ul>
              <p className="text-[12.5px] leading-5 text-fg-lo">One value from each partition is enough to show it behaves as a group. The boundaries are where bugs like <code className="font-mono">&lt;</code> instead of <code className="font-mono">&lt;=</code> hide.</p>
            </Panel>
            <Panel title={`Boundary values (${r.cases.length})`}>
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead><tr className="text-left text-[11.5px] uppercase tracking-wider text-fg-lo"><th className="py-1.5 pr-3 font-medium">Value</th><th className="py-1.5 pr-3 font-medium">Why</th><th className="py-1.5 font-medium">Expected</th></tr></thead>
                  <tbody>
                    {r.cases.map((c) => (
                      <tr key={c.value} className="border-t border-line">
                        <td className="py-1.5 pr-3 font-mono text-fg-hi">{show(c.value)}</td>
                        <td className="py-1.5 pr-3 text-fg-mid">{c.label}</td>
                        <td className="py-1.5"><Verdict ok={c.expected} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>
          <CodeTabs tabs={[
            { label: "pytest", lang: "python", code: pytestCode(input, r), file: `test_${snake(input.field)}_boundaries.py`, run: "pytest -v", needs: "pytest" },
            { label: "JUnit 5", lang: "java", code: junitCode(input, r), file: `${pascal(input.field)}BoundaryTest.java`, needs: "junit-jupiter and junit-jupiter-params" },
          ]} />
        </>
      )}
    </div>
  );
}

function Verdict({ ok }: { ok: boolean }) {
  return <span className={cn("shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px] uppercase", ok ? "bg-accent/15 text-accent-hi" : "bg-danger/15 text-danger")}>{ok ? "accept" : "reject"}</span>;
}

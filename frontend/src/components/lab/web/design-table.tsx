"use client";
import { CheckCircle2, Plus, Trash2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { uid } from "@/lib/lab";
import type { DesignResult, MissionDetail, Row } from "@/lib/weblab";

const input = "h-8 w-full rounded-md border border-line bg-bg-0 px-2 font-mono text-[12.5px] text-fg-hi placeholder:text-fg-lo/60 focus:border-accent/60 focus:outline-none";

export const newRow = (): Row => ({ id: uid(), value: "", expected: "accept" });

export function DesignTable({ mission, rows, setRows, result }: { mission: MissionDetail; rows: Row[]; setRows: (r: Row[]) => void; result: DesignResult | null }) {
  const set = (id: string, p: Partial<Row>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 px-1 text-[11.5px] uppercase tracking-wider text-fg-lo">
        <span>{mission.field_label}</span><span className="w-12 text-right">{mission.exact_values ? "Length" : ""}</span><span className="w-36">Should be</span><span className="w-7" />
      </div>
      {rows.map((r, i) => {
        const res = result?.rows[i];
        return (
          <div key={r.id} className="space-y-1">
            <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2">
              <div className="relative">
                <input className={cn(input, res && (res.correct ? "border-emerald-500/50" : "border-amber-500/60"))} value={r.value} placeholder="(empty)"
                  aria-label={`${mission.field_label} ${i + 1}`} onChange={(e) => set(r.id, { value: e.target.value })} maxLength={200} spellCheck={false} />
              </div>
              <span className="w-12 text-right font-mono text-[11.5px] text-fg-lo">{mission.exact_values ? r.value.length : ""}</span>
              <div className="flex w-36 overflow-hidden rounded-md border border-line text-[12px]" role="radiogroup" aria-label="Expected outcome">
                {(["accept", "reject"] as const).map((x) => (
                  <button key={x} type="button" role="radio" aria-checked={r.expected === x} onClick={() => set(r.id, { expected: x })}
                    className={cn("flex-1 py-1.5 capitalize", r.expected === x ? (x === "accept" ? "bg-emerald-500/20 text-emerald-200" : "bg-rose-500/20 text-rose-200") : "text-fg-lo hover:text-fg-hi")}>{x}</button>
                ))}
              </div>
              <button type="button" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} aria-label="Remove value"
                className="grid size-7 place-items-center rounded-md text-fg-lo hover:bg-bg-2 hover:text-rose-300"><Trash2 className="size-3.5" /></button>
            </div>
            {res && (
              <p className={cn("flex items-center gap-1 pl-1 text-[12px]", res.correct ? "text-emerald-300" : "text-amber-200")}>
                {res.correct ? <CheckCircle2 className="size-3.5" /> : <XCircle className="size-3.5" />}
                {res.correct ? "Right expectation" : `The requirement says this should be ${res.should === "accept" ? "accepted" : "rejected"}`}
              </p>
            )}
          </div>
        );
      })}
      {rows.length < (mission.max_rows ?? 30) && (
        <button type="button" onClick={() => setRows([...rows, newRow()])}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12.5px] text-fg-mid hover:bg-bg-2 hover:text-fg-hi"><Plus className="size-3.5" /> Add a value</button>
      )}
    </div>
  );
}

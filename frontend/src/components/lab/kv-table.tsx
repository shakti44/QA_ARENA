"use client";
import { Plus, Trash2 } from "lucide-react";
import { row, type Row } from "@/lib/lab";

const cell = "h-8 w-full rounded-md border border-line bg-bg-0 px-2 font-mono text-[12.5px] text-fg-hi placeholder:text-fg-lo/60 focus:border-accent/60 focus:outline-none";

export function KvTable({ rows, onChange, keyPlaceholder = "key", valuePlaceholder = "value" }: {
  rows: Row[]; onChange: (rows: Row[]) => void; keyPlaceholder?: string; valuePlaceholder?: string;
}) {
  const set = (id: string, patch: Partial<Row>) => onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-1.5">
      {rows.map((r) => (
        <div key={r.id} className="flex items-center gap-1.5">
          <input type="checkbox" checked={r.on} onChange={(e) => set(r.id, { on: e.target.checked })} aria-label="Include" className="size-3.5 accent-emerald-500" />
          <input className={cell} value={r.key} placeholder={keyPlaceholder} aria-label="Name" onChange={(e) => set(r.id, { key: e.target.value })} />
          <input className={cell} value={r.value} placeholder={valuePlaceholder} aria-label="Value" onChange={(e) => set(r.id, { value: e.target.value })} />
          <button type="button" onClick={() => onChange(rows.filter((x) => x.id !== r.id))} aria-label="Remove row"
            className="grid size-8 shrink-0 place-items-center rounded-md text-fg-lo hover:bg-bg-2 hover:text-rose-300"><Trash2 className="size-3.5" /></button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...rows, row()])}
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12.5px] text-fg-mid hover:bg-bg-2 hover:text-fg-hi"><Plus className="size-3.5" /> Add</button>
    </div>
  );
}

export const inputCls = cell;

"use client";
import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { FIELD_TYPES, generate, toCsv, toJson, toSql, type Field, type FieldType } from "@/lib/tools/testdata";
import { CodeBlock } from "@/components/lesson/code-block";
import { cn } from "@/lib/utils";
import { DownloadButton, Panel, Segmented, fieldCls, useMounted } from "./ui";

const START: Field[] = [
  { name: "id", type: "id" }, { name: "full_name", type: "fullName" }, { name: "email", type: "email" }, { name: "phone", type: "phone" },
  { name: "date_of_birth", type: "birthDate", min: 18, max: 80 }, { name: "city", type: "city" }, { name: "plan", type: "status", options: "free, pro, business" },
  { name: "card_number", type: "cardNumber" }, { name: "nickname", type: "edgeCase" },
];
type Format = "csv" | "json" | "sql";
const RANGE: Partial<Record<FieldType, [number, number]>> = { birthDate: [18, 80], date: [-365, 365], integer: [1, 100], decimal: [0, 500] };

export function TestDataTool() {
  const [fields, setFields] = useState<Field[]>(START);
  const [count, setCount] = useState("25");
  const [seed, setSeed] = useState("qa-arena");
  const [format, setFormat] = useState<Format>("csv");
  const [table, setTable] = useState("test_users");
  const n = Math.max(1, Math.min(1000, Math.floor(Number(count)) || 1));
  const names = fields.map((f) => f.name.trim());
  const dupes = names.filter((x, i) => names.indexOf(x) !== i);
  const problem = names.some((x) => !x) ? "Every column needs a name." : dupes.length ? `Column names must be different: "${dupes[0]}" is used twice.` : !fields.length ? "Add at least one column." : null;
  const mounted = useMounted(); // dates are relative to the browser's today
  const rows = useMemo(() => (problem || !mounted ? [] : generate(fields.map((f) => ({ ...f, name: f.name.trim() })), n, seed)), [fields, n, seed, problem, mounted]);
  const clean = fields.map((f) => ({ ...f, name: f.name.trim() }));
  const out = problem ? "" : format === "csv" ? toCsv(clean, rows) : format === "json" ? toJson(rows) : toSql(clean, rows, table.trim() || "test_users");
  const set = (i: number, patch: Partial<Field>) => setFields(fields.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  return (
    <div className="space-y-5">
      <Panel title="Columns" actions={<button onClick={() => setFields([...fields, { name: `column_${fields.length + 1}`, type: "firstName" }])} className="inline-flex items-center gap-1 rounded-md border border-line bg-bg-2 px-2.5 py-1 text-[12px] text-fg-mid hover:text-fg-hi"><Plus className="size-3.5" /> Add column</button>}>
        <ul className="space-y-2">
          {fields.map((f, i) => {
            const meta = FIELD_TYPES.find((t) => t.type === f.type);
            return (
              <li key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_1.2fr_auto] sm:items-center">
                <input aria-label={`Column ${i + 1} name`} className={cn(fieldCls, "font-mono text-[13px]")} value={f.name} onChange={(e) => set(i, { name: e.target.value })} />
                <select aria-label={`Column ${i + 1} type`} className={fieldCls} value={f.type}
                  onChange={(e) => { const t = e.target.value as FieldType; const r = RANGE[t]; set(i, { type: t, min: r?.[0], max: r?.[1], options: t === "status" ? f.options ?? "active, inactive" : f.options }); }}>
                  {FIELD_TYPES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
                </select>
                <div className="min-w-0">
                  {f.type === "status" ? <input aria-label={`Column ${i + 1} values`} className={fieldCls} value={f.options ?? ""} onChange={(e) => set(i, { options: e.target.value })} placeholder="active, inactive" />
                    : RANGE[f.type] ? (
                      <div className="flex items-center gap-2">
                        <input aria-label={`Column ${i + 1} from`} className={fieldCls} inputMode="numeric" value={f.min ?? ""} onChange={(e) => set(i, { min: e.target.value === "" ? undefined : Number(e.target.value) })} />
                        <span className="text-fg-lo">–</span>
                        <input aria-label={`Column ${i + 1} to`} className={fieldCls} inputMode="numeric" value={f.max ?? ""} onChange={(e) => set(i, { max: e.target.value === "" ? undefined : Number(e.target.value) })} />
                      </div>
                    ) : <span className="text-[12px] text-fg-lo">{meta?.hint ?? ""}</span>}
                </div>
                <button aria-label={`Remove column ${i + 1}`} onClick={() => setFields(fields.filter((_, j) => j !== i))} className="justify-self-end rounded-md p-1.5 text-fg-lo hover:bg-bg-2 hover:text-danger"><Trash2 className="size-4" /></button>
              </li>
            );
          })}
        </ul>
        {fields.some((f) => RANGE[f.type]) && <p className="text-[12px] text-fg-lo">Ranges: date of birth is an age in years; a plain date is days from today (negative is the past).</p>}
      </Panel>
      <div className="flex flex-wrap items-end gap-4">
        <label className="space-y-1.5"><span className="block text-[12px] font-medium text-fg-mid">Rows <span className="font-normal text-fg-lo">(up to 1,000)</span></span><input aria-label="Rows" className={cn(fieldCls, "w-28")} inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} /></label>
        <label className="space-y-1.5"><span className="block text-[12px] font-medium text-fg-mid">Seed <span className="font-normal text-fg-lo">(same seed, same data)</span></span><input aria-label="Seed" className={cn(fieldCls, "w-44 font-mono")} value={seed} onChange={(e) => setSeed(e.target.value)} /></label>
        <Segmented label="Format" value={format} onChange={setFormat} options={[{ value: "csv", label: "CSV" }, { value: "json", label: "JSON" }, { value: "sql", label: "SQL" }]} />
        {format === "sql" && <label className="space-y-1.5"><span className="block text-[12px] font-medium text-fg-mid">Table</span><input aria-label="Table name" className={cn(fieldCls, "w-40 font-mono")} value={table} onChange={(e) => setTable(e.target.value)} /></label>}
      </div>
      {problem ? <p role="alert" className="text-[13px] text-danger">{problem}</p> : (
        <Panel title={`${rows.length} rows`} actions={<DownloadButton text={out} file={`test-data.${format}`} mime={format === "csv" ? "text/csv" : format === "json" ? "application/json" : "application/sql"} label={`Download .${format}`} />}>
          <CodeBlock code={out.length > 60000 ? out.slice(0, 60000) + "\n… (download for the full file)" : out} lang={format} caption={`test-data.${format}`} />
          <p className="text-[12.5px] leading-5 text-fg-lo">Emails use example.com and phones the 555-01xx range set aside for fiction, so nothing reaches a real person. Card numbers are ones payment providers publish for test mode: they pass the Luhn check but never charge anything. Edge-case text mixes accents, emoji, right-to-left script, 256-character strings and injection-shaped values: good inputs for validation and display bugs. Opening the CSV straight in Excel? Values starting with + or = (like these phone numbers) get read as formulas: import the file and mark the columns as text instead.</p>
        </Panel>
      )}
    </div>
  );
}

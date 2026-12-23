"use client";
import { useMemo, useState } from "react";
import { diffJson, inferSchema, parseJson, pytestSchemaCode, sortKeys, unsupportedKeywords, validate, type Parsed } from "@/lib/tools/json";
import { CodeBlock } from "@/components/lesson/code-block";
import { cn } from "@/lib/utils";
import { CodeTabs, ErrorNote, Findings, Panel, Segmented, TextArea, fieldCls } from "./ui";

type Mode = "format" | "diff" | "schema";
const RESPONSE = `{"id": 1042, "status": "shipped", "total": 31.5, "currency": "USD",
 "customer": {"id": 7, "email": "ana.silva@example.com"},
 "items": [{"sku": "A100", "qty": 1, "price": 24.0}, {"sku": "B200", "qty": 1, "price": 7.5}],
 "shippedAt": "2026-03-14T10:22:05Z", "trackingCode": null}`;
const OTHER = `{"id": 1042, "status": "delivered", "total": "31.50", "currency": "USD",
 "customer": {"id": 7, "email": "ana.silva@example.com", "phone": "+1 415-555-0142"},
 "items": [{"sku": "A100", "qty": 1, "price": 24.0}],
 "shippedAt": "2026-03-14T10:22:05Z", "trackingCode": null}`;

export function JsonTool() {
  const [mode, setMode] = useState<Mode>("format");
  return (
    <div className="space-y-5">
      <Segmented label="Mode" value={mode} onChange={setMode}
        options={[{ value: "format", label: "Format & validate" }, { value: "diff", label: "Compare two responses" }, { value: "schema", label: "Check against a schema" }]} />
      {mode === "format" ? <FormatMode /> : mode === "diff" ? <DiffMode /> : <SchemaMode />}
    </div>
  );
}

function ParseError({ p, label }: { p: Parsed; label?: string }) {
  if (p.ok) return null;
  return <ErrorNote>{label ? `${label}: ` : ""}{p.message} (line {p.line}, column {p.column})</ErrorNote>;
}

function FormatMode() {
  const [text, setText] = useState(RESPONSE);
  const [sorted, setSorted] = useState(false);
  const p = useMemo(() => parseJson(text), [text]);
  const pretty = p.ok ? JSON.stringify(sorted ? sortKeys(p.value) : p.value, null, 2) : "";
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="JSON">
        <TextArea aria-label="JSON input" value={text} onChange={(e) => setText(e.target.value)} rows={14} />
        <ParseError p={p} />
        {p.ok && <Findings items={[{ level: "ok", text: `Valid JSON${Array.isArray(p.value) ? `: an array of ${p.value.length}` : p.value && typeof p.value === "object" ? `: an object with ${Object.keys(p.value).length} keys` : ""}.` }]} />}
      </Panel>
      <Panel title="Formatted" actions={p.ok && (
        <div className="flex gap-2">
          <label className="flex items-center gap-1.5 text-[12px] text-fg-mid"><input type="checkbox" checked={sorted} onChange={(e) => setSorted(e.target.checked)} /> Sort keys</label>
          <button className="rounded-md border border-line bg-bg-2 px-2.5 py-1 text-[12px] text-fg-mid hover:text-fg-hi" onClick={() => setText(JSON.stringify(sorted ? sortKeys(p.value) : p.value))}>Minify input</button>
        </div>
      )}>
        {p.ok ? <CodeBlock code={pretty} lang="json" caption="formatted.json" /> : <p className="text-[13px] text-fg-lo">Fix the error to see the formatted JSON.</p>}
      </Panel>
    </div>
  );
}

function DiffMode() {
  const [a, setA] = useState(RESPONSE), [b, setB] = useState(OTHER), [ignore, setIgnore] = useState("");
  const pa = useMemo(() => parseJson(a), [a]), pb = useMemo(() => parseJson(b), [b]);
  const ignored = ignore.split(",").map((s) => s.trim()).filter(Boolean);
  const diffs = pa.ok && pb.ok ? diffJson(pa.value, pb.value, ignored) : null;
  const show = (v: unknown) => (v === undefined ? "" : JSON.stringify(v));
  const KIND = { added: ["only in B", "text-accent-hi"], removed: ["only in A", "text-danger"], changed: ["value differs", "text-warn"], type: ["type differs", "text-danger"] } as const;
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="A (expected)"><TextArea aria-label="JSON A" value={a} onChange={(e) => setA(e.target.value)} rows={10} /><ParseError p={pa} /></Panel>
        <Panel title="B (actual)"><TextArea aria-label="JSON B" value={b} onChange={(e) => setB(e.target.value)} rows={10} /><ParseError p={pb} /></Panel>
      </div>
      <label className="block max-w-md space-y-1.5"><span className="text-[12px] font-medium text-fg-mid">Ignore these keys anywhere <span className="font-normal text-fg-lo">(comma-separated, e.g. id, updatedAt)</span></span>
        <input className={fieldCls} value={ignore} onChange={(e) => setIgnore(e.target.value)} placeholder="updatedAt, requestId" /></label>
      {diffs && (
        <Panel title={diffs.length ? `${diffs.length} difference${diffs.length === 1 ? "" : "s"}` : "No differences"}>
          {diffs.length === 0 ? <Findings items={[{ level: "ok", text: "The two documents are equal (key order doesn't matter)." }]} /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead><tr className="text-left text-[11.5px] uppercase tracking-wider text-fg-lo"><th className="py-1.5 pr-3 font-medium">Path</th><th className="py-1.5 pr-3 font-medium">What</th><th className="py-1.5 pr-3 font-medium">A</th><th className="py-1.5 font-medium">B</th></tr></thead>
                <tbody>{diffs.map((d) => (
                  <tr key={d.path + d.kind} className="border-t border-line align-top">
                    <td className="py-1.5 pr-3 font-mono text-fg-hi">{d.path}</td>
                    <td className={cn("py-1.5 pr-3 whitespace-nowrap", KIND[d.kind][1])}>{KIND[d.kind][0]}</td>
                    <td className="max-w-64 break-all py-1.5 pr-3 font-mono text-fg-mid">{show(d.left)}</td>
                    <td className="max-w-64 break-all py-1.5 font-mono text-fg-mid">{show(d.right)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}

function SchemaMode() {
  const [data, setData] = useState(OTHER);
  const [schemaText, setSchemaText] = useState(() => JSON.stringify(inferSchema(JSON.parse(RESPONSE)), null, 2));
  const pd = useMemo(() => parseJson(data), [data]), ps = useMemo(() => parseJson(schemaText), [schemaText]);
  const schemaOk = ps.ok && (typeof ps.value === "boolean" || (ps.value !== null && typeof ps.value === "object" && !Array.isArray(ps.value)));
  const errors = pd.ok && schemaOk ? validate(pd.value, ps.value) : null;
  const unsupported = schemaOk ? unsupportedKeywords(ps.value) : [];
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Response">
          <TextArea aria-label="Response JSON" value={data} onChange={(e) => setData(e.target.value)} rows={12} />
          <ParseError p={pd} />
        </Panel>
        <Panel title="JSON Schema" actions={pd.ok && (
          <button className="rounded-md border border-line bg-bg-2 px-2.5 py-1 text-[12px] text-fg-mid hover:text-fg-hi" onClick={() => setSchemaText(JSON.stringify(inferSchema(pd.value), null, 2))}>Generate from response</button>
        )}>
          <TextArea aria-label="JSON Schema" value={schemaText} onChange={(e) => setSchemaText(e.target.value)} rows={12} />
          <ParseError p={ps} />
          {ps.ok && !schemaOk && <ErrorNote>A schema must be a JSON object (or true / false).</ErrorNote>}
        </Panel>
      </div>
      {errors && (
        <Panel title={errors.length ? `${errors.length} problem${errors.length === 1 ? "" : "s"}` : "Valid"}>
          <Findings items={errors.length ? errors.map((e) => ({ level: "bad" as const, text: `${e.path} ${e.message}` })) : [{ level: "ok", text: "The response matches the schema." }]} />
          {unsupported.length > 0 && <Findings items={[{ level: "warn", text: `Not checked here: ${unsupported.join(", ")}. The exported test checks them with the full jsonschema library.` }]} />}
          <p className="text-[12.5px] leading-5 text-fg-lo">A generated schema only describes one sample. Tighten it before you rely on it: add enums for status fields, minimum values, formats, and remove keys from required that may be missing.</p>
        </Panel>
      )}
      {pd.ok && schemaOk && <CodeTabs tabs={[{ label: "pytest + jsonschema", lang: "python", code: pytestSchemaCode(ps.value, pd.value), file: "test_response_schema.py", run: "pytest -v", needs: "pytest and jsonschema" }]} />}
    </div>
  );
}

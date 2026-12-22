"use client";
import { Plus, Trash2, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ASSERTION_LABELS, uid, type Assertion, type AssertionKind, type Auth, type LabRequest } from "@/lib/lab";
import { inputCls, KvTable } from "./kv-table";

export type ReqTab = "params" | "headers" | "auth" | "body" | "tests";

export function RequestPanel({ req, set, tab, setTab, vars }: {
  req: LabRequest; set: (patch: Partial<LabRequest>) => void; tab: ReqTab; setTab: (t: ReqTab) => void; vars: Record<string, string>;
}) {
  const count = (n: number) => (n ? <span className="ml-1 rounded bg-bg-3 px-1 font-mono text-[10px] text-fg-mid">{n}</span> : null);
  const tabs: [ReqTab, string, React.ReactNode][] = [
    ["params", "Params", count(req.params.filter((p) => p.on && p.key).length)],
    ["headers", "Headers", count(req.headers.filter((p) => p.on && p.key).length)],
    ["auth", "Auth", req.auth.type !== "none" ? <span className="ml-1 size-1.5 rounded-full bg-accent" /> : null],
    ["body", "Body", req.bodyMode !== "none" ? <span className="ml-1 size-1.5 rounded-full bg-accent" /> : null],
    ["tests", "Assertions", count(req.assertions.filter((a) => a.on).length)],
  ];
  return (
    <div className="flex min-h-0 flex-col">
      <div role="tablist" className="flex gap-1 border-b border-line px-3">
        {tabs.map(([id, label, extra]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={cn("-mb-px inline-flex items-center border-b-2 px-2.5 py-2 text-[13px]", tab === id ? "border-accent text-fg-hi" : "border-transparent text-fg-lo hover:text-fg-hi")}>
            {label}{extra}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3">
        {tab === "params" && <KvTable rows={req.params} onChange={(params) => set({ params })} keyPlaceholder="category" valuePlaceholder="books" />}
        {tab === "headers" && (
          <div className="space-y-2">
            <KvTable rows={req.headers} onChange={(headers) => set({ headers })} keyPlaceholder="X-Request-Id" valuePlaceholder="value" />
            <p className="text-[12px] text-fg-lo">Auth and Body add their own headers when you send, unless you set the same header here.</p>
          </div>
        )}
        {tab === "auth" && <AuthEditor auth={req.auth} onChange={(auth) => set({ auth })} />}
        {tab === "body" && <BodyEditor req={req} set={set} />}
        {tab === "tests" && <Assertions list={req.assertions} onChange={(assertions) => set({ assertions })} />}
        {Object.keys(vars).length > 1 && (tab === "auth" || tab === "headers") && (
          <p className="mt-3 text-[12px] text-fg-lo">Variables: {Object.keys(vars).map((v) => <code key={v} className="mr-1.5 font-mono text-accent-hi">{`{{${v}}}`}</code>)}</p>
        )}
      </div>
    </div>
  );
}

function AuthEditor({ auth, onChange }: { auth: Auth; onChange: (a: Auth) => void }) {
  const field = (label: string, value: string, set: (v: string) => void, placeholder = "", type = "text") => (
    <label className="block space-y-1">
      <span className="text-[12px] text-fg-mid">{label}</span>
      <input className={inputCls} value={value} placeholder={placeholder} type={type} onChange={(e) => set(e.target.value)} />
    </label>
  );
  return (
    <div className="max-w-md space-y-3">
      <label className="block space-y-1">
        <span className="text-[12px] text-fg-mid">Type</span>
        <select className={inputCls} value={auth.type} onChange={(e) => {
          const t = e.target.value as Auth["type"];
          onChange(t === "bearer" ? { type: t, token: "{{token}}" } : t === "basic" ? { type: t, username: "", password: "" } : t === "apikey" ? { type: t, key: "X-API-Key", value: "" } : { type: "none" });
        }}>
          <option value="none">No auth</option>
          <option value="bearer">Bearer token</option>
          <option value="basic">Basic auth</option>
          <option value="apikey">API key (header)</option>
        </select>
      </label>
      {auth.type === "bearer" && field("Token", auth.token, (token) => onChange({ ...auth, token }), "{{token}}")}
      {auth.type === "basic" && <>
        {field("Username", auth.username, (username) => onChange({ ...auth, username }), "admin")}
        {field("Password", auth.password, (password) => onChange({ ...auth, password }), "")}
      </>}
      {auth.type === "apikey" && <>
        {field("Header name", auth.key, (key) => onChange({ ...auth, key }), "X-API-Key")}
        {field("Value", auth.value, (value) => onChange({ ...auth, value }), "")}
      </>}
      {auth.type === "bearer" && <p className="text-[12px] text-fg-lo">After a successful login, use <b>Save token</b> in the response to fill <code className="font-mono text-accent-hi">{"{{token}}"}</code>.</p>}
    </div>
  );
}

function BodyEditor({ req, set }: { req: LabRequest; set: (p: Partial<LabRequest>) => void }) {
  let invalid: string | null = null;
  if (req.bodyMode === "json" && req.body.trim()) {
    try { JSON.parse(req.body.replace(/\{\{\s*\w+\s*\}\}/g, "0")); } catch (e) { invalid = (e as Error).message; }
  }
  return (
    <div className="flex h-full min-h-48 flex-col gap-2">
      <div className="flex items-center gap-3 text-[13px]">
        {(["none", "json"] as const).map((m) => (
          <label key={m} className="inline-flex items-center gap-1.5 text-fg-mid">
            <input type="radio" name="bodymode" checked={req.bodyMode === m} onChange={() => set({ bodyMode: m })} className="accent-emerald-500" />
            {m === "none" ? "None" : "JSON"}
          </label>
        ))}
        {req.bodyMode === "json" && (
          <button type="button" className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12.5px] text-fg-mid hover:bg-bg-2 hover:text-fg-hi"
            onClick={() => { try { set({ body: JSON.stringify(JSON.parse(req.body), null, 2) }); } catch {} }}><Wand2 className="size-3.5" /> Format</button>
        )}
      </div>
      {req.bodyMode === "json" ? <>
        <textarea value={req.body} onChange={(e) => set({ body: e.target.value })} spellCheck={false} aria-label="JSON body"
          className="min-h-40 flex-1 resize-none rounded-md border border-line bg-bg-0 p-3 font-mono text-[12.5px] leading-5 text-fg-hi focus:border-accent/60 focus:outline-none" />
        {invalid && <p className="text-[12px] text-amber-300">Not valid JSON ({invalid}). It will still be sent as typed, which is a good way to test error handling.</p>}
      </> : <p className="text-[13px] text-fg-lo">This request has no body.</p>}
    </div>
  );
}

function Assertions({ list, onChange }: { list: Assertion[]; onChange: (a: Assertion[]) => void }) {
  const set = (id: string, patch: Partial<Assertion>) => onChange(list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  return (
    <div className="space-y-2">
      <p className="text-[12px] text-fg-lo">Checked against the real response every time you send.</p>
      {list.map((a) => {
        const meta = ASSERTION_LABELS[a.kind];
        const needsTarget = meta.target !== undefined;
        const needsExpected = a.kind !== "header_exists" && a.kind !== "json_exists";
        return (
          <div key={a.id} className="flex flex-wrap items-center gap-1.5 sm:flex-nowrap">
            <input type="checkbox" checked={a.on} onChange={(e) => set(a.id, { on: e.target.checked })} aria-label="Enabled" className="size-3.5 accent-emerald-500" />
            <select className={cn(inputCls, "sm:w-52 shrink-0")} value={a.kind} aria-label="Assertion type"
              onChange={(e) => { const kind = e.target.value as AssertionKind; set(a.id, { kind, target: ASSERTION_LABELS[kind].target ?? "", expected: ASSERTION_LABELS[kind].expected }); }}>
              {Object.entries(ASSERTION_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            {needsTarget && <input className={inputCls} value={a.target} aria-label="Target" placeholder={a.kind.startsWith("json") ? "items[0].name" : "Header-Name"} onChange={(e) => set(a.id, { target: e.target.value })} />}
            {needsExpected && <input className={inputCls} value={a.expected} aria-label="Expected" placeholder="expected" onChange={(e) => set(a.id, { expected: e.target.value })} />}
            <button type="button" onClick={() => onChange(list.filter((x) => x.id !== a.id))} aria-label="Remove assertion"
              className="grid size-8 shrink-0 place-items-center rounded-md text-fg-lo hover:bg-bg-2 hover:text-rose-300"><Trash2 className="size-3.5" /></button>
          </div>
        );
      })}
      <button type="button" onClick={() => onChange([...list, { id: uid(), on: true, kind: "status", target: "", expected: "200" }])}
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12.5px] text-fg-mid hover:bg-bg-2 hover:text-fg-hi"><Plus className="size-3.5" /> Add assertion</button>
    </div>
  );
}

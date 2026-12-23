"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, CircleDashed, Database, Globe, Layers, Loader2, Lock, Play, Plus, RotateCcw, Send, Trash2, Waypoints, XCircle } from "lucide-react";
import { CodeEditor } from "@/components/challenges/code-editor";
import { Markdown } from "@/components/markdown";
import { NewBadges } from "@/components/progress/badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { ApiError } from "@/lib/api";
import { callShopApi, getCapstone, getShopDb, LAYER_LABEL, resetShop, startCapstone, submitFindings,
  type CapstoneInfo, type CapstoneResult, type Finding, type Layer, type RecordKind } from "@/lib/capstone";
import { SqlRunner, type RunOutcome } from "@/lib/sqllab";
import { cn } from "@/lib/utils";
import { BrowserFrame } from "../web/browser-frame";
import { ResultTable } from "../sql/result-table";
import { XpGain } from "@/components/motion";

const SAVE_KEY = "qa-arena:lab:capstone:findings";
type Pane = "ui" | "api" | "db";
const input = "rounded-md border border-line bg-bg-0 px-2 py-1.5 text-[12.5px] text-fg-hi focus:border-accent/60 focus:outline-none";

let rows = 0; // row keys only need to be unique within this page
function readSaved(): Finding[] {
  if (typeof window === "undefined") return [];
  try {
    const f = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "[]");
    return Array.isArray(f) ? f.map((x: Finding) => ({ ...x, key: `row-${++rows}` })) : [];
  } catch { return []; }
}
const blank = (): Finding => ({ key: `row-${++rows}`, record: "product", id: "", field: "price", layer: "ui" });

export function Capstone() {
  const { status } = useAccount();
  const signedIn = status === "signed-in";
  const [info, setInfo] = useState<CapstoneInfo | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [shop, setShop] = useState<{ base: string; app: string } | null>(null);
  const [dbSql, setDbSql] = useState<string | null>(null);
  const [pane, setPane] = useState<Pane>("ui");
  // safe to read in the initializer: the findings list only renders after the mission has loaded on the client
  const [findings, setFindings] = useState<Finding[]>(() => { const f = readSaved(); return f.length ? f : [blank()]; });
  const [result, setResult] = useState<CapstoneResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shopVersion, setShopVersion] = useState(0);

  useEffect(() => { getCapstone().then(setInfo).catch(() => setFailed("The capstone couldn't load. Is the API running?")); }, []);
  useEffect(() => {
    if (status === "loading") return;
    let live = true;
    startCapstone().then((s) => live && setShop(s)).then(() => getShopDb()).then((d) => live && d && setDbSql(d.sql))
      .catch(() => live && setFailed("Couldn't open your copy of the shop. Is the API running?"));
    return () => { live = false; };
  }, [status, shopVersion]);
  useEffect(() => { localStorage.setItem(SAVE_KEY, JSON.stringify(findings)); }, [findings]);

  if (failed) return <p role="alert" className="m-6 rounded-lg border border-danger/40 bg-danger/10 p-4 text-[14px] text-fg-hi">{failed}</p>;
  if (!info) return <div className="h-[calc(100dvh-3.5rem)] animate-pulse bg-bg-1" />;

  const ready = findings.filter((f) => f.id.trim() && /^\d+$/.test(f.id.trim()));
  const update = (key: string, patch: Partial<Finding>) => {
    setFindings((fs) => fs.map((f) => (f.key === key ? { ...f, ...patch } : f)));
    setResult(null);
  };

  async function submit() {
    setBusy(true); setError(null);
    try { setResult(await submitFindings(ready)); } catch (e) { setError(e instanceof ApiError ? e.message : "Couldn't submit. Is the API running?"); }
    setBusy(false);
  }

  async function reset() {
    await resetShop().catch(() => {});
    setShop(null); setDbSql(null); setResult(null);
    setShopVersion((v) => v + 1);
  }

  const panes: [Pane, string, typeof Globe][] = [["ui", "Store", Globe], ["api", "API", Waypoints], ["db", "Database", Database]];
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col bg-bg-0 lg:h-[calc(100dvh-3.5rem)] lg:min-h-0">
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        <Link href="/lab" className="rounded-md p-1.5 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="Virtual QA Lab"><ArrowLeft className="size-4" /></Link>
        <Layers className="size-4 text-accent" />
        <h1 className="text-[14px] font-semibold text-fg-hi">{info.title}</h1>
        <Badge tone="warn">{info.difficulty}</Badge>
        <span className="font-mono text-[11.5px] text-fg-lo">{info.xp} XP</span>
        <div className="ml-auto flex items-center gap-2">
          {result && <span className={cn("font-mono text-[13px] font-semibold", result.score === 100 ? "text-emerald-300" : "text-fg-hi")}>Score {result.score}%</span>}
          {signedIn
            ? <Button size="sm" onClick={submit} disabled={busy || ready.length === 0}>{busy ? <Loader2 className="animate-spin" /> : <Send />} Submit findings</Button>
            : <Button size="sm" variant="secondary" asChild><Link href="/login?next=/lab/capstone"><Lock /> Sign in to submit</Link></Button>}
        </div>
      </header>
      {error && <div role="alert" className="border-b border-line bg-rose-500/10 px-4 py-1.5 text-[12.5px] text-rose-200">{error}</div>}

      <div className="grid flex-1 gap-3 p-3 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_440px]">
        <section aria-label="The shop, three ways" className="flex min-h-[560px] min-w-0 flex-col lg:min-h-0">
          <div role="tablist" className="mb-2 flex gap-1 rounded-lg border border-line bg-bg-1 p-1">
            {panes.map(([id, label, Icon]) => (
              <button key={id} role="tab" aria-selected={pane === id} onClick={() => setPane(id)}
                className={cn("flex min-w-0 flex-1 items-center justify-center gap-1.5 truncate rounded-md px-2 py-1.5 text-[13px]", pane === id ? "bg-bg-3 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>
                <Icon className="size-3.5" /> {label}
              </button>
            ))}
          </div>
          <div className="min-h-0 min-w-0 flex-1">
            {pane === "ui" && (shop ? <BrowserFrame key={shopVersion} base={shop.base} app={shop.app} onReset={reset} /> : <Skeleton />)}
            {pane === "api" && <ApiPane key={shopVersion} />}
            {pane === "db" && (dbSql ? <DbPane key={shopVersion} sql={dbSql} /> : <Skeleton />)}
          </div>
        </section>

        <aside className="flex min-h-[480px] flex-col overflow-hidden rounded-xl border border-line bg-bg-1/50 lg:min-h-0">
          <div className="min-h-0 flex-1 space-y-4 overflow-auto p-4 text-[13px]">
            <div className="text-fg-mid"><Markdown>{info.brief}</Markdown></div>
            <ol className="list-decimal space-y-1 pl-5 text-fg-hi">{info.requirements.map((r) => <li key={r}>{r}</li>)}</ol>
            {result && (
              <div className="rounded-lg border border-accent/30 bg-accent/10 p-3">
                <p className="flex items-center gap-2 font-medium text-accent-hi">
                  {result.score === 100 ? <CheckCircle2 className="size-4" /> : <CircleDashed className="size-4" />}
                  Score {result.score}% {result.xp_awarded > 0 && <XpGain amount={result.xp_awarded} className="ml-1" />}
                  <span className="ml-auto text-[12px] font-normal text-fg-mid">Best {result.best_score}%</span>
                </p>
                <p className="mt-1 text-fg-mid">Found {result.found} of {result.total} disagreements.{result.penalty ? ` ${result.false_findings} findings were about fields that agree (−${result.penalty}).` : ""}</p>
                <div className="mt-2"><NewBadges badges={result.new_achievements} /></div>
              </div>
            )}
            <div>
              <div className="mb-2 flex items-center gap-2">
                <h2 className="text-[13px] font-semibold text-fg-hi">Your findings</h2>
                <span className="text-[12px] text-fg-lo">{info.planted} to find</span>
              </div>
              <ul className="space-y-2" aria-label="Findings">
                {findings.map((f) => {
                  const res = result?.findings[ready.indexOf(f)];
                  return (
                    <li key={f.key} className={cn("rounded-lg border p-2", res?.verdict === "correct" ? "border-accent/40" : res ? "border-warn/40" : "border-line")}>
                      <div className="grid grid-cols-[minmax(0,1fr)_72px] gap-1.5 sm:grid-cols-[96px_72px_minmax(0,1fr)_minmax(0,1fr)_28px]">
                        <select aria-label="Record" className={input} value={f.record}
                          onChange={(e) => { const record = e.target.value as RecordKind; update(f.key, { record, field: info.fields[record][0] }); }}>
                          <option value="product">Product</option><option value="order">Order</option>
                        </select>
                        <input aria-label="Id" inputMode="numeric" placeholder="Id" className={input} value={f.id} onChange={(e) => update(f.key, { id: e.target.value.trim() })} />
                        <select aria-label="Field" className={input} value={f.field} onChange={(e) => update(f.key, { field: e.target.value })}>
                          {info.fields[f.record].map((x) => <option key={x} value={x}>{x}</option>)}
                        </select>
                        <select aria-label="Wrong layer" className={input} value={f.layer} onChange={(e) => update(f.key, { layer: e.target.value as Layer })}>
                          {info.layers.map((l) => <option key={l} value={l}>Wrong: {LAYER_LABEL[l]}</option>)}
                        </select>
                        <button type="button" aria-label="Remove finding" onClick={() => { setFindings((fs) => fs.filter((x) => x.key !== f.key)); setResult(null); }}
                          className="grid place-items-center rounded-md text-fg-lo hover:bg-bg-2 hover:text-fg-hi"><Trash2 className="size-3.5" /></button>
                      </div>
                      {res && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-fg-mid">
                          {res.verdict === "correct" ? <CheckCircle2 className="size-3.5 text-accent" /> : <XCircle className="size-3.5 text-warn" />}{res.note}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" disabled={findings.length >= info.max_findings} onClick={() => setFindings((fs) => [...fs, blank()])}><Plus /> Add a finding</Button>
                <Button size="sm" variant="ghost" onClick={reset} title="A new shop with new disagreements"><RotateCcw /> New shop</Button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Skeleton() {
  return <div className="h-full min-h-[480px] animate-pulse rounded-xl border border-line bg-bg-1" />;
}

function ApiPane() {
  const [path, setPath] = useState("/products");
  const [res, setRes] = useState<{ status: number; body: unknown; time_ms: number } | null>(null);
  const [busy, setBusy] = useState(false);
  async function send(p = path) {
    setBusy(true);
    try { setRes(await callShopApi(p)); } catch { setRes({ status: 0, body: { error: "The API couldn't be reached." }, time_ms: 0 }); }
    setBusy(false);
  }
  return (
    <div className="flex h-full min-h-[480px] flex-col overflow-hidden rounded-xl border border-line bg-bg-1">
      <form className="flex flex-wrap items-center gap-2 border-b border-line p-3" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <span className="font-mono text-[13px] font-semibold text-emerald-300">GET</span>
        <input aria-label="API path" value={path} onChange={(e) => setPath(e.target.value)} spellCheck={false}
          className="h-9 min-w-0 flex-1 rounded-md border border-line bg-bg-0 px-3 font-mono text-[13px] text-fg-hi focus:border-accent/60 focus:outline-none" />
        <Button size="sm" type="submit" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Send />} Send</Button>
        <div className="flex w-full gap-1.5">
          {["/products", "/orders", "/products/1", "/orders/7001"].map((p) => (
            <button key={p} type="button" onClick={() => { setPath(p); send(p); }} className="rounded-md border border-line px-2 py-0.5 font-mono text-[11.5px] text-fg-mid hover:text-fg-hi">{p}</button>
          ))}
        </div>
      </form>
      <div className="min-h-0 flex-1 overflow-auto p-3">
        {res ? (
          <>
            <p className="mb-2 font-mono text-[12px] text-fg-mid">
              <span className={res.status === 200 ? "text-emerald-300" : "text-amber-300"}>{res.status}</span> · {res.time_ms} ms
            </p>
            <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-5 text-fg-hi">{JSON.stringify(res.body, null, 2)}</pre>
          </>
        ) : <p className="text-[13px] text-fg-lo">Send a request to see the shop&apos;s API response.</p>}
      </div>
    </div>
  );
}

function DbPane({ sql }: { sql: string }) {
  const runner = useRef<SqlRunner | null>(null);
  const [query, setQuery] = useState("SELECT id, name, price, stock FROM products ORDER BY id;");
  const [out, setOut] = useState<RunOutcome | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { runner.current = new SqlRunner(sql); return () => runner.current?.dispose(); }, [sql]);
  async function run(text = query) {
    if (!runner.current) return;
    setBusy(true); setOut(await runner.current.run(text)); setBusy(false);
  }
  return (
    <div className="flex h-full min-h-[480px] flex-col overflow-hidden rounded-xl border border-line bg-bg-1">
      <div className="h-40 shrink-0 border-b border-line"><CodeEditor value={query} language="sql" onChange={setQuery} onRun={run} /></div>
      <div className="flex items-center gap-2 border-b border-line px-3 py-2">
        <Button size="sm" variant="secondary" onClick={() => run()} disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Play />} Run</Button>
        <span className="text-[12px] text-fg-lo">Tables: products (id, name, price, stock), orders (id, customer, status, total, items)</span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3">
        {out && !out.ok && <p role="alert" className="font-mono text-[13px] text-rose-200">{out.error}</p>}
        {out?.ok && out.results.map((r, i) => <div key={i} className="mb-3"><ResultTable columns={r.columns} rows={r.rows} total={r.total} label={`Database result ${i + 1}`} /></div>)}
        {out?.ok && out.results.length === 0 && <p className="text-[13px] text-fg-lo">No rows. Write a SELECT to see data.</p>}
        {!out && <p className="text-[13px] text-fg-lo">Run a query against the shop&apos;s database. Every run starts from the stored data.</p>}
      </div>
    </div>
  );
}

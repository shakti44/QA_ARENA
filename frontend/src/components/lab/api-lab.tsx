"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Code2, Loader2, RotateCcw, Send, TerminalSquare, Waypoints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAccount } from "@/lib/account";
import { ApiError } from "@/lib/api";
import {
  BASE_URL, V2_URL, finalHeaders, labApi, METHODS, resolveUrl, runAssertions, toPython, uid,
  type Endpoint, type LabInfo, type LabRequest, type LabResponse, type LabTask, type Method,
} from "@/lib/lab";
import { RequestPanel, type ReqTab } from "./request-panel";
import { ResponsePanel } from "./response-panel";
import { METHOD_TONE, SidePanel, type HistoryItem } from "./side-panel";
import { AUTOMATION_KEY, AUTOMATION_STARTER, AutomationPanel } from "./automation-panel";

const STATE_KEY = "qa-arena:lab:request";
const HISTORY_KEY = "qa-arena:lab:history";
const TOKEN_KEY = "qa-arena:lab:token";

// fixed ids: this also runs during server rendering, where random values aren't allowed
const fresh = (): LabRequest => ({
  method: "GET", url: "{{baseUrl}}/products", params: [{ id: "p0", on: true, key: "", value: "" }], headers: [{ id: "h0", on: true, key: "", value: "" }],
  auth: { type: "none" }, bodyMode: "none", body: "", assertions: [{ id: "a0", on: true, kind: "status", target: "", expected: "200" }],
});

function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}

/** test_get_products, test_post_auth_login…; numbered if the file already has one. */
function testName(req: LabRequest, code: string): string {
  const path = req.url.replace(/\{\{\s*baseUrl\s*\}\}/, "").replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  const base = `test_${req.method.toLowerCase()}_${path.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").toLowerCase() || "root"}`;
  let name = base;
  for (let n = 2; new RegExp(`def ${name}\\(`).test(code); n++) name = `${base}_${n}`;
  return name;
}

export function ApiLab() {
  const { status } = useAccount();
  const signedIn = status === "signed-in";
  const [mode, setMode] = useState<"requests" | "automation">("requests");
  const [req, setReq] = useState<LabRequest>(fresh);
  const [reqTab, setReqTab] = useState<ReqTab>("params");
  const [res, setRes] = useState<LabResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [token, setToken] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [info, setInfo] = useState<LabInfo | null>(null);
  const [tasks, setTasks] = useState<LabTask[] | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { passed: boolean; message: string }>>({});
  const [code, setCode] = useState(AUTOMATION_STARTER);
  const [showCode, setShowCode] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    setReq(load(STATE_KEY, fresh()));
    setHistory(load(HISTORY_KEY, []));
    setToken(localStorage.getItem(TOKEN_KEY) ?? "");
    setCode(localStorage.getItem(AUTOMATION_KEY) ?? AUTOMATION_STARTER);
    loaded.current = true;
    document.title = "API Testing Lab · QA Arena";
    labApi<LabInfo>("/lab/api/info").then(setInfo).catch(() => {});
  }, []);
  useEffect(() => { if (loaded.current) localStorage.setItem(STATE_KEY, JSON.stringify(req)); }, [req]);
  useEffect(() => { if (loaded.current) localStorage.setItem(AUTOMATION_KEY, code); }, [code]);

  const refreshTasks = useCallback(() => {
    if (status === "loading") return;
    labApi<LabTask[]>("/lab/api/tasks").then(setTasks).catch(() => setTasks([]));
  }, [status]);
  useEffect(refreshTasks, [refreshTasks]);

  const vars = useMemo(() => ({ baseUrl: BASE_URL, v2Url: V2_URL, ...(token ? { token } : {}) }), [token]);
  const results = useMemo(() => (res ? runAssertions(req.assertions, res) : []), [res, req.assertions]);
  const set = (patch: Partial<LabRequest>) => setReq((r) => ({ ...r, ...patch }));
  const url = resolveUrl(req, vars);

  const send = useCallback(async () => {
    if (sending) return;
    setSending(true); setError(null);
    try {
      const out = await labApi<LabResponse>("/lab/api/send", {
        method: "POST",
        body: { method: req.method, url, headers: finalHeaders(req, vars), body: req.bodyMode === "json" ? req.body.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, n) => (vars as Record<string, string>)[n] ?? m) : null },
      });
      setRes(out);
      setHistory((h) => {
        const next = [{ id: uid(), method: req.method, url, status: out.status, at: Date.now(), req }, ...h].slice(0, 30);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
        return next;
      });
    } catch (e) {
      setRes(null);
      setError(e instanceof ApiError ? (e.status === 422 ? e.message : `The lab couldn't send this request: ${e.message}`) : "Couldn't reach QA Arena. Is the API running?");
    } finally { setSending(false); }
  }, [req, url, vars, sending]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (mode === "requests" && (e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); send(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [send, mode]);

  function loadEndpoint(e: Endpoint) {
    const method = (e.method === "ANY" ? "POST" : e.method) as Method;
    const path = e.path.replace("{id}", "1");
    const auth: LabRequest["auth"] = e.auth.startsWith("bearer") ? { type: "bearer", token: "{{token}}" }
      : e.auth.startsWith("basic") ? { type: "basic", username: "admin", password: "" }
      : e.auth === "api key" ? { type: "apikey", key: "X-API-Key", value: "" } : { type: "none" };
    setReq({ ...fresh(), method, url: `{{baseUrl}}${path}`, auth, bodyMode: e.body ? "json" : "none", body: e.body ? JSON.stringify(e.body, null, 2) : "" });
    setReqTab(e.body ? "body" : auth.type !== "none" ? "auth" : "params");
    setRes(null); setError(null); setShowCode(false);
  }

  async function check(slug: string) {
    setChecking(slug);
    try {
      const r = await labApi<{ passed: boolean; xp_awarded: number; message: string }>(`/lab/api/tasks/${slug}/check`, { method: "POST" });
      setFeedback((f) => ({ ...f, [slug]: { passed: r.passed, message: r.xp_awarded ? `${r.message} +${r.xp_awarded} XP` : r.message } }));
      if (r.passed) refreshTasks();
    } catch (e) {
      setFeedback((f) => ({ ...f, [slug]: { passed: false, message: (e as Error).message } }));
    } finally { setChecking(null); }
  }

  async function resetShop() {
    await labApi("/lab/api/reset", { method: "POST" }).catch(() => {});
    setRes(null);
    setNotice("Your ShopLite copy was reset to its starting data. Logins from before no longer work.");
    setTimeout(() => setNotice(null), 5000);
  }

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col bg-bg-0 lg:h-[calc(100dvh-3.5rem)] lg:min-h-0">
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        <Link href="/lab" className="rounded-md p-1.5 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="All labs"><ArrowLeft className="size-4" /></Link>
        <Waypoints className="size-4 text-accent" />
        <h1 className="text-[14px] font-semibold text-fg-hi">API Testing Lab</h1>
        <div role="tablist" className="ml-2 flex rounded-lg border border-line bg-bg-1 p-0.5">
          {([["requests", "Request builder", Send], ["automation", "Python automation", TerminalSquare]] as const).map(([id, label, Icon]) => (
            <button key={id} role="tab" aria-selected={mode === id} onClick={() => setMode(id)}
              className={cn("inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12.5px]", mode === id ? "bg-bg-3 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>
              <Icon className="size-3.5" />{label}
            </button>
          ))}
        </div>
        <button onClick={resetShop} className="ml-auto inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] text-fg-lo hover:bg-bg-2 hover:text-fg-hi" title="Restore ShopLite's starting data">
          <RotateCcw className="size-3.5" /> Reset shop data
        </button>
      </header>
      {notice && <div className="border-b border-line bg-accent/10 px-4 py-1.5 text-[12.5px] text-accent-hi">{notice}</div>}

      {mode === "automation" ? <AutomationPanel code={code} setCode={setCode} signedIn={signedIn} /> : (
        <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="h-80 overflow-hidden border-b border-line lg:h-auto lg:min-h-0 lg:border-b-0">
            <SidePanel tasks={tasks} info={info} history={history} onCheck={check} checking={checking} feedback={feedback} signedIn={signedIn}
              onTarget={(url) => { set({ url }); setRes(null); setError(null); }}
              onEndpoint={loadEndpoint} onHistory={(h) => { setReq(h.req); setRes(null); setError(null); }}
              onClearHistory={() => { setHistory([]); localStorage.removeItem(HISTORY_KEY); }} />
          </div>
          <section className="flex flex-col lg:min-h-0">
            <form className="flex flex-wrap items-center gap-2 border-b border-line p-3" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <div className="flex min-w-0 flex-1 basis-full overflow-hidden rounded-lg border border-line bg-bg-1 focus-within:border-accent/60 sm:basis-0">
                <select value={req.method} onChange={(e) => set({ method: e.target.value as Method })} aria-label="Method"
                  className={cn("border-r border-line bg-transparent px-2.5 font-mono text-[13px] font-semibold focus:outline-none", METHOD_TONE[req.method])}>
                  {METHODS.map((m) => <option key={m} value={m} className="bg-bg-1 text-fg-hi">{m}</option>)}
                </select>
                <input value={req.url} onChange={(e) => set({ url: e.target.value })} aria-label="Request URL" spellCheck={false}
                  className="h-10 min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] text-fg-hi focus:outline-none" />
              </div>
              <Button type="submit" disabled={sending} className="h-10 flex-1 px-5 sm:flex-none">{sending ? <Loader2 className="animate-spin" /> : <Send />} Send</Button>
              <Button type="button" variant={showCode ? "outline" : "secondary"} className="h-10" onClick={() => setShowCode((s) => !s)} title="Show this request as Python"><Code2 /> Code</Button>
              <p className="w-full truncate font-mono text-[11.5px] text-fg-lo" title={url}>{url}</p>
            </form>
            {showCode && (
              <div className="border-b border-line bg-bg-1/60 p-3">
                <div className="mb-2 flex items-center gap-2 text-[12.5px]">
                  <span className="text-fg-mid">This request as a pytest + requests test</span>
                  <button className="ml-auto rounded-md px-2 py-1 text-fg-mid hover:bg-bg-2 hover:text-fg-hi" onClick={() => navigator.clipboard?.writeText(toPython(req, vars))}>Copy</button>
                  <button className="rounded-md bg-accent px-2.5 py-1 font-medium text-accent-ink hover:bg-accent-hi"
                    onClick={() => { setCode(`${code.trimEnd()}\n\n\n${toPython(req, vars).replace(/^import requests\n\n\n/, "").replace("def test_request", `def ${testName(req, code)}`)}`); setMode("automation"); }}>
                    Add to automation
                  </button>
                </div>
                <pre className="max-h-56 overflow-auto rounded-md border border-line bg-bg-0 p-3 font-mono text-[12px] leading-5 text-fg-mid">{toPython(req, vars)}</pre>
              </div>
            )}
            <div className="grid flex-1 lg:min-h-0 lg:grid-rows-[minmax(0,1fr)_minmax(0,1.2fr)] xl:grid-cols-2 xl:grid-rows-1">
              <div className="flex min-h-72 flex-col border-b border-line lg:min-h-0 xl:border-b-0 xl:border-r"><RequestPanel req={req} set={set} tab={reqTab} setTab={setReqTab} vars={vars} /></div>
              <ResponsePanel res={res} error={error} sending={sending} results={results}
                onSaveToken={(t) => { setToken(t); localStorage.setItem(TOKEN_KEY, t); setNotice("Saved. Use {{token}} in Auth → Bearer token."); setTimeout(() => setNotice(null), 4000); }} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

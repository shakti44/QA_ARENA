"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAccount } from "@/lib/account";
import { extract, pytestCode, toCsv, verdict, type Found, type Result, type Verdict } from "@/lib/tools/links";
import { cn } from "@/lib/utils";
import { CodeTabs, DownloadButton, ErrorNote, Field, Panel, Segmented, SmallButton, TextArea, fieldCls, useMounted } from "./ui";

const SAMPLE = `<nav>
  <a href="/">Home</a>
  <a href="/docs/getting-started">Getting started</a>
  <a href="https://example.com/">Example</a>
  <a href="https://httpbin.org/status/404">A page that is gone</a>
  <a href="https://httpbin.org/redirect/1">An old link that redirects</a>
  <a href="#top">Back to top</a>
</nav>`;
const LABEL: Record<Verdict, string> = { ok: "OK", redirect: "Redirects", broken: "Broken", error: "Failed" };
const TONE: Record<Verdict, string> = { ok: "text-accent-hi", redirect: "text-sky-400", broken: "text-danger", error: "text-warn" };
const BATCH = 100;

export function LinksTool() {
  const { status } = useAccount();
  const mounted = useMounted();
  const [mode, setMode] = useState<"page" | "paste">("page");
  const [pageUrl, setPageUrl] = useState("https://example.com/");
  const [paste, setPaste] = useState(SAMPLE);
  const [base, setBase] = useState("https://httpbin.org/");
  const [fromPage, setFromPage] = useState<Found[] | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "problems">("all");

  const pasted = useMemo(() => (mounted && mode === "paste" ? extract(paste, base) : { links: [], skipped: 0 }), [mounted, mode, paste, base]);
  const found = useMemo(() => (mode === "page" ? fromPage ?? [] : pasted.links), [mode, fromPage, pasted]);
  const byUrl = useMemo(() => new Map(found.map((f) => [f.url, f])), [found]);
  const signedIn = status === "signed-in";
  const fail = (e: unknown) => setErr(e instanceof ApiError ? e.message : "Couldn't reach the QA Arena server.");

  const loadPage = async () => {
    setErr(null); setResults([]); setBusy("Reading the page…");
    try { const r = await api<{ page: string; links: Found[] }>("/me/tools/links/page", { method: "POST", body: { url: pageUrl.trim() } }); setFromPage(r.links); if (!r.links.length) setErr("No links found on that page."); }
    catch (e) { fail(e); setFromPage(null); } finally { setBusy(null); }
  };
  const run = async () => {
    setErr(null); setResults([]);
    const urls = found.map((f) => f.url);
    const out: Result[] = [];
    try {
      for (let i = 0; i < urls.length; i += BATCH) {
        setBusy(`Checking ${Math.min(i + BATCH, urls.length)} of ${urls.length}…`);
        const r = await api<{ results: Result[] }>("/me/tools/links/check", { method: "POST", body: { urls: urls.slice(i, i + BATCH) } });
        out.push(...r.results); setResults([...out]);
      }
    } catch (e) { fail(e); } finally { setBusy(null); }
  };

  const counts = results.reduce((a, r) => { a[verdict(r)]++; return a; }, { ok: 0, redirect: 0, broken: 0, error: 0 } as Record<Verdict, number>);
  const shown = filter === "all" ? results : results.filter((r) => verdict(r) !== "ok");
  return (
    <div className="space-y-5">
      <Panel title="1. Links to check" actions={<Segmented label="Source" value={mode} onChange={(m) => { setMode(m); setResults([]); setErr(null); }} options={[{ value: "page", label: "A page's URL" }, { value: "paste", label: "Paste HTML or URLs" }]} />}>
        {mode === "page" ? (
          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (signedIn) void loadPage(); }}>
            <input aria-label="Page URL" className={cn(fieldCls, "font-mono text-[13px]")} value={pageUrl} onChange={(e) => setPageUrl(e.target.value)} placeholder="https://your-site.example/" />
            <SmallButton type="submit" tone="accent" disabled={!signedIn || !!busy} className="justify-center py-2">Find links</SmallButton>
          </form>
        ) : (
          <>
            <Field label="Base URL" hint="for relative links like /docs"><input className={cn(fieldCls, "font-mono text-[13px]")} value={base} onChange={(e) => setBase(e.target.value)} /></Field>
            <TextArea aria-label="HTML or URLs" rows={8} value={paste} onChange={(e) => setPaste(e.target.value)} />
            <p className="text-[12px] text-fg-lo">HTML is read in your browser; only the link addresses are sent to be checked. Or paste one URL per line.</p>
            {pasted.error && <ErrorNote>{pasted.error}</ErrorNote>}
          </>
        )}
        {mounted && status !== "signed-in" && status !== "loading" && (
          <p className="rounded-md border border-line bg-bg-2 px-3 py-2 text-[13px] text-fg-mid">
            Checking links means our server visits each address, so it needs an account.{" "}
            {status === "signed-out" ? <><Link href="/login" className="text-accent-hi hover:underline">Sign in</Link> or <Link href="/register" className="text-accent-hi hover:underline">create a free account</Link>.</> : "Accounts aren't set up on this server."}
          </p>
        )}
        {found.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3">
            <span className="text-[13px] text-fg-mid">{found.length} unique link{found.length === 1 ? "" : "s"}{mode === "paste" && pasted.skipped ? ` (${pasted.skipped} skipped: anchors, mailto, javascript)` : ""}</span>
            <SmallButton tone="accent" disabled={!signedIn || !!busy} onClick={() => void run()}>Check {found.length} link{found.length === 1 ? "" : "s"}</SmallButton>
          </div>
        )}
        {busy && <p className="flex items-center gap-2 text-[13px] text-fg-mid"><Loader2 className="size-4 animate-spin" /> {busy}</p>}
        {err && <ErrorNote>{err}</ErrorNote>}
      </Panel>

      {results.length > 0 && (
        <Panel title="2. Results" actions={<div className="flex flex-wrap items-center gap-2">
          <Segmented label="Show" value={filter} onChange={setFilter} options={[{ value: "all", label: "All" }, { value: "problems", label: "Problems only" }]} />
          <DownloadButton text={toCsv(results, byUrl)} file="link-check.csv" mime="text/csv" label="CSV" />
        </div>}>
          <p aria-label="Summary" className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
            {(Object.keys(LABEL) as Verdict[]).map((v) => <span key={v} className={TONE[v]}>{counts[v]} {LABEL[v].toLowerCase()}</span>)}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-[12.5px]">
              <thead><tr className="text-left text-[11px] uppercase tracking-wider text-fg-lo"><th className="py-1.5 pr-3 font-medium">Result</th><th className="py-1.5 pr-3 font-medium">Link</th><th className="py-1.5 pr-3 font-medium">Details</th><th className="py-1.5 text-right font-medium">Time</th></tr></thead>
              <tbody>{shown.map((r) => { const v = verdict(r); const f = byUrl.get(r.url); return (
                <tr key={r.url} className="border-t border-line align-top">
                  <td className={cn("whitespace-nowrap py-1.5 pr-3 font-medium", TONE[v])}>{r.status ?? "—"} {LABEL[v]}</td>
                  <td className="py-1.5 pr-3"><span className="block break-all font-mono text-fg-hi">{r.url}</span>{f?.text && <span className="text-fg-lo">{f.text}</span>}</td>
                  <td className="py-1.5 pr-3 text-fg-mid">{r.error ?? (r.redirects.length ? <span className="break-all">{r.redirects.map((x) => x.status).join(" → ")} → {r.final_url}</span> : r.reason)}</td>
                  <td className="whitespace-nowrap py-1.5 text-right font-mono text-fg-lo">{r.ms ?? "—"} ms</td>
                </tr>); })}</tbody>
            </table>
          </div>
        </Panel>
      )}
      {found.length > 0 && <CodeTabs title="Keep checking them in CI" tabs={[{ label: "pytest + requests", lang: "python", code: pytestCode(found.map((f) => f.url)), file: "test_links.py", run: "pytest -v", needs: "pytest and requests" }]} />}
    </div>
  );
}

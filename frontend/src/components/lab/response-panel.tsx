"use client";
import { useState } from "react";
import { CheckCircle2, Clock, Copy, KeyRound, Radio, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AssertionResult, LabResponse } from "@/lib/lab";

function tone(status: number) {
  if (status < 300) return "text-emerald-300 border-emerald-400/30 bg-emerald-400/10";
  if (status < 400) return "text-sky-300 border-sky-400/30 bg-sky-400/10";
  if (status < 500) return "text-amber-300 border-amber-400/30 bg-amber-400/10";
  return "text-rose-300 border-rose-400/30 bg-rose-400/10";
}

/** Colours JSON without parsing HTML: tokens are rendered as React text. */
function JsonView({ text }: { text: string }) {
  const parts = text.split(/("(?:\\.|[^"\\])*"(?:\s*:)?|\b-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|\btrue\b|\bfalse\b|\bnull\b)/g);
  return (
    <pre className="whitespace-pre-wrap break-words font-mono text-[12.5px] leading-5 text-fg-mid">
      {parts.map((p, i) => {
        if (i % 2 === 0) return p;
        const cls = p.startsWith('"') ? (p.trimEnd().endsWith(":") ? "text-sky-300" : "text-emerald-300") : /^(true|false|null)$/.test(p) ? "text-violet-300" : "text-amber-300";
        return <span key={i} className={cls}>{p}</span>;
      })}
    </pre>
  );
}

export function ResponsePanel({ res, error, sending, results, onSaveToken }: {
  res: LabResponse | null; error: string | null; sending: boolean; results: AssertionResult[]; onSaveToken: (t: string) => void;
}) {
  const [tab, setTab] = useState<"body" | "headers" | "tests">("body");
  const token = res && res.json_body && typeof res.json_body === "object" && typeof (res.json_body as Record<string, unknown>).token === "string"
    ? (res.json_body as Record<string, string>).token : null;
  const passed = results.filter((r) => r.passed).length;
  const pretty = res ? (res.json_body !== null && res.json_body !== undefined ? JSON.stringify(res.json_body, null, 2) : res.body) : "";

  return (
    <div className="flex min-h-80 flex-col lg:min-h-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-3 py-1.5">
        <div role="tablist" className="flex gap-1">
          {([["body", "Body"], ["headers", "Headers"], ["tests", `Assertions${results.length ? ` (${passed}/${results.length})` : ""}`]] as const).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={cn("rounded-md px-2.5 py-1 text-[13px]", tab === id ? "bg-bg-2 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>{label}</button>
          ))}
        </div>
        {res && (
          <div className="ml-auto flex items-center gap-2 font-mono text-[12px]">
            <span className={cn("rounded-md border px-2 py-0.5 font-semibold", tone(res.status))} data-testid="response-status">{res.status} {res.reason}</span>
            <span className="inline-flex items-center gap-1 text-fg-mid"><Clock className="size-3.5" />{res.time_ms.toFixed(1)} ms</span>
            <span className="text-fg-lo">{res.size < 1024 ? `${res.size} B` : `${(res.size / 1024).toFixed(1)} KB`}</span>
          </div>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3">
        {sending && !res && <p className="text-sm text-fg-mid">Sending…</p>}
        {error && <p className="rounded-md border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}
        {!res && !error && !sending && (
          <div className="grid h-full place-items-center py-10 text-center">
            <div className="space-y-2">
              <Radio className="mx-auto size-6 text-fg-lo" />
              <p className="text-sm text-fg-mid">Send a request to see the response.</p>
              <p className="text-[12px] text-fg-lo">Tip: Ctrl/⌘ + Enter sends from anywhere.</p>
            </div>
          </div>
        )}
        {res && tab === "body" && (
          <div className="space-y-3">
            {token && (
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-accent/30 bg-accent/10 px-3 py-2 text-[13px] text-accent-hi">
                <KeyRound className="size-4" /> This response has a token.
                <button className="ml-auto rounded-md bg-accent px-2.5 py-1 text-[12.5px] font-medium text-accent-ink hover:bg-accent-hi" onClick={() => onSaveToken(token)}>
                  Save as {"{{token}}"}
                </button>
              </div>
            )}
            {pretty ? (
              <div className="relative">
                <button className="absolute right-0 top-0 rounded-md p-1.5 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="Copy body" onClick={() => navigator.clipboard?.writeText(pretty)}><Copy className="size-3.5" /></button>
                <JsonView text={pretty} />
              </div>
            ) : <p className="text-sm text-fg-lo">Empty body.</p>}
          </div>
        )}
        {res && tab === "headers" && (
          <table className="w-full font-mono text-[12.5px]">
            <tbody>
              {Object.entries(res.headers).map(([k, v]) => (
                <tr key={k} className="border-b border-line/60 last:border-0">
                  <td className="w-48 py-1.5 pr-3 align-top text-sky-300">{k}</td>
                  <td className="break-all py-1.5 text-fg-mid">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {res && tab === "tests" && (results.length ? (
          <ul className="space-y-1.5">
            {results.map((r) => (
              <li key={r.id} className="flex items-start gap-2 text-[13px]">
                {r.passed ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" /> : <XCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />}
                <span className="text-fg-hi">{r.label}</span>
                <span className="ml-auto shrink-0 font-mono text-[12px] text-fg-lo">{r.detail}</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-fg-lo">No assertions yet. Add some in the Assertions tab of the request.</p>)}
      </div>
    </div>
  );
}

"use client";
import { useState } from "react";
import { CheckCircle2, ChevronDown, Circle, Loader2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Markdown } from "@/components/markdown";
import { cn } from "@/lib/utils";
import { ApiHunt } from "./api-hunt";
import { DIFFICULTY_TONE } from "@/lib/challenges";
import type { Endpoint, LabInfo, LabRequest, LabTask, Method } from "@/lib/lab";

export const METHOD_TONE: Record<string, string> = {
  GET: "text-emerald-300", POST: "text-amber-300", PUT: "text-sky-300", PATCH: "text-violet-300",
  DELETE: "text-rose-300", HEAD: "text-fg-mid", OPTIONS: "text-fg-mid", ANY: "text-fg-mid",
};

export type HistoryItem = { id: string; method: Method; url: string; status: number; at: number; req: LabRequest };

export function SidePanel({ tasks, info, history, onCheck, checking, feedback, onEndpoint, onHistory, onClearHistory, onTarget, signedIn }: {
  tasks: LabTask[] | null; info: LabInfo | null; history: HistoryItem[]; onCheck: (slug: string) => void; checking: string | null;
  feedback: Record<string, { passed: boolean; message: string }>; onEndpoint: (e: Endpoint) => void; onHistory: (h: HistoryItem) => void;
  onClearHistory: () => void; onTarget: (url: string) => void; signedIn: boolean;
}) {
  const [tab, setTab] = useState<"tasks" | "api" | "history" | "hunt">("tasks");
  const [open, setOpen] = useState<string | null>(null);
  const done = tasks?.filter((t) => t.done || feedback[t.slug]?.passed).length ?? 0;
  return (
    <aside className="flex h-full min-h-0 flex-col border-line bg-bg-1/40 lg:border-r">
      <div role="tablist" className="flex gap-1 border-b border-line p-1.5">
        {([["tasks", "Tasks"], ["api", "Reference"], ["history", "History"], ["hunt", "Bug hunt"]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={cn("min-w-0 flex-1 truncate rounded-md px-1.5 py-1.5 text-[12.5px]", tab === id ? "bg-bg-2 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>{label}</button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-2">
        {tab === "hunt" && <ApiHunt signedIn={signedIn} onTarget={onTarget} />}
        {tab === "tasks" && (
          <div className="space-y-1.5">
            {tasks && (
              <div className="px-1.5 pb-1">
                <div className="flex justify-between text-[12px] text-fg-mid"><span>{done} of {tasks.length} done</span>{!signedIn && <span className="text-fg-lo">Sign in to earn XP</span>}</div>
                <div className="mt-1 h-1 rounded-full bg-bg-3"><div className="h-1 rounded-full bg-accent transition-all" style={{ width: `${(done / tasks.length) * 100}%` }} /></div>
              </div>
            )}
            {!tasks && <p className="p-2 text-sm text-fg-lo">Loading tasks…</p>}
            {tasks?.map((t) => {
              const fb = feedback[t.slug];
              const isDone = t.done || fb?.passed;
              const expanded = open === t.slug;
              return (
                <div key={t.slug} className={cn("rounded-lg border bg-bg-1", expanded ? "border-line-strong" : "border-line")}>
                  <button className="flex w-full items-center gap-2 px-2.5 py-2 text-left" onClick={() => setOpen(expanded ? null : t.slug)} aria-expanded={expanded}>
                    {isDone ? <CheckCircle2 className="size-4 shrink-0 text-emerald-400" /> : <Circle className="size-4 shrink-0 text-fg-lo" />}
                    <span className="min-w-0 flex-1 truncate text-[13px] text-fg-hi">{t.title}</span>
                    <Badge tone={DIFFICULTY_TONE[t.level] ?? "neutral"}>{t.level}</Badge>
                    <ChevronDown className={cn("size-3.5 shrink-0 text-fg-lo transition-transform", expanded && "rotate-180")} />
                  </button>
                  {expanded && (
                    <div className="space-y-2 border-t border-line px-3 py-2.5 text-[13px]">
                      <div className="text-fg-mid [&_p]:my-0"><Markdown>{t.goal}</Markdown></div>
                      <details className="text-[12.5px] text-fg-lo"><summary className="cursor-pointer select-none hover:text-fg-mid">Hint</summary><p className="mt-1">{t.hint}</p></details>
                      <div className="flex items-center gap-2">
                        <button onClick={() => onCheck(t.slug)} disabled={checking === t.slug}
                          className="inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-[12.5px] text-fg-hi hover:border-accent/60 disabled:opacity-60">
                          {checking === t.slug && <Loader2 className="size-3.5 animate-spin" />} Check my requests
                        </button>
                        <span className="font-mono text-[11px] text-fg-lo">{t.xp} XP</span>
                      </div>
                      {fb && <p className={cn("text-[12.5px]", fb.passed ? "text-emerald-300" : "text-amber-300")}>{fb.message}</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {tab === "api" && info && (
          <div className="space-y-3">
            <div className="rounded-lg border border-line bg-bg-1 p-2.5 text-[12.5px]">
              <p className="font-medium text-fg-hi">ShopLite practice API</p>
              <p className="mt-0.5 font-mono text-fg-mid">{info.base_url}</p>
              <p className="mt-2 text-fg-lo">Your own copy: changes you make only affect you. Reset it any time.</p>
              <table className="mt-2 w-full font-mono text-[11.5px]">
                <tbody>
                  {info.accounts.map((a) => <tr key={a.username}><td className="pr-2 text-fg-hi">{a.username}</td><td className="pr-2 text-fg-mid">{a.password}</td><td className="text-fg-lo">{a.role}</td></tr>)}
                  <tr><td className="pr-2 pt-1 text-fg-hi">API key</td><td colSpan={2} className="pt-1 text-fg-mid">{info.api_key}</td></tr>
                </tbody>
              </table>
            </div>
            <ul className="space-y-0.5">
              {info.endpoints.map((e) => (
                <li key={e.method + e.path}>
                  <button onClick={() => onEndpoint(e)} className="w-full rounded-md px-2 py-1.5 text-left hover:bg-bg-2" title="Load into the request builder">
                    <div className="flex items-center gap-2 font-mono text-[12px]">
                      <span className={cn("w-12 shrink-0 font-semibold", METHOD_TONE[e.method])}>{e.method}</span>
                      <span className="truncate text-fg-hi">{e.path}</span>
                      <span className="ml-auto shrink-0 text-[10.5px] text-fg-lo">{e.auth !== "none" ? e.auth : ""}</span>
                    </div>
                    <p className="mt-0.5 pl-14 text-[11.5px] leading-4 text-fg-lo">{e.summary}</p>
                  </button>
                </li>
              ))}
            </ul>
            {info.public_apis?.length > 0 && (
              <div className="rounded-lg border border-line bg-bg-1 p-2.5 text-[12.5px]">
                <p className="font-medium text-fg-hi">Public practice APIs</p>
                <p className="mt-0.5 text-fg-lo">
                  Real services on the internet you can also call from the request builder. Tasks only count requests to ShopLite,
                  and Python automation runs offline, so it can only reach ShopLite.
                </p>
                <ul className="mt-2 space-y-1.5">
                  {info.public_apis.map((p) => (
                    <li key={p.host}>
                      <p className="font-mono text-[11.5px] text-fg-hi">https://{p.host}</p>
                      <p className="text-[11.5px] leading-4 text-fg-lo">{p.about}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        {tab === "history" && (history.length ? (
          <div className="space-y-0.5">
            <button onClick={onClearHistory} className="mb-1 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] text-fg-lo hover:bg-bg-2 hover:text-fg-hi"><Trash2 className="size-3" /> Clear</button>
            {history.map((h) => (
              <button key={h.id} onClick={() => onHistory(h)} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left font-mono text-[12px] hover:bg-bg-2">
                <span className={cn("w-12 shrink-0 font-semibold", METHOD_TONE[h.method])}>{h.method}</span>
                <span className="min-w-0 flex-1 truncate text-fg-mid">{h.url.replace("https://api.qa-arena.test", "")}</span>
                <span className={cn("shrink-0", h.status < 400 ? "text-emerald-300" : "text-amber-300")}>{h.status}</span>
              </button>
            ))}
          </div>
        ) : <p className="p-2 text-sm text-fg-lo">Requests you send appear here.</p>)}
      </div>
    </aside>
  );
}

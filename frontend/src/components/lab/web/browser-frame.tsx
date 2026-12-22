"use client";
import { useEffect, useRef, useState } from "react";
import { API_BASE } from "@/lib/api";
import { ExternalLink, Home, Lock, RotateCcw, RotateCw } from "lucide-react";
import { APP_HOSTS } from "@/lib/weblab";

/** The sample app in a sandboxed iframe, with a small browser chrome. The app reports its path via postMessage. */
export function BrowserFrame({ base, app, onReset }: { base: string; app: string; onReset: () => Promise<void> }) {
  // Served from the API's origin on purpose: a different origin means the app can't read this page, its storage
  // or the learner's session, whatever it runs (no `sandbox` attribute needed, which some embedded browsers refuse).
  const root = `${API_BASE}${base}/${app}`;
  const frame = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState(`${root}/`);
  const [nonce, setNonce] = useState(0);
  const [path, setPath] = useState("/");
  const [title, setTitle] = useState("");

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || typeof e.data !== "object" || e.data?.type !== "qa-lab-nav") return;
      if (typeof e.data.path === "string") setPath(e.data.path);
      if (typeof e.data.title === "string") setTitle(e.data.title);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const go = (p: string) => { setSrc(`${root}${p}`); setNonce((n) => n + 1); };
  const btn = "grid size-7 place-items-center rounded-md text-fg-lo hover:bg-bg-3 hover:text-fg-hi";
  return (
    <div className="flex h-full min-h-[520px] flex-col overflow-hidden rounded-xl border border-line bg-bg-1 lg:min-h-0">
      <div className="flex items-center gap-1.5 border-b border-line bg-bg-2/60 px-2 py-1.5">
        <span className="mr-1 hidden gap-1 sm:flex"><i className="size-2.5 rounded-full bg-rose-400/70" /><i className="size-2.5 rounded-full bg-amber-400/70" /><i className="size-2.5 rounded-full bg-emerald-400/70" /></span>
        <button className={btn} onClick={() => go("/")} aria-label="Home" title="Home"><Home className="size-3.5" /></button>
        <button className={btn} onClick={() => go(path)} aria-label="Reload" title="Reload"><RotateCw className="size-3.5" /></button>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md border border-line bg-bg-0 px-2.5 py-1 font-mono text-[12px] text-fg-mid" title={title}>
          <Lock className="size-3 shrink-0 text-emerald-400" />
          <span className="truncate"><span className="text-fg-hi">{APP_HOSTS[app] ?? app}</span>{path}</span>
        </div>
        <button className={btn} onClick={async () => { await onReset(); go("/"); }} aria-label="Reset app data" title="Reset this app's data"><RotateCcw className="size-3.5" /></button>
        <a className={btn} href={`${root}${path}`} target="_blank" rel="noreferrer" aria-label="Open in a new tab" title="Open in a new tab"><ExternalLink className="size-3.5" /></a>
      </div>
      <iframe key={nonce} ref={frame} src={src} title="Sample app under test" className="min-h-0 w-full flex-1 bg-white"
        referrerPolicy="no-referrer" />
    </div>
  );
}

"use client";
import { useId, useState, useSyncExternalStore } from "react";
import { ActivePill } from "@/components/motion";
import { AlertTriangle, CheckCircle2, Download, Info, XCircle } from "lucide-react";
import { CodeBlock } from "@/components/lesson/code-block";
import { cn } from "@/lib/utils";

const noop = () => () => {};
/** True once the page runs in the browser. Results that need the DOM or today's date wait for it,
 * so the server-rendered HTML and the first browser render agree. */
export const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

export function Panel({ title, actions, children, className }: { title?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("min-w-0 rounded-[var(--radius-card)] border border-line bg-bg-1", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          {title && <h2 className="text-[13px] font-semibold text-fg-hi">{title}</h2>}
          {actions}
        </header>
      )}
      <div className="space-y-3 p-4">{children}</div>
    </section>
  );
}

export const fieldCls = "w-full rounded-[var(--radius-control)] border border-line bg-bg-2 px-3 py-2 text-sm text-fg-hi placeholder:text-fg-lo outline-none transition-colors focus:border-accent/60 focus:ring-2 focus:ring-accent/20";

export function TextArea({ className, mono = true, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { mono?: boolean }) {
  return <textarea spellCheck={false} {...p} className={cn(fieldCls, "min-h-28 resize-y leading-6", mono && "font-mono text-[13px]", className)} />;
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block min-w-0 space-y-1.5">
      <span className="text-[12px] font-medium text-fg-mid">{label}{hint && <span className="ml-1.5 font-normal text-fg-lo">{hint}</span>}</span>
      {children}
    </label>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  const group = useId();
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex shrink-0 flex-wrap rounded-[var(--radius-control)] border border-line bg-bg-2 p-0.5">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={cn("relative whitespace-nowrap rounded-[calc(var(--radius-control)-2px)] px-3 py-1 text-[12.5px] transition-colors", value === o.value ? "text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>
          {value === o.value && <ActivePill group={group} className="bg-bg-0 shadow-sm" />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export type Level = "bad" | "warn" | "info" | "ok" | "good";
const ICON = { bad: XCircle, warn: AlertTriangle, info: Info, ok: CheckCircle2, good: CheckCircle2 };
const TONE = { bad: "text-danger", warn: "text-warn", info: "text-fg-lo", ok: "text-accent", good: "text-accent" };
export function Findings({ items }: { items: { level: Level; text: string }[] }) {
  if (!items.length) return null;
  return (
    <ul className="space-y-1.5">
      {items.map((f, i) => { const I = ICON[f.level]; return (
        <li key={i} className="flex gap-2 text-[13px] leading-5 text-fg-mid"><I className={cn("mt-0.5 size-4 shrink-0", TONE[f.level])} /> <span className="min-w-0">{f.text}</span></li>
      ); })}
    </ul>
  );
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="flex gap-2 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-[13px] text-fg-hi"><XCircle className="mt-0.5 size-4 shrink-0 text-danger" /><span className="min-w-0">{children}</span></p>;
}

export type CodeTab = { label: string; code: string; lang: string; file: string; run?: string; needs?: string };
/** Generated code, one tab per language, with copy and download. */
export function CodeTabs({ tabs, title = "Export as test code" }: { tabs: CodeTab[]; title?: string }) {
  const [active, setActive] = useState(0);
  const t = tabs[Math.min(active, tabs.length - 1)];
  if (!t) return null;
  return (
    <Panel title={title} actions={
      <div role="tablist" aria-label="Language" className="flex flex-wrap gap-1">
        {tabs.map((x, i) => (
          <button key={x.label} role="tab" aria-selected={i === active} onClick={() => setActive(i)}
            className={cn("rounded-md px-2.5 py-1 text-[12px] transition-colors", i === active ? "bg-bg-2 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>{x.label}</button>
        ))}
      </div>
    }>
      <CodeBlock code={t.code} lang={t.lang} caption={t.file} />
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-fg-lo">
        <span className="min-w-0">
          {t.needs && <>Needs <span className="text-fg-mid">{t.needs}</span>. </>}
          {t.run && <>Run with <code className="font-mono text-accent-hi">{t.run}</code></>}
        </span>
        <DownloadButton text={t.code} file={t.file} />
      </div>
    </Panel>
  );
}

export function DownloadButton({ text, file, mime = "text/plain", label = "Download" }: { text: string; file: string; mime?: string; label?: string }) {
  return (
    <button type="button" onClick={() => {
      const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }));
      const a = document.createElement("a"); a.href = url; a.download = file; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }} className="inline-flex items-center gap-1.5 rounded-md border border-line bg-bg-2 px-2.5 py-1 text-[12px] text-fg-mid hover:text-fg-hi">
      <Download className="size-3.5" /> {label}
    </button>
  );
}

// ---------- drafts kept in this browser (localStorage), shared across tabs of the same tool ----------
const draftCache = new Map<string, unknown>();
const draftListeners = new Set<() => void>();
const draftSubscribe = (fn: () => void) => { draftListeners.add(fn); return () => { draftListeners.delete(fn); }; };
/** Like useState, but the value survives reloads. Nothing leaves the browser. `initial` must be a stable (module-level) value. */
export function useDraft<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  const k = `qa-arena:tool:${key}`;
  const read = (): T => {
    if (!draftCache.has(k)) {
      let v: unknown = initial;
      try { const raw = localStorage.getItem(k); if (raw) v = JSON.parse(raw); } catch {}
      draftCache.set(k, v);
    }
    return draftCache.get(k) as T;
  };
  const value = useSyncExternalStore(draftSubscribe, read, () => initial);
  const set = (v: T | ((prev: T) => T)) => {
    const next = typeof v === "function" ? (v as (p: T) => T)(read()) : v;
    draftCache.set(k, next);
    try { localStorage.setItem(k, JSON.stringify(next)); } catch {}
    draftListeners.forEach((fn) => fn());
  };
  return [value, set];
}

export function SmallButton({ children, onClick, tone = "plain", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "plain" | "accent" | "danger" }) {
  return (
    <button type="button" onClick={onClick} {...p}
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-[12px] transition-colors disabled:opacity-50",
        tone === "accent" ? "border-accent/50 bg-accent/15 text-accent-hi hover:bg-accent/25" : tone === "danger" ? "border-line bg-bg-2 text-fg-lo hover:border-danger/50 hover:text-danger" : "border-line bg-bg-2 text-fg-mid hover:text-fg-hi", p.className)}>
      {children}
    </button>
  );
}

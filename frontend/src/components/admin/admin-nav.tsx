"use client";
import Link from "next/link";
import { cn } from "@/lib/utils";

const LINKS = [["/admin", "Content review", "review"], ["/admin/labs", "Labs", "labs"], ["/admin/challenges", "Challenges", "challenges"]] as const;

/** Section is passed in (not read from the URL) so pages with dynamic params can prerender their shell. */
export function AdminNav({ section }: { section: "review" | "labs" | "challenges" }) {
  return (
    <nav aria-label="Admin sections" className="mb-6 flex gap-1 border-b border-line">
      {LINKS.map(([href, label, key]) => (
        <Link key={href} href={href} aria-current={section === key ? "page" : undefined}
          className={cn("-mb-px border-b-2 px-3 py-2 text-[13.5px]", section === key ? "border-accent text-fg-hi" : "border-transparent text-fg-lo hover:text-fg-hi")}>
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function Toggle({ on, onChange, label, busy }: { on: boolean; onChange: (v: boolean) => void; label: string; busy?: boolean }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} disabled={busy} onClick={() => onChange(!on)}
      className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-50", on ? "bg-accent" : "bg-bg-3")}>
      <span className={cn("absolute top-0.5 size-4 rounded-full bg-white transition-all", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}

export function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-bg-1 p-4">
      <p className="text-[12px] text-fg-lo">{label}</p>
      <p className="mt-1 font-mono text-2xl text-fg-hi">{value}</p>
    </div>
  );
}

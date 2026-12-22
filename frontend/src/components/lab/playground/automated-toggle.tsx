"use client";
import { useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";

const KEY = "qa-arena:playground-done";
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };

/** A private checklist kept in this browser only. It earns no XP: nothing here is graded. */
export function AutomatedToggle({ slug }: { slug: string }) {
  const [done, setDone] = useState(() => typeof window !== "undefined" && read().includes(slug));
  return (
    <button suppressHydrationWarning onClick={() => {
      const list = read().filter((s) => s !== slug);
      if (!done) list.push(slug);
      localStorage.setItem(KEY, JSON.stringify(list));
      setDone(!done);
    }} className="inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-[12.5px] text-fg-mid hover:text-fg-hi">
      {done ? <CheckCircle2 className="size-4 text-accent" /> : <Circle className="size-4" />}
      {done ? "Automated" : "Mark as automated"}
    </button>
  );
}

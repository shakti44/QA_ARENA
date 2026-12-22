"use client";
import { useState } from "react";
import { CodeBlock } from "@/components/lesson/code-block";
import { SNIPPET_TABS, type Snippets } from "@/content/playground/types";
import { cn } from "@/lib/utils";

const KEY = "qa-arena:playground-flavour";

export function SnippetTabs({ snippets }: { snippets: Snippets }) {
  const [tab, setTab] = useState<keyof Snippets>(() => {
    if (typeof window === "undefined") return "pw_py";
    const saved = localStorage.getItem(KEY) as keyof Snippets | null;
    return saved && saved in snippets ? saved : "pw_py";
  });
  const active = SNIPPET_TABS.find((t) => t.key === tab)!;
  return (
    <div className="space-y-2">
      <div role="tablist" className="flex gap-1 overflow-x-auto rounded-lg border border-line bg-bg-1 p-1">
        {SNIPPET_TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={t.key === tab} suppressHydrationWarning
            onClick={() => { setTab(t.key); localStorage.setItem(KEY, t.key); }}
            className={cn("shrink-0 rounded-md px-3 py-1.5 text-[12.5px] font-medium", t.key === tab ? "bg-bg-3 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>
            {t.label}
          </button>
        ))}
      </div>
      <CodeBlock code={snippets[tab]} lang={active.lang} caption={active.label} />
    </div>
  );
}

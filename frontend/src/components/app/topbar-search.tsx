"use client";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useEffect, useRef } from "react";

/** Submits to /interview?q=…; ⌘K / Ctrl+K focuses it. */
export function TopbarSearch() {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ref.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <form
      role="search"
      className="relative w-full max-w-md"
      onSubmit={(e) => {
        e.preventDefault();
        const q = ref.current?.value.trim();
        router.push(q ? `/interview?q=${encodeURIComponent(q)}` : "/interview");
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-lo" />
      <input ref={ref} name="q" placeholder="Search questions…" aria-label="Search questions"
        className="h-9 w-full rounded-md border border-line bg-bg-2 pr-14 pl-9 text-sm placeholder:text-fg-lo outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/20" />
      <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-line bg-bg-1 px-1.5 font-mono text-[10px] text-fg-lo">⌘K</kbd>
    </form>
  );
}

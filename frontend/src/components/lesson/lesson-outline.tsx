"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, ListOrdered, X } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { DoneTick, ProgressBar } from "@/components/lesson/progress";
import { cn } from "@/lib/utils";

/** What the outline needs from the curriculum: plain data, so the lesson bodies never reach the browser twice. */
export type OutlineData = {
  track: { slug: string; title: string; icon: string };
  modules: { slug: string; title: string; lessons: { slug: string; title: string; n: number; written: boolean }[] }[];
  total: number;
};

function OutlineList({ data, current, onPick }: { data: OutlineData; current?: string; onPick?: () => void }) {
  const { track } = data;
  const keys = data.modules.flatMap((m) => m.lessons.filter((l) => l.written).map((l) => `${track.slug}/${l.slug}`));
  return (
    <div>
      <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-bg-1">
        <div className="flex items-center gap-3 border-b border-line bg-gradient-to-br from-accent/15 to-transparent px-4 py-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-accent/30 bg-bg-0/60 text-accent-hi">
            <CategoryIcon name={track.icon} className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold leading-tight">{track.title}</p>
            <p className="text-xs text-fg-lo">{data.total} lessons</p>
          </div>
        </div>
        <Link href={`/learn/${track.slug}`} onClick={onPick}
          className={cn("flex items-center gap-2 border-b border-line px-4 py-2.5 text-[13px] font-medium transition-colors",
            current ? "text-fg-mid hover:bg-bg-2 hover:text-fg-hi" : "bg-accent/10 text-accent-hi")}>
          <BookOpen className="size-4" /> Course home and contents
        </Link>
        <div className="px-4 py-3"><ProgressBar keys={keys} /></div>
      </div>

      <nav aria-label="Lessons" className="mt-4">
        {data.modules.map((m, mi) => (
          <div key={m.slug} className="mb-4">
            <p className="mb-1 px-2 font-mono text-[10px] uppercase tracking-wider text-fg-lo">Module {mi + 1} · {m.title}</p>
            <ol>
              {m.lessons.map((l) => {
                const active = l.slug === current;
                const inner = (
                  <>
                    <span className={cn("w-6 shrink-0 text-right font-mono text-[11px] tabular-nums", active ? "text-accent-hi" : "text-fg-lo")}>{l.n}</span>
                    <span className="min-w-0 flex-1">{l.title}</span>
                    {l.written && <DoneTick id={`${track.slug}/${l.slug}`} fallback={null} />}
                  </>
                );
                return (
                  <li key={l.slug}>
                    {l.written ? (
                      <Link href={`/learn/${track.slug}/${l.slug}`} onClick={onPick} aria-current={active ? "page" : undefined}
                        data-current={active || undefined}
                        className={cn("flex items-start gap-2 rounded-md px-2 py-1.5 text-[13px] leading-snug transition-colors",
                          active ? "bg-accent/10 text-accent-hi shadow-[inset_2px_0_0_var(--accent)]" : "text-fg-mid hover:bg-bg-2 hover:text-fg-hi")}>
                        {inner}
                      </Link>
                    ) : (
                      <div className="flex items-start gap-2 px-2 py-1.5 text-[13px] leading-snug text-fg-lo/60">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </nav>
    </div>
  );
}

/** Desktop: the track's table of contents as a sticky left column, scrolled so the current lesson is visible. */
export function LessonOutline({ data, current }: { data: OutlineData; current?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>("[data-current]");
    const parent = box.current;
    if (el && parent) parent.scrollTop = el.offsetTop - parent.clientHeight / 3;
  }, [current]);
  return (
    <aside ref={box} className="hidden lg:sticky lg:top-22 lg:block lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
      <OutlineList data={data} current={current} />
    </aside>
  );
}

/** Phones and tablets: a button that opens the same list in a drawer. */
export function LessonOutlineDrawer({ data, current, position }: { data: OutlineData; current?: string; position?: number }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);
  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} aria-expanded={open}
        className="flex w-full items-center gap-2 rounded-lg border border-line bg-bg-1 px-3 py-2.5 text-left text-sm text-fg-mid hover:text-fg-hi">
        <ListOrdered className="size-4 text-accent-hi" />
        <span className="min-w-0 flex-1 truncate">{data.track.title}</span>
        {position ? <span className="shrink-0 font-mono text-xs text-fg-lo">{position}/{data.total}</span> : null}
        <span className="shrink-0 text-xs font-medium text-accent-hi">All lessons</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={`${data.track.title} lessons`}>
          <button type="button" aria-label="Close lessons" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div ref={(el) => { el?.querySelector<HTMLElement>("[data-current]")?.scrollIntoView({ block: "center" }); }}
            className="relative h-full w-[min(88vw,360px)] overflow-y-auto border-r border-line bg-bg-0 p-4">
            <button type="button" onClick={() => setOpen(false)} aria-label="Close lessons"
              className="absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-md text-fg-lo hover:bg-bg-2 hover:text-fg-hi">
              <X className="size-4" />
            </button>
            <OutlineList data={data} current={current} onPick={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

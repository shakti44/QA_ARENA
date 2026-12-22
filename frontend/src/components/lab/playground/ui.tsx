import { cn } from "@/lib/utils";

/** Plain, realistic controls: practice targets should look and behave like ordinary web UI. */
export const input = "w-full rounded-md border border-line bg-bg-0 px-3 py-2 text-[14px] text-fg-hi placeholder:text-fg-lo focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-bg-2";
export const button = "inline-flex items-center justify-center gap-1.5 rounded-md bg-accent px-3.5 py-2 text-[13.5px] font-medium text-accent-ink hover:bg-accent-hi disabled:cursor-not-allowed disabled:opacity-40";
export const secondary = "inline-flex items-center justify-center gap-1.5 rounded-md border border-line bg-bg-2 px-3.5 py-2 text-[13.5px] text-fg-hi hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-40";

export function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-line bg-bg-1", className)}>
      <h2 className="border-b border-line px-4 py-2.5 text-[13.5px] font-medium text-fg-hi">{title}</h2>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  );
}

export function Label({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) {
  return <label htmlFor={htmlFor} className="mb-1 block text-[13px] text-fg-mid">{children}</label>;
}

/** Where a widget reports what happened. Always present, so tests can read it at any time. */
export function Output({ id, children }: { id: string; children: React.ReactNode }) {
  return <p id={id} data-testid={id} className="min-h-[22px] rounded-md bg-bg-0 px-3 py-1.5 font-mono text-[13px] text-accent-hi">{children}</p>;
}

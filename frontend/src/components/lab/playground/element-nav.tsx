"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BY_GROUP } from "@/content/playground";
import { cn } from "@/lib/utils";

export function ElementNav({ current }: { current: string }) {
  const router = useRouter();
  return (
    <>
      <label className="lg:hidden">
        <span className="sr-only">Choose an element</span>
        <select value={current} onChange={(e) => router.push(`/lab/web/playground/${e.target.value}`)}
          className="w-full rounded-md border border-line bg-bg-1 px-3 py-2 text-[14px] text-fg-hi">
          {BY_GROUP.map(({ group, items }) => (
            <optgroup key={group} label={group}>{items.map((e) => <option key={e.slug} value={e.slug}>{e.title}</option>)}</optgroup>
          ))}
        </select>
      </label>
      <nav aria-label="Elements" className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] self-start overflow-y-auto lg:block">
        {BY_GROUP.map(({ group, items }) => (
          <div key={group} className="mb-4">
            <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-fg-lo">{group}</p>
            {items.map((e) => (
              <Link key={e.slug} href={`/lab/web/playground/${e.slug}`} aria-current={e.slug === current ? "page" : undefined}
                className={cn("block rounded-md px-2 py-1 text-[13.5px]", e.slug === current ? "bg-bg-2 text-accent-hi" : "text-fg-mid hover:text-fg-hi")}>{e.title}</Link>
            ))}
          </div>
        ))}
      </nav>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CodeBlock } from "@/components/lesson/code-block";
import { BY_GROUP, ELEMENTS } from "@/content/playground";
import { SETUP } from "@/content/playground/setup";

export const metadata: Metadata = { title: "Element playground · Web Testing Lab" };

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <Link href="/lab/web" className="inline-flex items-center gap-1 text-[13px] text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-3.5" /> Web Testing Lab</Link>
      <header className="space-y-2">
        <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-accent">Web Testing Lab · Element playground</p>
        <h1 className="text-3xl font-semibold tracking-tight text-fg-hi">Every tricky element, one page each</h1>
        <p className="max-w-2xl text-fg-mid">{ELEMENTS.length} live practice pages: dropdowns, frames, shadow DOM, alerts, drag and drop, waits, uploads and more. Each page has tasks to automate and a working test in Playwright (Python and TypeScript) and Selenium (Python and Java). Run them from your own machine against this site.</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 [&>*]:min-w-0">
        {BY_GROUP.map(({ group, items }) => (
          <section key={group} className="rounded-[var(--radius-card)] border border-line bg-bg-1 p-4">
            <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-wider text-fg-lo">{group}</h2>
            <ul className="divide-y divide-line">
              {items.map((e) => (
                <li key={e.slug}>
                  <Link href={`/lab/web/playground/${e.slug}`} className="group flex items-center gap-3 py-2.5">
                    <span className="flex-1">
                      <span className="block text-[14.5px] font-medium text-fg-hi group-hover:text-accent-hi">{e.title}</span>
                      <span className="block text-[12.5px] text-fg-lo">{e.summary}</span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-fg-lo group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-fg-hi">Set up once</h2>
        <p className="max-w-2xl text-[14px] text-fg-mid">The snippets assume the app runs at <code className="font-mono text-fg-hi">http://localhost:3000</code>. Change the base URL if yours is elsewhere. Pick the setup for the tool you use:</p>
        <div className="grid gap-4">
          {SETUP.map((s) => (
            <div key={s.file} className="min-w-0 space-y-1.5">
              <p className="text-[13.5px] text-fg-mid"><span className="font-medium text-fg-hi">{s.title}.</span> {s.note}</p>
              <CodeBlock code={s.code} lang={s.lang} caption={s.file} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

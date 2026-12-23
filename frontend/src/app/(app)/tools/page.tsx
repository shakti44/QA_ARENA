import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOOL_ICONS } from "@/components/tools/icons";
import { TOOLS } from "@/lib/tools/registry";

export const metadata: Metadata = { title: "QA tools", description: "Free QA tools: test case writer, bug report builder, exploratory session notes, link checker, boundary values, pairwise combinations, locator tester (HTML and XML), cURL to test code, JSON schema, JWT decoder, regex tester and test data." };

const GROUPS = ["Test design", "Manual testing", "API testing", "UI automation", "Test data"] as const;

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-accent">QA tools</p>
        <h1 className="text-3xl font-semibold tracking-tight text-fg-hi">Everyday testing tools</h1>
        <p className="max-w-2xl text-fg-mid">Small utilities for the jobs testers do every day. They run in your browser and nothing you type is sent anywhere. The one exception is the link checker, which sends only the addresses it has to visit. Most tools turn their result into test code or a ready-to-paste report.</p>
      </header>
      {GROUPS.map((g) => (
        <section key={g} className="space-y-3">
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-fg-lo">{g}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {TOOLS.filter((t) => t.group === g).map((t) => {
              const Icon = TOOL_ICONS[t.slug];
              return (
                <Link key={t.slug} href={`/tools/${t.slug}`} className="group min-w-0">
                  <div className="flex h-full flex-col gap-2.5 rounded-xl border border-line bg-bg-1 p-5 transition-colors group-hover:border-accent/50">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-bg-2"><Icon className="size-4.5 text-accent" /></span>
                      <h3 className="font-semibold text-fg-hi">{t.title}</h3>
                      {t.server && <span className="ml-auto shrink-0 rounded border border-line px-1.5 py-0.5 text-[10.5px] text-fg-lo">Needs an account</span>}
                    </div>
                    <p className="text-[13.5px] leading-6 text-fg-mid">{t.summary}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                      {t.exports.map((e) => <span key={e} className="rounded border border-line bg-bg-2 px-1.5 py-0.5 font-mono text-[10.5px] text-fg-lo">{e}</span>)}
                      <span className="ml-auto inline-flex items-center gap-1 text-[13px] font-medium text-accent-hi">Open <ArrowRight className="size-3.5" /></span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MousePointerClick } from "lucide-react";
import { MissionList } from "@/components/lab/web/mission-list";

export const metadata: Metadata = { title: "Web Testing Lab" };

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/lab" className="inline-flex items-center gap-1 text-[13px] text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-3.5" /> Virtual QA Lab</Link>
      <header className="space-y-2">
        <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-accent">Web Testing Lab</p>
        <h1 className="text-3xl font-semibold tracking-tight text-fg-hi">Real apps. Real bugs. Your reports.</h1>
        <p className="max-w-2xl text-fg-mid">Explore working web apps with planted bugs, compare them with their requirements and file proper bug reports. Or design the test data that would have caught them. Each app is your own private copy.</p>
      </header>
      <MissionList />
      <Link href="/lab/web/playground" className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-bg-1 p-5 transition-colors hover:border-accent/50">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent"><MousePointerClick className="size-5" /></span>
        <span className="flex-1">
          <span className="block text-[16px] font-semibold text-fg-hi">Element playground</span>
          <span className="block text-[13.5px] text-fg-mid">24 practice pages for automation: dropdowns, iframes, shadow DOM, alerts, drag and drop, waits, uploads and more, each with a working Playwright and Selenium test.</span>
        </span>
        <ArrowRight className="size-5 shrink-0 text-fg-lo group-hover:text-accent" />
      </Link>
      <p className="text-[12.5px] text-fg-lo">Playwright tests of the mission apps can’t run inside the code sandbox yet. Run the element playground’s tests from your own machine.</p>
    </div>
  );
}

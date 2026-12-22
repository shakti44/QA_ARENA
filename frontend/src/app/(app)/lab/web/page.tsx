import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
      <p className="text-[12.5px] text-fg-lo">Playwright automation of these apps arrives when real browsers run inside the code sandbox. Until then, the Playwright challenges come with model answers.</p>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Hand } from "lucide-react";
import { MobileMissionList } from "@/components/lab/mobile/mission-list";

export const metadata: Metadata = { title: "Mobile Testing Lab" };

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/lab" className="inline-flex items-center gap-1 text-[13px] text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-3.5" /> Virtual QA Lab</Link>
      <header className="space-y-2">
        <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-accent">Mobile Testing Lab</p>
        <h1 className="text-3xl font-semibold tracking-tight text-fg-hi">Test it like it&apos;s in someone&apos;s hand.</h1>
        <p className="max-w-2xl text-fg-mid">QuickBite, a food-delivery app, on a simulated Android or iOS phone. Rotate it, take it offline, deny permissions and send it to the background. Inspect its page source, write locators, and automate it with Appium and Python.</p>
      </header>
      <MobileMissionList />
      <Link href="/lab/mobile/elements" className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-bg-1 p-5 transition-colors hover:border-accent/50">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent"><Hand className="size-5" /></span>
        <span className="flex-1">
          <span className="block text-[16px] font-semibold text-fg-hi">Element playground</span>
          <span className="block text-[13.5px] text-fg-mid">11 practice screens for gestures and tricky elements: scrolling, swipes, long press, pull to refresh, alerts, toasts, pickers, sliders, the keyboard, drag and drop. Each has an Android and iOS Appium test.</span>
        </span>
        <ArrowRight className="size-5 shrink-0 text-fg-lo group-hover:text-accent" />
      </Link>
    </div>
  );
}

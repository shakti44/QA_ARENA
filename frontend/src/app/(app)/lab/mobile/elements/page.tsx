import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ElementList } from "@/components/lab/mobile/element-playground";

export const metadata: Metadata = { title: "Element playground · Mobile Testing Lab" };

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/lab/mobile" className="inline-flex items-center gap-1 text-[13px] text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-3.5" /> Mobile Testing Lab</Link>
      <header className="space-y-2">
        <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-accent">Mobile Testing Lab · Element playground</p>
        <h1 className="text-3xl font-semibold tracking-tight text-fg-hi">Gestures and tricky mobile elements</h1>
        <p className="max-w-2xl text-fg-mid">TouchKit, a practice app on the simulated Android or iOS phone, with one screen per thing mobile tests struggle with: scrolling, swipes, long press, pull to refresh, alerts, toasts, switches, pickers, sliders, the keyboard and drag and drop. Each comes with an Appium Python test for Android and iOS that runs in the sandbox.</p>
      </header>
      <ElementList />
    </div>
  );
}

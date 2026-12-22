import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
    </div>
  );
}

import type { Metadata } from "next";
import { ContestView } from "@/components/contests/contest-view";

export const metadata: Metadata = { title: "Weekly contest" };

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Weekly contest</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi">Race the clock, climb the board</h1>
      <p className="mt-2 max-w-2xl text-fg-mid">A new set every Monday: three coding challenges, a SQL task and an API task. Real submissions, real scores, one run each.</p>
      <div className="mt-8"><ContestView /></div>
    </div>
  );
}

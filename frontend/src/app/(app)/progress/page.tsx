import type { Metadata } from "next";
import { ProgressView } from "@/components/progress/progress-view";

export const metadata: Metadata = { title: "Progress" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Progress</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi">Your skills, measured</h1>
      <p className="mt-2 max-w-2xl text-fg-mid">Every number here comes from work the server scored: XP, streaks, activity and badges.</p>
      <div className="mt-8"><ProgressView /></div>
    </div>
  );
}

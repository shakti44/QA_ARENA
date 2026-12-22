import type { Metadata } from "next";
import { LeaderboardView } from "@/components/progress/leaderboard-view";

export const metadata: Metadata = { title: "Leaderboard" };

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Leaderboard</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi">Rankings you earn</h1>
      <p className="mt-2 max-w-2xl text-fg-mid">XP from scored work only: coding challenges, lab missions and tasks, and daily challenge bonuses. Weeks start on Monday (UTC).</p>
      <div className="mt-8"><LeaderboardView /></div>
    </div>
  );
}

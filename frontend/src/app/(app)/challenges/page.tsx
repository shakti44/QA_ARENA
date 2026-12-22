import type { Metadata } from "next";
import { Suspense } from "react";
import { ChallengeList } from "@/components/challenges/challenge-list";
import { DailyCard } from "@/components/progress/daily-card";

export const metadata: Metadata = { title: "Coding challenges" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Coding challenges</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi">Write code. Run it. Get scored.</h1>
      <p className="mt-2 max-w-2xl text-fg-mid">
        Practical problems for testers in Python and Java, plus pytest challenges where your tests have to catch
        planted bugs. Every run executes in an isolated sandbox, and submissions are checked against hidden cases.
      </p>
      <div className="mt-8"><DailyCard compact /></div>
      <div className="mt-6"><Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-bg-1" />}><ChallengeList /></Suspense></div>
    </div>
  );
}

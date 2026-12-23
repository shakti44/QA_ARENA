import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminNav } from "@/components/admin/admin-nav";
import { ChallengesAdmin } from "@/components/admin/challenges-admin";

export const metadata: Metadata = { title: "Admin · Challenges" };
// The admin gate (layout) hides this page from non-admins, so it can't be prerendered for instant-navigation checks.
export const instant = false;

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Admin</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi">Coding challenges</h1>
      <p className="mt-2 max-w-2xl text-fg-mid">Every challenge in the arena, with real results. Create your own function challenges, checked in the sandbox before they go live.</p>
      <div className="mt-6"><AdminNav section="challenges" /><AdminGate><ChallengesAdmin /></AdminGate></div>
    </div>
  );
}

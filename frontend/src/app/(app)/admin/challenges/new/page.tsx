import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminNav } from "@/components/admin/admin-nav";
import { ChallengeEditor } from "@/components/admin/challenge-editor";

export const metadata: Metadata = { title: "Admin · New challenge" };

export default function Page() {
  return <div className="mx-auto max-w-6xl"><AdminNav section="challenges" /><AdminGate><ChallengeEditor /></AdminGate></div>;
}

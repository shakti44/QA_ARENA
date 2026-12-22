import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminNav } from "@/components/admin/admin-nav";
import { ChallengeEditor } from "@/components/admin/challenge-editor";

export const metadata: Metadata = { title: "Admin · Challenge" };

export default function Page({ params }: PageProps<"/admin/challenges/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl">
      <AdminNav section="challenges" />
      <AdminGate>
        <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-bg-1" />}>
          {params.then(({ slug }) => <ChallengeEditor slug={slug} />)}
        </Suspense>
      </AdminGate>
    </div>
  );
}

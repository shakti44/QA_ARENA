import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminNav } from "@/components/admin/admin-nav";
import { MissionAdmin } from "@/components/admin/mission-admin";

export const metadata: Metadata = { title: "Admin · Mission" };
// The admin gate (layout) hides this page from non-admins, so it can't be prerendered for instant-navigation checks.
export const instant = false;

export default function Page({ params }: PageProps<"/admin/labs/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl">
      <AdminNav section="labs" />
      <AdminGate>
        <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-bg-1" />}>
          {params.then(({ slug }) => <MissionAdmin slug={slug} />)}
        </Suspense>
      </AdminGate>
    </div>
  );
}

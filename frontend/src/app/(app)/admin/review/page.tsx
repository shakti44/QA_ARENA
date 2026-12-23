import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { AdminGate } from "@/components/admin/admin-gate";
import { ReviewQueue } from "@/components/admin/review-queue";
import { mcqCategories } from "@/content/question-bank";

export const metadata: Metadata = { title: "Review queue" };
// The admin gate (layout) hides this page from non-admins, so it can't be prerendered for instant-navigation checks.
export const instant = false;

export default function Page() {
  const categories = mcqCategories.map((c) => ({ value: c.slug, label: c.name }));
  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin" className="mb-4 inline-flex items-center gap-1.5 text-sm text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-4" /> Admin</Link>
      <h1 className="text-2xl font-semibold tracking-tight text-fg-hi">Review queue</h1>
      <div className="mt-6">
        <AdminGate><Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-bg-1" />}><ReviewQueue categories={categories} /></Suspense></AdminGate>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-gate";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminOverview } from "@/components/admin/overview";
import { mcqCategories } from "@/content/question-bank";

export const metadata: Metadata = { title: "Admin" };
// The admin gate (layout) hides this page from non-admins, so it can't be prerendered for instant-navigation checks.
export const instant = false;

export default function Page() {
  const categories = mcqCategories.map((c) => ({ value: c.slug, label: c.name }));
  return (
    <div className="mx-auto max-w-6xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Admin</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi">Reference content review</h1>
      <p className="mt-2 max-w-2xl text-fg-mid">
        Questions extracted from reference documents wait here for review. Approved items can be turned into
        original multiple-choice questions for Interview practice. Extracted text is never shown to learners.
      </p>
      <div className="mt-6"><AdminNav section="review" /><AdminGate><AdminOverview categories={categories} /></AdminGate></div>
    </div>
  );
}

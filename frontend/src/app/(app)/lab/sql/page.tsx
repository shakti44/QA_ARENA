import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SqlLab } from "@/components/lab/sql/sql-lab";

export const metadata: Metadata = { title: "SQL Testing Lab" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-2">
        <Link href="/lab" className="inline-flex items-center gap-1 text-[13px] text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-3.5" /> Virtual QA Lab</Link>
        <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-accent">SQL Testing Lab</p>
        <h1 className="text-3xl font-semibold tracking-tight text-fg-hi">Find the bad data before your users do</h1>
        <p className="max-w-3xl text-fg-mid">
          Testers use SQL as independent evidence: does what the screen shows match what the database stores? Query a real SQLite
          database in your browser, find orphan records, duplicates and totals that don&apos;t add up, then write the fixes.
        </p>
      </header>
      <SqlLab />
    </div>
  );
}

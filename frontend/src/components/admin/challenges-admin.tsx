"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { DIFFICULTY_TONE } from "@/lib/challenges";
import type { AdminChallenge } from "@/lib/admin-labs";
import { Stat, Toggle } from "./admin-nav";

export function ChallengesAdmin() {
  const [rows, setRows] = useState<AdminChallenge[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(() => api<AdminChallenge[]>("/admin/challenges").then(setRows).catch((e) => setError((e as Error).message)), []);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function toggle(c: AdminChallenge, active: boolean) {
    setBusy(c.slug);
    try { await api(`/admin/challenges/${c.slug}`, { method: "PATCH", body: { active } }); await load(); }
    catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  if (error) return <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>;
  if (!rows) return <div className="h-64 animate-pulse rounded-xl bg-bg-1" />;
  const custom = rows.filter((r) => r.origin === "custom");

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Live challenges" value={`${rows.filter((r) => r.active).length} / ${rows.length}`} />
        <Stat label="Custom challenges" value={custom.length} />
        <Stat label="Graded submissions" value={rows.reduce((n, r) => n + r.submissions, 0)} />
        <Stat label="Solves (100%)" value={rows.reduce((n, r) => n + r.solved, 0)} />
      </section>
      <div className="flex items-center justify-between gap-3">
        <p className="max-w-2xl text-[13px] text-fg-mid">Built-in challenges are defined in code with tests; you can switch them on or off. Custom challenges are written here: their expected outputs come from running your reference solution in the sandbox.</p>
        <Button asChild size="sm"><Link href="/admin/challenges/new"><Plus className="size-4" /> New challenge</Link></Button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[760px] text-[13px]">
          <thead className="bg-bg-1 text-left text-[12px] text-fg-lo">
            <tr><th className="px-3 py-2 font-normal">Live</th><th className="px-3 py-2 font-normal">Challenge</th><th className="px-3 py-2 font-normal">Category</th>
              <th className="px-3 py-2 font-normal">Source</th><th className="px-3 py-2 text-right font-normal">Submissions</th>
              <th className="px-3 py-2 text-right font-normal">Learners</th><th className="px-3 py-2 text-right font-normal">Solved</th></tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.slug} className="border-t border-line">
                <td className="px-3 py-2"><Toggle on={c.active} busy={busy === c.slug} onChange={(v) => toggle(c, v)} label={`${c.title} is live`} /></td>
                <td className="px-3 py-2">
                  <Link href={`/admin/challenges/${c.slug}`} className="text-fg-hi hover:text-accent-hi">{c.title}</Link>
                  <p className="font-mono text-[11px] text-fg-lo">{c.slug} · {c.xp} XP{c.executable ? "" : " · not executable yet"}</p>
                </td>
                <td className="px-3 py-2"><span className="text-fg-mid">{c.category}</span> <Badge tone={DIFFICULTY_TONE[c.difficulty] ?? "neutral"}>{c.difficulty}</Badge></td>
                <td className="px-3 py-2">{c.origin === "custom" ? <Badge tone="info">Custom</Badge> : <span className="text-fg-lo">Built-in</span>}</td>
                <td className="px-3 py-2 text-right font-mono">{c.submissions}</td>
                <td className="px-3 py-2 text-right font-mono">{c.learners}</td>
                <td className="px-3 py-2 text-right font-mono">{c.solved}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

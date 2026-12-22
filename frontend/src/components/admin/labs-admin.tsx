"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { DIFFICULTY_TONE } from "@/lib/challenges";
import { KIND_NAME, LAB_NAME, type LabMission, type LabOverview } from "@/lib/admin-labs";
import { Stat, Toggle } from "./admin-nav";

export function LabsAdmin() {
  const [data, setData] = useState<LabOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(() => api<LabOverview>("/admin/labs").then(setData).catch((e) => setError((e as Error).message)), []);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function toggle(m: LabMission, active: boolean) {
    setBusy(m.slug);
    try { await api(`/admin/labs/missions/${m.slug}`, { method: "PATCH", body: { active } }); await load(); }
    catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  if (error) return <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>;
  if (!data) return <div className="h-64 animate-pulse rounded-xl bg-bg-1" />;
  const attempts = data.missions.reduce((n, m) => n + m.attempts, 0);
  const learners = Math.max(0, ...data.missions.map((m) => m.learners));
  const tasksDone = data.tasks.reduce((n, t) => n + t.learners_done, 0);

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Missions live" value={`${data.missions.filter((m) => m.active).length} / ${data.missions.length}`} />
        <Stat label="Mission submissions" value={attempts} />
        <Stat label="Most learners on one mission" value={learners} />
        <Stat label="Lab tasks completed" value={tasksDone} />
      </section>
      {(["web", "mobile"] as const).map((lab) => (
        <section key={lab} className="space-y-2">
          <h2 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">{LAB_NAME[lab]} missions</h2>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[720px] text-[13px]">
              <thead className="bg-bg-1 text-left text-[12px] text-fg-lo">
                <tr><th className="px-3 py-2 font-normal">Live</th><th className="px-3 py-2 font-normal">Mission</th><th className="px-3 py-2 font-normal">Type</th>
                  <th className="px-3 py-2 text-right font-normal">Submissions</th><th className="px-3 py-2 text-right font-normal">Learners</th>
                  <th className="px-3 py-2 text-right font-normal">Avg score</th><th className="px-3 py-2 text-right font-normal">100%</th><th /></tr>
              </thead>
              <tbody>
                {data.missions.filter((m) => m.lab === lab).map((m) => (
                  <tr key={m.slug} className="border-t border-line">
                    <td className="px-3 py-2"><Toggle on={m.active} busy={busy === m.slug || !m.seeded} onChange={(v) => toggle(m, v)} label={`${m.title} is live`} /></td>
                    <td className="px-3 py-2">
                      <p className="text-fg-hi">{m.title}</p>
                      <p className="font-mono text-[11px] text-fg-lo">{m.slug} · {m.xp} XP</p>
                    </td>
                    <td className="px-3 py-2"><span className="text-fg-mid">{KIND_NAME[m.kind]}</span> <Badge tone={DIFFICULTY_TONE[m.difficulty] ?? "neutral"}>{m.difficulty}</Badge></td>
                    <td className="px-3 py-2 text-right font-mono">{m.attempts}</td>
                    <td className="px-3 py-2 text-right font-mono">{m.learners}</td>
                    <td className="px-3 py-2 text-right font-mono">{m.avg_score === null ? "–" : `${m.avg_score}%`}</td>
                    <td className="px-3 py-2 text-right font-mono">{m.perfect}</td>
                    <td className="px-3 py-2 text-right"><Link href={`/admin/labs/${m.slug}`} className="inline-flex items-center gap-1 text-accent-hi hover:underline">Details <ArrowRight className="size-3.5" /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <section className="space-y-2">
        <h2 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">Guided tasks</h2>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[560px] text-[13px]">
            <thead className="bg-bg-1 text-left text-[12px] text-fg-lo">
              <tr><th className="px-3 py-2 font-normal">Lab</th><th className="px-3 py-2 font-normal">Task</th><th className="px-3 py-2 font-normal">Level</th>
                <th className="px-3 py-2 text-right font-normal">XP</th><th className="px-3 py-2 text-right font-normal">Learners done</th></tr>
            </thead>
            <tbody>
              {data.tasks.map((t) => (
                <tr key={t.lab + t.slug} className="border-t border-line">
                  <td className="px-3 py-2 text-fg-mid">{t.lab === "api" ? "API" : "Mobile (Appium)"}</td>
                  <td className="px-3 py-2 text-fg-hi">{t.title}</td>
                  <td className="px-3 py-2"><Badge tone={DIFFICULTY_TONE[t.level] ?? "neutral"}>{t.level}</Badge></td>
                  <td className="px-3 py-2 text-right font-mono">{t.xp}</td>
                  <td className="px-3 py-2 text-right font-mono">{t.learners_done}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[12.5px] text-fg-lo">Lab apps, planted bugs and tasks are defined in code (<code className="font-mono">backend/app/lab/</code>) with tests that reproduce every bug. Here you control which missions are live and see how learners do.</p>
      </section>
    </div>
  );
}

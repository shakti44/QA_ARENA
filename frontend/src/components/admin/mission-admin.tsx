"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { DIFFICULTY_TONE } from "@/lib/challenges";
import { KIND_NAME, LAB_NAME, type MissionAdminDetail } from "@/lib/admin-labs";
import { Stat, Toggle } from "./admin-nav";

export function MissionAdmin({ slug }: { slug: string }) {
  const [d, setD] = useState<MissionAdminDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const load = useCallback(() => api<MissionAdminDetail>(`/admin/labs/missions/${slug}`).then(setD).catch((e) => setError((e as Error).message)), [slug]);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function toggle(active: boolean) {
    setBusy(true);
    try { await api(`/admin/labs/missions/${slug}`, { method: "PATCH", body: { active } }); await load(); }
    catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  if (error) return <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>;
  if (!d) return <div className="h-64 animate-pulse rounded-xl bg-bg-1" />;
  const learners = Math.max(d.learners, 1);

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/labs" className="inline-flex items-center gap-1 text-[13px] text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-3.5" /> All labs</Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[12.5px] text-fg-lo">{LAB_NAME[d.lab]} · {KIND_NAME[d.kind]} · {d.xp} XP</p>
            <h2 className="mt-1 text-2xl font-semibold text-fg-hi">{d.title}</h2>
            <p className="mt-1 max-w-2xl text-fg-mid">{d.summary}</p>
          </div>
          <label className="flex items-center gap-2 text-[13px] text-fg-mid">
            <Toggle on={d.active} busy={busy} onChange={toggle} label="Mission is live" /> {d.active ? "Live for learners" : "Hidden from learners"}
          </label>
        </div>
        <div className="mt-2"><Badge tone={DIFFICULTY_TONE[d.difficulty] ?? "neutral"}>{d.difficulty}</Badge></div>
      </div>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Submissions" value={d.attempts} />
        <Stat label="Learners" value={d.learners} />
        <Stat label="Average score" value={d.avg_score === null ? "–" : `${d.avg_score}%`} />
        <Stat label="Reached 100%" value={d.perfect} />
      </section>

      {d.bugs && (
        <section className="space-y-2">
          <h3 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">Planted bugs: who found them</h3>
          <div className="divide-y divide-line rounded-xl border border-line">
            {d.bugs.map((b) => (
              <div key={b.key} className="grid gap-2 p-3 md:grid-cols-[1fr_220px] md:items-center">
                <div>
                  <p className="text-[13.5px] text-fg-hi">{b.title}</p>
                  <p className="font-mono text-[11px] text-fg-lo">{b.key} · {b.severity} · {b.areas.join(", ")}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full bg-bg-3"><div className="h-full rounded-full bg-accent" style={{ width: `${d.learners ? (100 * b.found_by) / learners : 0}%` }} /></div>
                  <span className="w-20 text-right font-mono text-[12px] text-fg-mid">{b.found_by} / {d.learners}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[12.5px] text-fg-lo">{d.unmatched_reports ?? 0} report(s) didn&apos;t match a planted bug. Read them below: they may point to a real gap in the app or the matching rules.</p>
        </section>
      )}
      {d.targets && (
        <section className="space-y-2">
          <h3 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">Targets (last 40 submissions)</h3>
          <div className="divide-y divide-line rounded-xl border border-line">
            {d.targets.map((t) => (
              <div key={t.key} className="flex items-center justify-between gap-3 p-3 text-[13.5px]">
                <div><p className="text-fg-hi">{t.label}</p><p className="font-mono text-[11px] text-fg-lo">{t.scene} · {t.element} · {t.points} pts</p></div>
                <span className="font-mono text-[12px] text-fg-mid">{t.correct_in_recent} correct</span>
              </div>
            ))}
          </div>
        </section>
      )}
      {d.coverage && (
        <section className="space-y-2">
          <h3 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">What the rubric checks</h3>
          <ul className="list-disc space-y-1 pl-5 text-[13.5px] text-fg-mid">{d.coverage.map((c) => <li key={c.key}>{c.label} ({c.points} pts)</li>)}</ul>
        </section>
      )}

      <section className="space-y-2">
        <h3 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">Recent submissions</h3>
        {d.submissions.length === 0 ? <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-fg-lo">No submissions yet.</p> : (
          <div className="divide-y divide-line rounded-xl border border-line">
            {d.submissions.map((s) => (
              <div key={s.id}>
                <button onClick={() => setOpen(open === s.id ? null : s.id)} aria-expanded={open === s.id}
                  className="flex w-full items-center gap-3 p-3 text-left text-[13.5px] hover:bg-bg-1">
                  <span className="text-fg-hi">@{s.user}</span>
                  <span className="text-fg-lo">{new Date(s.created_at).toLocaleString()}</span>
                  <span className="ml-auto font-mono text-fg-mid">{s.score}% · +{s.xp_awarded} XP</span>
                </button>
                {open === s.id && (
                  <div className="space-y-3 border-t border-line bg-bg-1/50 p-3">
                    {s.reports.map((r, i) => (
                      <div key={i} className="rounded-lg border border-line p-3 text-[13px]">
                        <p className="flex items-center gap-2 font-medium text-fg-hi">
                          {r.matched_bug ? <Check className="size-4 text-accent" /> : <X className="size-4 text-rose-400" />} {r.title}
                        </p>
                        <p className="mt-1 text-[12px] text-fg-lo">{r.area} · {r.category} · {r.severity} / {r.priority}{r.matched_bug ? ` · matched ${r.matched_bug}, quality ${r.quality}` : " · no match"}</p>
                        <pre className="mt-2 whitespace-pre-wrap font-sans text-fg-mid">{r.steps}</pre>
                        <p className="mt-2 text-fg-mid"><span className="text-fg-lo">Expected:</span> {r.expected}</p>
                        <p className="text-fg-mid"><span className="text-fg-lo">Actual:</span> {r.actual}</p>
                      </div>
                    ))}
                    {s.rows.length > 0 && <pre className="overflow-x-auto rounded-lg bg-bg-0 p-3 font-mono text-[12px] text-fg-mid">{JSON.stringify(s.rows, null, 2)}</pre>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Award, BookOpen, CheckCircle2, Clock, Loader2, Lock, Play, RotateCcw } from "lucide-react";
import { SignInPrompt } from "@/components/progress/progress-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { ApiError } from "@/lib/api";
import { getCertificates, startAttempt, type Rules, type TrackCert } from "@/lib/certificates";
import { cn } from "@/lib/utils";

export function CertificateHub() {
  const { status } = useAccount();
  const router = useRouter();
  const [data, setData] = useState<{ tracks: TrackCert[]; rules: Rules } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "signed-in") return;
    getCertificates().then(setData).catch(() => setError("Couldn't load your certificates. Is the API running?"));
  }, [status]);

  if (status === "signed-out" || status === "disabled") return <SignInPrompt what="your certificates" />;
  if (error) return <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>;
  if (!data) return <div className="h-96 animate-pulse rounded-xl bg-bg-1" />;

  async function begin(t: TrackCert) {
    if (t.attempt_id) return router.push(`/certificates/assessment/${t.attempt_id}`);
    setBusy(t.track); setError(null);
    try { const a = await startAttempt(t.track); router.push(`/certificates/assessment/${a.id}`); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Couldn't start the assessment."); setBusy(null); }
  }

  const { rules } = data;
  const earned = data.tracks.filter((t) => t.certificate);
  return (
    <div className="space-y-6">
      <section className="grid gap-3 rounded-xl border border-line bg-bg-1 p-5 text-[13.5px] text-fg-mid sm:grid-cols-3">
        <p><b className="block text-fg-hi">1. Finish the track</b>Complete every lesson in it.</p>
        <p><b className="block text-fg-hi">2. Pass the assessment</b>{rules.questions} questions, {rules.minutes} minutes, {rules.pass_mark}% to pass. One try every {rules.cooldown_hours} hours.</p>
        <p><b className="block text-fg-hi">3. Share it</b>A public page anyone can verify, ready to add to LinkedIn.</p>
      </section>
      {earned.length > 0 && <p className="text-[13px] text-fg-mid"><Award className="mr-1 inline size-4 text-accent" />You hold {earned.length} certificate{earned.length === 1 ? "" : "s"}.</p>}

      <ul className="grid gap-3 md:grid-cols-2">
        {data.tracks.map((t) => {
          const pct = t.lessons_total ? Math.round((100 * t.lessons_done) / t.lessons_total) : 0;
          const ready = t.lessons_total > 0 && t.lessons_done === t.lessons_total;
          return (
            <li key={t.track} className={cn("flex flex-col gap-3 rounded-xl border bg-bg-1 p-5", t.certificate ? "border-accent/40" : "border-line")}>
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="font-medium text-fg-hi">{t.title}</h2>
                  <p className="text-[12px] text-fg-lo">{t.level} · {t.lessons_total} lessons</p>
                </div>
                {t.certificate ? <Badge tone="accent">Certified</Badge> : ready ? <Badge tone="info">Ready</Badge> : null}
              </div>
              <div>
                <div className="flex justify-between text-[12px] text-fg-lo"><span>Lessons</span><span className="font-mono">{t.lessons_done}/{t.lessons_total}</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-bg-3"><div className="h-full rounded-full bg-accent/70" style={{ width: `${pct}%` }} /></div>
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                {t.certificate ? (
                  <>
                    <Button size="sm" asChild><Link href={`/certificate/${t.certificate.code}`}><Award /> View certificate</Link></Button>
                    <span className="text-[12px] text-fg-lo">Scored {t.certificate.score}%</span>
                  </>
                ) : !ready ? (
                  <Button size="sm" variant="secondary" asChild><Link href={`/learn/${t.track}`}><BookOpen /> Continue the track</Link></Button>
                ) : t.retry_at && !t.attempt_id ? (
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] text-fg-mid"><Clock className="size-3.5" /> Last try {t.last_score}%. Retake from {new Date(t.retry_at).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}</span>
                ) : (
                  <Button size="sm" onClick={() => begin(t)} disabled={busy !== null}>
                    {busy === t.track ? <Loader2 className="animate-spin" /> : t.attempt_id ? <RotateCcw /> : <Play />} {t.attempt_id ? "Resume the assessment" : "Take the assessment"}
                  </Button>
                )}
                {!t.certificate && !ready && <span className="inline-flex items-center gap-1 text-[12px] text-fg-lo"><Lock className="size-3" /> Assessment unlocks at 100%</span>}
                {t.last_score !== null && !t.certificate && !t.retry_at && <span className="text-[12px] text-fg-lo">Last try {t.last_score}%</span>}
                {t.certificate && <CheckCircle2 className="ml-auto size-4 text-accent" />}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

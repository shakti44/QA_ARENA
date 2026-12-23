import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2, ChevronRight, Circle, Clock, Mic, Target, Users } from "lucide-react";
import { Badge, DifficultyBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/category-icon";
import { DoneTick, ProgressBar } from "@/components/lesson/progress";
import { ResumeButton } from "@/components/lesson/resume-button";
import { getTrack, outlineData, stages, trackStats, tracks } from "@/content/curriculum";
import { getMcqCategory, mcqsIn } from "@/content/question-bank";

export function generateStaticParams() {
  return tracks.map((t) => ({ track: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[track]">): Promise<Metadata> {
  const { track } = await params;
  return { title: getTrack(track)?.title ?? "Track" };
}

export default function TrackPage({ params }: PageProps<"/learn/[track]">) {
  // URL data is read inside Suspense so the route keeps a shared, instantly-navigable shell.
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TrackPageContent params={params} />
    </Suspense>
  );
}

async function TrackPageContent({ params }: Pick<PageProps<"/learn/[track]">, "params">) {
  const { track: slug } = await params;
  const track = getTrack(slug);
  if (!track) notFound();
  const st = trackStats(track);
  const outline = outlineData(track);
  const written = outline.modules.flatMap((m) => m.lessons).filter((l) => l.written);
  const keys = written.map((l) => `${track.slug}/${l.slug}`);
  const stage = stages.find((s) => s.n === track.stage)!;
  const practice = track.practiceCategory ? getMcqCategory(track.practiceCategory) : undefined;
  const practiceCount = practice ? mcqsIn(practice.slug).length : 0;
  const intro = track.intro;

  return (
    <div className="mx-auto max-w-4xl">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1 text-[13px] text-fg-lo">
        <Link href="/learn" className="inline-flex items-center gap-1.5 hover:text-fg-hi"><ArrowLeft className="size-4" /> Learning hub</Link>
        <ChevronRight className="size-3.5" />
        <span className="text-fg-mid">Level {stage.n}: {stage.title}</span>
      </nav>

      <header className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-gradient-to-br from-accent/12 via-bg-1 to-bg-1 p-6 md:p-8">
        <div className="flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-xl border border-accent/30 bg-bg-0/60 text-accent-hi">
            <CategoryIcon name={track.icon} className="size-7" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Level {stage.n} · {stage.title}</Badge>
              <DifficultyBadge level={track.level} />
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{track.title}</h1>
            <p className="mt-1 text-fg-mid">{track.summary}</p>
          </div>
        </div>
        <p className="mt-5 text-sm text-fg-lo">{track.modules.length} modules · {st.total} lessons · about {Math.round(st.minutes / 60)} hours of reading, plus practice</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <ResumeButton track={track.slug} lessons={written} />
          {practice && practiceCount > 0 && (
            <Button asChild variant="secondary"><Link href={`/interview/${practice.slug}`}><Mic /> Practise {practiceCount} interview questions</Link></Button>
          )}
        </div>
        {keys.length > 0 && <ProgressBar keys={keys} className="mt-6 max-w-sm" />}
      </header>

      {intro && (
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <section className="rounded-[var(--radius-card)] border border-line bg-bg-1 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><Users className="size-4 text-accent-hi" /> Who this course is for</h2>
            <p className="mt-2 text-sm text-fg-mid">{intro.forWho}</p>
          </section>
          <section className="rounded-[var(--radius-card)] border border-line bg-bg-1 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><CheckCircle2 className="size-4 text-accent-hi" /> Before you start</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-fg-mid">
              {intro.before.map((b) => (
                <li key={b.text} className="flex gap-2">
                  <span className="text-accent">→</span>
                  {b.track ? <Link href={`/learn/${b.track}`} className="text-accent-hi hover:underline">{b.text}</Link> : <span>{b.text}</span>}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-[var(--radius-card)] border border-line bg-bg-1 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><Target className="size-4 text-accent-hi" /> By the end you can</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-fg-mid">
              {intro.outcomes.map((o) => <li key={o} className="flex gap-2"><span className="text-accent">→</span><span>{o}</span></li>)}
            </ul>
          </section>
        </div>
      )}

      <h2 className="mt-10 mb-4 text-xl font-semibold">Course contents</h2>
      <p className="-mt-2 mb-5 text-sm text-fg-lo">Go in order: each lesson builds on the ones before it.</p>
      <div className="space-y-4">
        {outline.modules.map((m, mi) => {
          const mod = track.modules[mi];
          return (
            <section key={m.slug} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-bg-1">
              <div className="border-b border-line px-5 py-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-fg-lo">Module {mi + 1} · lessons {m.lessons[0]?.n}–{m.lessons.at(-1)?.n}</p>
                <h3 className="mt-0.5 font-medium">{m.title}</h3>
                <p className="text-sm text-fg-lo">{mod.summary}</p>
              </div>
              <ol>
                {m.lessons.map((l, li) => {
                  const minutes = mod.lessons[li].lesson?.minutes;
                  const inner = (
                    <>
                      <span className="w-7 text-right font-mono text-xs tabular-nums text-fg-lo">{l.n}</span>
                      <span className="flex-1">{l.title}</span>
                      {l.written
                        ? <span className="flex items-center gap-3 text-xs text-fg-lo"><Clock className="size-3.5" />{minutes} min<DoneTick id={`${track.slug}/${l.slug}`} fallback={<Circle className="size-4 text-fg-lo/50" />} /></span>
                        : <span className="font-mono text-[10px] uppercase tracking-wider text-fg-lo/70">coming soon</span>}
                    </>
                  );
                  return (
                    <li key={l.slug} className="border-b border-line/60 last:border-0">
                      {l.written
                        ? <Link href={`/learn/${track.slug}/${l.slug}`} className="flex items-center gap-3 px-5 py-3 text-sm text-fg-hi transition-colors hover:bg-bg-2">{inner}</Link>
                        : <div className="flex items-center gap-3 px-5 py-3 text-sm text-fg-lo">{inner}</div>}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

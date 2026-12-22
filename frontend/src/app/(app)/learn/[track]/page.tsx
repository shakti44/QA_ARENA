import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Circle, Clock, Mic } from "lucide-react";
import { Badge, DifficultyBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/category-icon";
import { DoneTick, ProgressBar } from "@/components/lesson/progress";
import { flatLessons, getTrack, stages, trackStats, tracks } from "@/content/curriculum";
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
  const written = flatLessons(track).filter((l) => l.lesson);
  const keys = written.map((l) => `${track.slug}/${l.slug}`);
  const stage = stages.find((s) => s.n === track.stage)!;
  const practice = track.practiceCategory ? getMcqCategory(track.practiceCategory) : undefined;
  const practiceCount = practice ? mcqsIn(practice.slug).length : 0;

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/learn" className="mb-6 inline-flex items-center gap-1.5 text-sm text-fg-lo hover:text-fg-hi">
        <ArrowLeft className="size-4" /> Roadmap
      </Link>
      <header className="mb-10">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-bg-1 text-accent-hi">
            <CategoryIcon name={track.icon} className="size-6" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Level {stage.n} · {stage.title}</Badge>
              <DifficultyBadge level={track.level} />
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{track.title}</h1>
            <p className="mt-1 text-fg-mid">{track.summary}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {written[0] && (
            <Button asChild><Link href={`/learn/${track.slug}/${written[0].slug}`}>Start learning <ArrowRight /></Link></Button>
          )}
          {practice && practiceCount > 0 && (
            <Button asChild variant="secondary"><Link href={`/interview/${practice.slug}`}><Mic /> Practise {practiceCount} interview questions</Link></Button>
          )}
          <span className="text-sm text-fg-lo">{track.modules.length} modules · {st.total} lessons{st.minutes ? ` · ~${st.minutes} min written so far` : ""}</span>
        </div>
        {keys.length > 0 && <ProgressBar keys={keys} className="mt-6 max-w-sm" />}
      </header>

      <div className="space-y-4">
        {track.modules.map((m, mi) => (
          <section key={m.slug} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-bg-1">
            <div className="border-b border-line px-5 py-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-fg-lo">Module {mi + 1}</p>
              <h2 className="mt-0.5 font-medium">{m.title}</h2>
              <p className="text-sm text-fg-lo">{m.summary}</p>
            </div>
            <ol>
              {m.lessons.map((l, li) => {
                const inner = (
                  <>
                    <span className="w-6 font-mono text-xs text-fg-lo">{mi + 1}.{li + 1}</span>
                    <span className="flex-1">{l.title}</span>
                    {l.lesson
                      ? <span className="flex items-center gap-3 text-xs text-fg-lo"><Clock className="size-3.5" />{l.lesson.minutes} min<DoneTick id={`${track.slug}/${l.slug}`} fallback={<Circle className="size-4 text-fg-lo/50" />} /></span>
                      : <span className="font-mono text-[10px] uppercase tracking-wider text-fg-lo/70">coming soon</span>}
                  </>
                );
                return (
                  <li key={l.slug} className="border-b border-line/60 last:border-0">
                    {l.lesson
                      ? <Link href={`/learn/${track.slug}/${l.slug}`} className="flex items-center gap-3 px-5 py-3 text-sm text-fg-hi transition-colors hover:bg-bg-2">{inner}</Link>
                      : <div className="flex items-center gap-3 px-5 py-3 text-sm text-fg-lo">{inner}</div>}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}

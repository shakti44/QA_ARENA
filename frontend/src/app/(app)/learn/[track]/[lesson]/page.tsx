import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Clock, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LessonBody } from "@/components/lesson/lesson-body";
import { PracticeList } from "@/components/lesson/practice-list";
import { Quiz } from "@/components/lesson/quiz";
import { shuffleChoices } from "@/content/shuffle";
import { CompleteButton } from "@/components/lesson/complete-button";
import { DoneTick } from "@/components/lesson/progress";
import { RichText } from "@/components/lesson/rich-text";
import { findLesson, flatLessons, tracks } from "@/content/curriculum";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return tracks.flatMap((t) => flatLessons(t).filter((l) => l.lesson).map((l) => ({ track: t.slug, lesson: l.slug })));
}

export async function generateMetadata({ params }: PageProps<"/learn/[track]/[lesson]">): Promise<Metadata> {
  const { track, lesson } = await params;
  return { title: findLesson(track, lesson)?.lesson.title ?? "Lesson" };
}

export default function LessonPage({ params }: PageProps<"/learn/[track]/[lesson]">) {
  // URL data is read inside Suspense so the route keeps a shared, instantly-navigable shell.
  return (
    <Suspense fallback={<PageSkeleton withSidebar />}>
      <LessonPageContent params={params} />
    </Suspense>
  );
}

async function LessonPageContent({ params }: Pick<PageProps<"/learn/[track]/[lesson]">, "params">) {
  const { track: tSlug, lesson: lSlug } = await params;
  const found = findLesson(tSlug, lSlug);
  if (!found) notFound();
  const { track, ref, lesson, prev, next } = found;
  const id = `${track.slug}/${lesson.slug}`;

  return (
    <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[250px_1fr]">
      {/* Outline */}
      <aside className="hidden lg:sticky lg:top-22 lg:block lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto">
        <Link href={`/learn/${track.slug}`} className="mb-4 flex items-center gap-1.5 text-sm text-fg-lo hover:text-fg-hi">
          <ArrowLeft className="size-4" /> {track.title}
        </Link>
        {track.modules.map((m) => (
          <div key={m.slug} className="mb-4">
            <p className="mb-1 px-2 font-mono text-[10px] uppercase tracking-wider text-fg-lo">{m.title}</p>
            {m.lessons.map((l) =>
              l.lesson ? (
                <Link key={l.slug} href={`/learn/${track.slug}/${l.slug}`}
                  className={cn("flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] transition-colors",
                    l.slug === lesson.slug ? "bg-accent/10 text-accent-hi" : "text-fg-mid hover:bg-bg-2 hover:text-fg-hi")}>
                  <span className="flex-1">{l.title}</span>
                  <DoneTick id={`${track.slug}/${l.slug}`} fallback={null} />
                </Link>
              ) : (
                <div key={l.slug} className="px-2 py-1.5 text-[13px] text-fg-lo/60">{l.title}</div>
              ),
            )}
          </div>
        ))}
      </aside>

      {/* Lesson */}
      <article className="min-w-0 max-w-[720px]">
        <Link href={`/learn/${track.slug}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-fg-lo hover:text-fg-hi lg:hidden">
          <ArrowLeft className="size-4" /> {track.title}
        </Link>
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">{ref.module.title}</p>
        <h1 className="mt-2 text-3xl leading-tight font-semibold tracking-tight text-balance">{lesson.title}</h1>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-fg-lo"><Clock className="size-4" /> {lesson.minutes} min read</p>

        <div className="mt-8 rounded-[var(--radius-card)] border border-line bg-bg-1 p-5">
          <p className="flex items-center gap-2 text-sm font-medium"><Target className="size-4 text-accent-hi" /> By the end of this lesson you can</p>
          <ul className="mt-3 space-y-1.5 text-sm text-fg-mid">
            {lesson.objectives.map((o) => <li key={o} className="flex gap-2"><span className="text-accent">→</span><RichText text={o} /></li>)}
          </ul>
        </div>

        <div className="mt-10"><LessonBody blocks={lesson.blocks} /></div>

        <section className="mt-12 rounded-[var(--radius-card)] border border-accent/25 bg-accent/5 p-5">
          <h2 className="font-semibold">Key points</h2>
          <ul className="mt-3 space-y-2 text-[15px] text-fg-mid">
            {lesson.keyPoints.map((k) => <li key={k} className="flex gap-2"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" /><span><RichText text={k} /></span></li>)}
          </ul>
        </section>

        {lesson.practice && lesson.practice.length > 0 && <div className="mt-12"><PracticeList items={lesson.practice} /></div>}
        <div className="mt-12"><Quiz questions={lesson.quiz.map((q, i) => shuffleChoices(q, `${track.slug}/${lesson.slug}/${i}`))} /></div>

        <footer className="mt-12 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <CompleteButton id={id} />
          <div className="flex min-w-0 gap-2">
            {prev && <Button asChild variant="ghost" className="shrink-0"><Link href={`/learn/${track.slug}/${prev.slug}`}><ArrowLeft /> Previous</Link></Button>}
            {next
              ? <Button asChild variant="secondary" className="min-w-0"><Link href={`/learn/${track.slug}/${next.slug}`} title={next.title}><span className="truncate">Next: {next.title}</span> <ArrowRight /></Link></Button>
              : <Button asChild variant="secondary"><Link href={`/learn/${track.slug}`}>Back to track</Link></Button>}
          </div>
        </footer>
      </article>
    </div>
  );
}

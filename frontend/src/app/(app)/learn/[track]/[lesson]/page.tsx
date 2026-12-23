import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ChevronRight, Clock, Target } from "lucide-react";
import { LessonBody } from "@/components/lesson/lesson-body";
import { PracticeList } from "@/components/lesson/practice-list";
import { Quiz } from "@/components/lesson/quiz";
import { shuffleChoices } from "@/content/shuffle";
import { CompleteButton } from "@/components/lesson/complete-button";
import { RichText } from "@/components/lesson/rich-text";
import { LessonOutline, LessonOutlineDrawer } from "@/components/lesson/lesson-outline";
import { findLesson, flatLessons, outlineData, tracks } from "@/content/curriculum";

export function generateStaticParams() {
  return tracks.flatMap((t) => flatLessons(t).filter((l) => l.lesson).map((l) => ({ track: t.slug, lesson: l.slug })));
}

export async function generateMetadata({ params }: PageProps<"/learn/[track]/[lesson]">): Promise<Metadata> {
  const { track, lesson } = await params;
  const found = findLesson(track, lesson);
  return { title: found ? `${found.lesson.title} · ${found.track.title}` : "Lesson" };
}

export default function LessonPage({ params }: PageProps<"/learn/[track]/[lesson]">) {
  // URL data is read inside Suspense so the route keeps a shared, instantly-navigable shell.
  return (
    <Suspense fallback={<PageSkeleton withSidebar />}>
      <LessonPageContent params={params} />
    </Suspense>
  );
}

type Step = { slug: string; title: string } | undefined;

function StepLinks({ track, prev, next, compact }: { track: string; prev: Step; next: Step; compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {prev
          ? <Link href={`/learn/${track}/${prev.slug}`} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-3 text-[13px] text-fg-mid hover:bg-bg-2 hover:text-fg-hi"><ArrowLeft className="size-3.5" /> Previous</Link>
          : <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line/50 px-3 text-[13px] text-fg-lo/50"><ArrowLeft className="size-3.5" /> Previous</span>}
        {next
          ? <Link href={`/learn/${track}/${next.slug}`} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-accent px-3 text-[13px] font-medium text-bg-0 hover:bg-accent-hi">Next <ArrowRight className="size-3.5" /></Link>
          : <Link href={`/learn/${track}`} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-3 text-[13px] text-fg-mid hover:bg-bg-2">Course home</Link>}
      </div>
    );
  }
  return (
    <nav aria-label="Lesson navigation" className="grid gap-3 sm:grid-cols-2">
      {prev ? (
        <Link href={`/learn/${track}/${prev.slug}`} className="group rounded-[var(--radius-card)] border border-line bg-bg-1 p-4 transition-colors hover:border-line-strong hover:bg-bg-2">
          <span className="flex items-center gap-1.5 text-xs text-fg-lo"><ArrowLeft className="size-3.5" /> Previous lesson</span>
          <span className="mt-1 block font-medium text-fg-hi">{prev.title}</span>
        </Link>
      ) : <div className="hidden sm:block" />}
      {next ? (
        <Link href={`/learn/${track}/${next.slug}`} className="group rounded-[var(--radius-card)] border border-accent/40 bg-accent/5 p-4 text-right transition-colors hover:bg-accent/10">
          <span className="flex items-center justify-end gap-1.5 text-xs text-accent-hi">Next lesson <ArrowRight className="size-3.5" /></span>
          <span className="mt-1 block font-medium text-fg-hi">{next.title}</span>
        </Link>
      ) : (
        <Link href={`/learn/${track}`} className="rounded-[var(--radius-card)] border border-accent/40 bg-accent/5 p-4 text-right hover:bg-accent/10">
          <span className="text-xs text-accent-hi">You&rsquo;ve reached the end of this course</span>
          <span className="mt-1 block font-medium text-fg-hi">Back to course home</span>
        </Link>
      )}
    </nav>
  );
}

async function LessonPageContent({ params }: Pick<PageProps<"/learn/[track]/[lesson]">, "params">) {
  const { track: tSlug, lesson: lSlug } = await params;
  const found = findLesson(tSlug, lSlug);
  if (!found) notFound();
  const { track, ref, lesson, prev, next } = found;
  const id = `${track.slug}/${lesson.slug}`;
  const outline = outlineData(track);
  const position = outline.modules.flatMap((m) => m.lessons).find((l) => l.slug === lesson.slug)?.n;

  return (
    <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[280px_1fr]">
      <LessonOutline data={outline} current={lesson.slug} />

      <article className="min-w-0 max-w-[760px]">
        <LessonOutlineDrawer data={outline} current={lesson.slug} position={position} />

        <nav aria-label="Breadcrumb" className="mt-4 flex flex-wrap items-center gap-1 text-[13px] text-fg-lo lg:mt-0">
          <Link href="/learn" className="hover:text-fg-hi">Learning hub</Link>
          <ChevronRight className="size-3.5" />
          <Link href={`/learn/${track.slug}`} className="hover:text-fg-hi">{track.title}</Link>
          <ChevronRight className="size-3.5" />
          <span className="text-fg-mid">{ref.module.title}</span>
        </nav>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">Lesson {position} of {outline.total}</p>
          <StepLinks track={track.slug} prev={prev} next={next} compact />
        </div>
        <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance">{lesson.title}</h1>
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

        <footer className="mt-12 space-y-6 border-t border-line pt-8">
          <CompleteButton id={id} />
          <StepLinks track={track.slug} prev={prev} next={next} />
        </footer>
      </article>
    </div>
  );
}

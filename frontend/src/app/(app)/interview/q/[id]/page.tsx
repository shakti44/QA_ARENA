import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { SingleQuestion } from "@/components/interview/single-question";
import { getMcq, getMcqCategory, lessonLinks, mcqCategories, mcqs, mcqsIn, toView } from "@/content/question-bank";
import { RemoteQuestion } from "@/components/interview/remote-question";

export function generateStaticParams() {
  return mcqs.map((q) => ({ id: q.id }));
}

export async function generateMetadata({ params }: PageProps<"/interview/q/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getMcq(decodeURIComponent(id))?.q ?? "Question" };
}

export default function QuestionPage({ params }: PageProps<"/interview/q/[id]">) {
  // URL data is read inside Suspense so the route keeps a shared, instantly-navigable shell.
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QuestionPageContent params={params} />
    </Suspense>
  );
}

async function QuestionPageContent({ params }: Pick<PageProps<"/interview/q/[id]">, "params">) {
  const { id } = await params;
  const qid = decodeURIComponent(id);
  const q = getMcq(qid);
  if (!q) {
    if (!qid.startsWith("ref-")) notFound();
    return <RemoteQuestion id={qid} lessons={lessonLinks()} categoryNames={Object.fromEntries(mcqCategories.map((c) => [c.slug, c.name]))} />;
  }
  const cat = getMcqCategory(q.category)!;
  const siblings = mcqsIn(q.category);
  const idx = siblings.findIndex((s) => s.id === q.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/interview/${cat.slug}`} className="mb-6 inline-flex items-center gap-1.5 text-sm text-fg-lo hover:text-fg-hi">
        <ArrowLeft className="size-4" /> {cat.name}
      </Link>
      <SingleQuestion q={toView(q)} />
      <nav className="mt-12 flex justify-between gap-4 border-t border-line pt-6 text-sm">
        {prev ? <Link href={`/interview/q/${prev.id}`} className="flex max-w-[45%] items-center gap-2 text-fg-mid hover:text-fg-hi"><ChevronLeft className="size-4 shrink-0" /><span className="truncate">{prev.q}</span></Link> : <span />}
        {next ? <Link href={`/interview/q/${next.id}`} className="flex max-w-[45%] items-center gap-2 text-right text-fg-mid hover:text-fg-hi"><span className="truncate">{next.q}</span><ChevronRight className="size-4 shrink-0" /></Link> : <span />}
      </nav>
    </div>
  );
}

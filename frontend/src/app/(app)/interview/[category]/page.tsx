import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { QuizRunner } from "@/components/interview/quiz-runner";
import { getMcqCategory, lessonLinks, mcqCategories, mcqsIn, toView } from "@/content/question-bank";

export function generateStaticParams() {
  return mcqCategories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/interview/[category]">): Promise<Metadata> {
  const { category } = await params;
  return { title: getMcqCategory(category)?.name ?? "Category" };
}

export default function CategoryPage({ params }: PageProps<"/interview/[category]">) {
  // URL data is read inside Suspense so the route keeps a shared, instantly-navigable shell.
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CategoryPageContent params={params} />
    </Suspense>
  );
}

async function CategoryPageContent({ params }: Pick<PageProps<"/interview/[category]">, "params">) {
  const { category } = await params;
  const cat = getMcqCategory(category);
  if (!cat) notFound();
  const questions = mcqsIn(cat.slug).map(toView);

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/interview" className="mb-6 inline-flex items-center gap-1.5 text-sm text-fg-lo hover:text-fg-hi">
        <ArrowLeft className="size-4" /> Interview practice
      </Link>
      <header className="mb-8 flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-bg-1 text-accent-hi">
          <CategoryIcon name={cat.icon} className="size-6" />
        </span>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{cat.name}</h1>
          <p className="mt-1 text-fg-mid">{cat.blurb} {questions.length} multiple-choice questions.</p>
        </div>
      </header>
      <QuizRunner questions={questions} category={cat.slug} lessons={lessonLinks()} />
    </div>
  );
}

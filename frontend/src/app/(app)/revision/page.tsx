import type { Metadata } from "next";
import { RevisionView } from "@/components/revision/revision-view";
import { lessonLinks } from "@/content/question-bank";

export const metadata: Metadata = { title: "Smart revision" };

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Smart revision</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi">Remember what you practised</h1>
      <p className="mt-2 max-w-2xl text-fg-mid">Questions you&apos;ve answered or bookmarked come back just before you&apos;re likely to forget them. A few minutes a day keeps them fresh for the interview.</p>
      <div className="mt-8"><RevisionView lessons={lessonLinks()} /></div>
    </div>
  );
}

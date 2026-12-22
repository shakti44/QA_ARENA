import type { Metadata } from "next";
import { Suspense } from "react";
import { ChallengeIde } from "@/components/challenges/challenge-ide";

export const metadata: Metadata = { title: "Challenge" };

export default function Page({ params }: PageProps<"/challenges/[slug]">) {
  return (
    <div className="-mx-4 -mt-8 -mb-24 md:-mx-8 lg:-mb-12">
      <Suspense fallback={<div className="h-[calc(100dvh-3.5rem)] animate-pulse bg-bg-1" />}>
        {params.then(({ slug }) => <ChallengeIde slug={slug} />)}
      </Suspense>
    </div>
  );
}

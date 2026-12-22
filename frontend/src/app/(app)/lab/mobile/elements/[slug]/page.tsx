import type { Metadata } from "next";
import { Suspense } from "react";
import { ElementPage } from "@/components/lab/mobile/element-playground";

export const metadata: Metadata = { title: "Element playground · Mobile Testing Lab" };

export default function Page({ params }: PageProps<"/lab/mobile/elements/[slug]">) {
  return (
    <div className="-mx-4 -mt-8 -mb-24 md:-mx-8 lg:-mb-12">
      <Suspense fallback={<div className="h-[calc(100dvh-3.5rem)] animate-pulse bg-bg-1" />}>
        {params.then(({ slug }) => <ElementPage slug={slug} />)}
      </Suspense>
    </div>
  );
}

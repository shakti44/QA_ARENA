import type { Metadata } from "next";
import { Suspense } from "react";
import { MobileMission } from "@/components/lab/mobile/mobile-mission";

export const metadata: Metadata = { title: "Mobile Testing Lab" };

export default function Page({ params }: PageProps<"/lab/mobile/[slug]">) {
  return (
    <div className="-mx-4 -mt-8 -mb-24 md:-mx-8 lg:-mb-12">
      <Suspense fallback={<div className="h-[calc(100dvh-3.5rem)] animate-pulse bg-bg-1" />}>
        {params.then(({ slug }) => <MobileMission slug={slug} />)}
      </Suspense>
    </div>
  );
}

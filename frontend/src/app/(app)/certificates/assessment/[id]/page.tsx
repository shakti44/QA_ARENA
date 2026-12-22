import type { Metadata } from "next";
import { Suspense } from "react";
import { Assessment } from "@/components/certificates/assessment";

export const metadata: Metadata = { title: "Certificate assessment" };

export default function Page({ params }: PageProps<"/certificates/assessment/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-bg-1" />}>
      {params.then(({ id }) => <Assessment id={Number(id)} />)}
    </Suspense>
  );
}

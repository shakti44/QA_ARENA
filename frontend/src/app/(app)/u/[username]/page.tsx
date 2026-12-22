import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicProfileView } from "@/components/account/public-profile";

export const metadata: Metadata = { title: "Skill profile" };

export default function Page({ params }: PageProps<"/u/[username]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-64 max-w-3xl animate-pulse rounded-xl bg-bg-1" />}>
      {params.then(({ username }) => <PublicProfileView username={decodeURIComponent(username)} />)}
    </Suspense>
  );
}

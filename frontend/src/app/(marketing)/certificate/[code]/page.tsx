import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Award, BadgeCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ShareActions } from "@/components/certificates/share-actions";
import { fetchCertificate } from "@/lib/certificates-server";

export async function generateMetadata({ params }: PageProps<"/certificate/[code]">): Promise<Metadata> {
  const c = await fetchCertificate((await params).code);
  if (!c) return { title: "Certificate not found" };
  const title = `${c.holder_name}: ${c.track_title} certificate`;
  const description = `${c.holder_name} completed ${c.lessons} lessons in ${c.track_title} and passed the timed final assessment on QA Arena with ${c.score}%.`;
  return { title, description, openGraph: { title, description, type: "article" }, twitter: { card: "summary", title, description } };
}

async function CertificateView({ code }: { code: string }) {
  const c = await fetchCertificate(code);
  if (!c) notFound();
  const issued = new Date(c.issued_at);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 print:py-0">
      <article className="relative overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-bg-1 via-bg-1 to-accent/10 p-8 text-center shadow-2xl md:p-14 print:border-black print:bg-white print:text-black print:shadow-none">
        <div className="pointer-events-none absolute inset-3 rounded-xl border border-line/60 print:border-black/30" />
        <div className="relative space-y-6">
          <div className="flex justify-center"><Logo /></div>
          <p className="font-mono text-[12px] uppercase tracking-[0.3em] text-accent">Certificate of achievement</p>
          <div>
            <p className="text-[14px] text-fg-mid print:text-black">This certifies that</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi md:text-4xl print:text-black">{c.holder_name}</h1>
          </div>
          <p className="mx-auto max-w-xl text-[15px] leading-7 text-fg-mid print:text-black">
            completed all {c.lessons} lessons of <b className="text-fg-hi print:text-black">{c.track_title}</b> and passed its timed final assessment
            ({c.assessment.questions} questions in {c.assessment.minutes} minutes) with a score of <b className="text-fg-hi print:text-black">{c.score}%</b>.
          </p>
          <Award className="mx-auto size-12 text-accent" strokeWidth={1.5} />
          <dl className="mx-auto grid max-w-md grid-cols-3 gap-4 text-[12px]">
            <div><dt className="text-fg-lo">Issued</dt><dd className="mt-0.5 text-fg-hi print:text-black">{issued.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</dd></div>
            <div><dt className="text-fg-lo">Level</dt><dd className="mt-0.5 text-fg-hi print:text-black">{c.level}</dd></div>
            <div><dt className="text-fg-lo">Certificate ID</dt><dd className="mt-0.5 font-mono text-fg-hi print:text-black">{c.code}</dd></div>
          </dl>
          <p className="inline-flex items-center gap-1.5 text-[12.5px] text-emerald-300 print:text-black"><BadgeCheck className="size-4" /> Verified by QA Arena: this page is the record.</p>
        </div>
      </article>
      <div className="mt-6 space-y-3 text-center">
        <ShareActions code={c.code} title={c.track_title} issued={c.issued_at} />
        {c.username && <p className="text-[13px] text-fg-lo print:hidden">See {c.holder_name.split(" ")[0]}&apos;s <Link href={`/u/${c.username}`} className="text-accent-hi hover:underline">skill profile</Link>.</p>}
      </div>
    </div>
  );
}

export default function Page({ params }: PageProps<"/certificate/[code]">) {
  return (
    <Suspense fallback={<div className="mx-auto my-12 h-96 max-w-3xl animate-pulse rounded-2xl bg-bg-1" />}>
      {params.then(({ code }) => <CertificateView code={code} />)}
    </Suspense>
  );
}

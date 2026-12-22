import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AutomatedToggle } from "@/components/lab/playground/automated-toggle";
import { ElementNav } from "@/components/lab/playground/element-nav";
import { SnippetTabs } from "@/components/lab/playground/snippet-tabs";
import { PlaygroundWidget } from "@/components/lab/playground/widget";
import { BY_SLUG, ELEMENTS } from "@/content/playground";

export function generateStaticParams() {
  return ELEMENTS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/lab/web/playground/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${BY_SLUG[slug]?.title ?? "Element"} · Element playground` };
}

export default function Page({ params }: PageProps<"/lab/web/playground/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-xl bg-bg-1" />}>
      {params.then(({ slug }) => <ElementPage slug={slug} />)}
    </Suspense>
  );
}

function ElementPage({ slug }: { slug: string }) {
  const el = BY_SLUG[slug];
  if (!el) notFound();
  const i = ELEMENTS.indexOf(el);
  const prev = ELEMENTS[i - 1], next = ELEMENTS[i + 1];
  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[220px_1fr]">
      <ElementNav current={slug} />
      <div className="min-w-0 space-y-6">
        <Link href="/lab/web/playground" className="inline-flex items-center gap-1 text-[13px] text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-3.5" /> Element playground</Link>
        <header className="space-y-2">
          <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-accent">{el.group}</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-fg-hi">{el.title}</h1>
            <AutomatedToggle slug={slug} />
          </div>
          <p className="max-w-2xl text-fg-mid">{el.summary}</p>
        </header>

        <PlaygroundWidget slug={slug} />

        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-[var(--radius-card)] border border-line bg-bg-1 p-4">
            <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-wider text-fg-lo">Automate this</h2>
            <ol className="list-decimal space-y-1.5 pl-5 text-[14px] text-fg-mid">{el.tasks.map((t) => <li key={t}>{t}</li>)}</ol>
          </section>
          <section className="rounded-[var(--radius-card)] border border-line bg-bg-1 p-4">
            <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-wider text-fg-lo">Good to know</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-[14px] text-fg-mid">{el.tips.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        </div>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-fg-hi">A working test</h2>
          <p className="text-[13.5px] text-fg-mid">Try writing your own first. These are checked against this page. The <Link href="/lab/web/playground" className="text-accent-hi hover:underline">setup</Link> shows the fixtures they use.</p>
          <SnippetTabs snippets={el.snippets} />
        </section>

        <nav className="flex justify-between gap-4 border-t border-line pt-4 text-[13.5px]">
          {prev ? <Link href={`/lab/web/playground/${prev.slug}`} className="inline-flex items-center gap-1 text-fg-mid hover:text-fg-hi"><ArrowLeft className="size-3.5" /> {prev.title}</Link> : <span />}
          {next ? <Link href={`/lab/web/playground/${next.slug}`} className="inline-flex items-center gap-1 text-fg-mid hover:text-fg-hi">{next.title} <ArrowRight className="size-3.5" /></Link> : <span />}
        </nav>
      </div>
    </div>
  );
}

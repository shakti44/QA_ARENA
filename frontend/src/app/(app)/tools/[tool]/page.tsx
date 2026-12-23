import { Suspense } from "react";
import type { Metadata } from "next";
import { PageSkeleton } from "@/components/page-skeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, ShieldCheck } from "lucide-react";
import { ToolView } from "@/components/tools/tool-view";
import { TOOLS, findTool } from "@/lib/tools/registry";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tools/[tool]">): Promise<Metadata> {
  const t = findTool((await params).tool);
  return t ? { title: t.title, description: t.summary } : { title: "Tool" };
}

export default function Page({ params }: PageProps<"/tools/[tool]">) {
  // URL data is read inside Suspense so the route keeps a shared, instantly-navigable shell.
  return <Suspense fallback={<PageSkeleton />}><ToolPage params={params} /></Suspense>;
}

async function ToolPage({ params }: Pick<PageProps<"/tools/[tool]">, "params">) {
  const tool = findTool((await params).tool);
  if (!tool) notFound();
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-2">
        <Link href="/tools" className="inline-flex items-center gap-1 text-[12.5px] text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-3.5" /> All tools</Link>
        <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-accent">{tool.group}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-fg-hi sm:text-3xl">{tool.title}</h1>
        <p className="max-w-3xl text-fg-mid">{tool.summary}</p>
        <p className="inline-flex items-center gap-1.5 text-[12.5px] text-fg-lo"><ShieldCheck className="size-3.5 text-accent" /> {tool.server
          ? "Only the link addresses are sent to our server, which visits them and reports the status. Pasted HTML stays in your browser."
          : "Runs in your browser. Nothing you type here is sent to a server."}</p>
      </header>
      <ToolView slug={tool.slug} />
      <section className="rounded-xl border border-line bg-bg-1 p-5">
        <h2 className="flex items-center gap-2 text-[13px] font-semibold text-fg-hi"><BookOpen className="size-4 text-accent" /> Learn the idea behind it</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {tool.lessons.map((l) => (
            <li key={l.lesson}><Link href={`/learn/${l.track}/${l.lesson}`} className="inline-block rounded-full border border-line bg-bg-2 px-3 py-1 text-[13px] text-fg-mid hover:border-accent/50 hover:text-fg-hi">{l.title}</Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}

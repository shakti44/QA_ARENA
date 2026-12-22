"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, FileText, Loader2, RefreshCw, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { FLAG_LABELS, type Doc, type Option, type Summary } from "@/lib/admin";

export function AdminOverview({ categories }: { categories: Option[] }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const [s, d] = await Promise.all([api<Summary>("/admin/summary"), api<Doc[]>("/admin/documents")]);
      setSummary(s); setDocs(d); setError(null);
    } catch (e) { setError((e as Error).message); }
  }, []);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);
  // While a document is being processed, refresh every few seconds.
  const busy = docs.some((d) => d.status === "queued" || d.status === "processing");
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [busy, load]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true); setNotice(null);
    const messages: string[] = [];
    for (const f of Array.from(files)) {
      const body = new FormData();
      body.append("file", f);
      try {
        const r = await api<{ duplicate: boolean; document: Doc }>("/admin/documents", { method: "POST", body });
        messages.push(r.duplicate ? `${f.name}: already imported as “${r.document.filename}”.` : `${f.name}: uploaded, extracting now.`);
      } catch (e) { messages.push(`${f.name}: ${(e as Error).message}`); }
    }
    setUploading(false); setNotice(messages.join(" ")); if (fileRef.current) fileRef.current.value = "";
    load();
  }

  async function reprocess(id: number) {
    await api(`/admin/documents/${id}/reprocess`, { method: "POST" });
    load();
  }

  if (error) return <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">Couldn&apos;t load the admin data: {error}</p>;
  if (!summary) return <div className="h-64 animate-pulse rounded-xl bg-bg-1" />;
  const name = Object.fromEntries(categories.map((c) => [c.value, c.label]));

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Waiting for review" value={summary.items.pending} href="/admin/review?status=pending" accent />
        <Stat label="Approved" value={summary.items.approved} href="/admin/review?status=approved" />
        <Stat label="Rejected" value={summary.items.rejected} href="/admin/review?status=rejected" />
        <Stat label="Questions published" value={summary.published} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-xl border border-line bg-bg-1">
          <h2 className="border-b border-line px-5 py-3 text-sm font-medium text-fg-hi">By category</h2>
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-fg-lo"><tr><th className="px-5 py-2 font-normal">Category</th><th className="font-normal">Pending</th><th className="font-normal">Approved</th><th className="pr-5 font-normal">Rejected</th></tr></thead>
            <tbody>
              {Object.entries(summary.by_category).sort((a, b) => (b[1].pending ?? 0) - (a[1].pending ?? 0)).map(([slug, c]) => (
                <tr key={slug || "none"} className="border-t border-line/60">
                  <td className="px-5 py-2"><Link className="text-fg-hi hover:text-accent" href={`/admin/review?status=pending&category=${slug || "none"}`}>{slug ? name[slug] ?? slug : "No category yet"}</Link></td>
                  <td className="font-mono text-fg-mid">{c.pending ?? 0}</td><td className="font-mono text-fg-mid">{c.approved ?? 0}</td><td className="pr-5 font-mono text-fg-mid">{c.rejected ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="rounded-xl border border-line bg-bg-1">
          <h2 className="border-b border-line px-5 py-3 text-sm font-medium text-fg-hi">Flags on pending items</h2>
          <ul className="p-2 text-sm">
            {Object.entries(summary.pending_flags).map(([f, n]) => (
              <li key={f}><Link href={`/admin/review?status=pending&flag=${f}`} className="flex justify-between rounded-md px-3 py-1.5 text-fg-mid hover:bg-bg-2 hover:text-fg-hi">
                <span>{FLAG_LABELS[f] ?? f}</span><span className="font-mono text-xs">{n}</span></Link></li>
            ))}
            <li><Link href="/admin/review?status=pending&flag=clean" className="flex justify-between rounded-md px-3 py-1.5 text-accent hover:bg-bg-2">
              <span>No flags (start here)</span><ArrowRight className="size-4" /></Link></li>
          </ul>
        </section>
      </div>

      <section className="rounded-xl border border-line bg-bg-1">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
          <h2 className="text-sm font-medium text-fg-hi">Reference documents <span className="text-fg-lo">({docs.length})</span></h2>
          <div className="ml-auto flex items-center gap-2">
            <input ref={fileRef} type="file" accept="application/pdf,.pdf" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
            <Button size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? <Loader2 className="animate-spin" /> : <Upload />} Upload PDFs
            </Button>
          </div>
        </div>
        {notice && <p className="border-b border-line bg-accent/5 px-5 py-2 text-sm text-fg-mid">{notice}</p>}
        <ul className="divide-y divide-line/60">
          {docs.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
              <FileText className="size-4 shrink-0 text-fg-lo" />
              <Link href={`/admin/review?status=all&document=${d.id}`} className="min-w-0 flex-1 truncate text-fg-hi hover:text-accent" title={d.filename}>{d.filename}</Link>
              <span className="font-mono text-xs text-fg-lo">{d.pages ?? "?"} p{d.pages_without_text ? ` · ${d.pages_without_text} no text` : ""}</span>
              <DocStatus d={d} />
              <span className="w-40 text-right font-mono text-xs text-fg-mid">{d.items_found} items · {d.review.pending ?? 0} pending</span>
              <button onClick={() => reprocess(d.id)} disabled={d.status === "processing" || d.status === "queued"} title="Extract again (reviewed items are kept)"
                className="text-fg-lo hover:text-fg-hi disabled:opacity-40"><RefreshCw className="size-4" /></button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function DocStatus({ d }: { d: Doc }) {
  if (d.status === "failed") return <Badge tone="danger" title={d.error ?? ""}><AlertTriangle /> Failed</Badge>;
  if (d.status !== "done") return <Badge tone="info"><Loader2 className="animate-spin" /> {d.status === "queued" ? "Queued" : "Extracting"}</Badge>;
  if (d.items_found === 0) return <Badge tone="warn">No questions found</Badge>;
  return <Badge>{d.parser?.replace("_", " ")}</Badge>;
}

function Stat({ label, value, href, accent }: { label: string; value: number; href?: string; accent?: boolean }) {
  const body = (
    <div className={`rounded-lg border p-4 ${accent ? "border-accent/30 bg-accent/5" : "border-line bg-bg-1"} ${href ? "hover:border-accent/50" : ""}`}>
      <div className="text-2xl font-semibold text-fg-hi">{value.toLocaleString()}</div>
      <div className="text-xs text-fg-mid">{label}</div>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Search, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { FLAG_LABELS, type ItemSummary, type Option } from "@/lib/admin";

const PAGE = 50;
const STATUSES = [["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["all", "All"]] as const;

/** Filters live in the URL so the review screen can step through the same list. */
export function ReviewQueue({ categories }: { categories: Option[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [data, setData] = useState<{ total: number; items: ItemSummary[] } | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const query = params.toString();
  const offset = Number(params.get("offset") ?? 0);

  useEffect(() => {
    const p = new URLSearchParams(query);
    if (!p.get("status")) p.set("status", "pending");
    p.set("limit", String(PAGE));
    api<{ total: number; items: ItemSummary[] }>(`/admin/items?${p}`)
      .then((d) => { setData(d); setSelected([]); setError(null); })
      .catch((e) => setError(e.message));
  }, [query]);

  function set(key: string, value: string | null) {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value); else p.delete(key);
    if (key !== "offset") p.delete("offset");
    router.replace(`${pathname}?${p}`);
  }

  async function bulkReject() {
    if (!selected.length) return;
    await api("/admin/items/bulk", { method: "POST", body: { ids: selected, action: "reject", note: "Rejected from the queue" } });
    router.refresh();
    const p = new URLSearchParams(query); p.set("limit", String(PAGE)); if (!p.get("status")) p.set("status", "pending");
    setData(await api(`/admin/items?${p}`)); setSelected([]);
  }

  const status = params.get("status") ?? "pending";
  const itemHref = (id: number) => `/admin/review/${id}?${query}`;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-md border border-line p-0.5">
          {STATUSES.map(([v, l]) => (
            <button key={v} onClick={() => set("status", v)}
              className={`rounded px-3 py-1 text-sm ${status === v ? "bg-bg-3 text-fg-hi" : "text-fg-mid hover:text-fg-hi"}`}>{l}</button>
          ))}
        </div>
        <Select value={params.get("category") ?? ""} onChange={(v) => set("category", v)} label="All categories"
          options={[{ value: "none", label: "No category yet" }, ...categories]} />
        <Select value={params.get("flag") ?? ""} onChange={(v) => set("flag", v)} label="Any flags"
          options={[{ value: "clean", label: "No flags" }, ...Object.entries(FLAG_LABELS).map(([value, label]) => ({ value, label }))]} />
        <form className="relative ml-auto w-full sm:w-64" onSubmit={(e) => { e.preventDefault(); set("q", new FormData(e.currentTarget).get("q") as string); }}>
          <Search className="absolute top-2.5 left-2.5 size-4 text-fg-lo" />
          <Input name="q" defaultValue={params.get("q") ?? ""} placeholder="Search questions" className="pl-8" />
        </form>
      </div>
      {params.get("document") && (
        <p className="text-sm text-fg-mid">Showing one document. <button className="text-accent" onClick={() => set("document", null)}>Show all</button></p>
      )}
      {error && <p role="alert" className="rounded-md bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
      {!data ? <div className="h-64 animate-pulse rounded-xl bg-bg-1" /> : (
        <div className="rounded-xl border border-line bg-bg-1">
          <div className="flex items-center gap-3 border-b border-line px-4 py-2 text-xs text-fg-lo">
            <input type="checkbox" aria-label="Select all on this page" className="accent-emerald-500"
              checked={data.items.length > 0 && selected.length === data.items.length}
              onChange={(e) => setSelected(e.target.checked ? data.items.map((i) => i.id) : [])} />
            <span>{data.total.toLocaleString()} items</span>
            {selected.length > 0 && status !== "rejected" && (
              <Button size="sm" variant="secondary" className="ml-2 h-7" onClick={bulkReject}><XCircle /> Reject {selected.length}</Button>
            )}
            {data.items[0] && <Link href={itemHref(data.items[0].id)} className="ml-auto text-accent hover:text-accent-hi">Review in order →</Link>}
          </div>
          {data.items.length === 0 ? <p className="p-8 text-center text-sm text-fg-mid">Nothing matches these filters.</p> : (
            <ul className="divide-y divide-line/60">
              {data.items.map((i) => (
                <li key={i.id} className="flex items-start gap-3 px-4 py-2.5 hover:bg-bg-2/50">
                  <input type="checkbox" aria-label={`Select item ${i.id}`} className="mt-1 accent-emerald-500" checked={selected.includes(i.id)}
                    onChange={(e) => setSelected((s) => e.target.checked ? [...s, i.id] : s.filter((x) => x !== i.id))} />
                  <Link href={itemHref(i.id)} className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-fg-hi">{i.question}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-fg-lo">
                      <span className="truncate">{i.document} · p.{i.page}</span>
                      {i.category ? <Badge>{categories.find((c) => c.value === i.category)?.label ?? i.category}</Badge> : <Badge tone="warn">No category</Badge>}
                      {i.flags.map((f) => <Badge key={f} tone={f.includes("duplicate") ? "danger" : "warn"}>{FLAG_LABELS[f] ?? f}</Badge>)}
                      {i.published_question_id && <Badge tone="accent"><CheckCircle2 /> Published</Badge>}
                    </span>
                  </Link>
                  <StatusDot status={i.status} />
                </li>
              ))}
            </ul>
          )}
          {data.total > PAGE && (
            <div className="flex items-center justify-between border-t border-line px-4 py-2 text-sm text-fg-mid">
              <button disabled={offset === 0} onClick={() => set("offset", String(Math.max(0, offset - PAGE)))} className="disabled:opacity-40">← Previous</button>
              <span className="font-mono text-xs">{offset + 1}–{Math.min(offset + PAGE, data.total)} of {data.total}</span>
              <button disabled={offset + PAGE >= data.total} onClick={() => set("offset", String(offset + PAGE))} className="disabled:opacity-40">Next →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatusDot({ status }: { status: string }) {
  const tone = status === "approved" ? "bg-accent" : status === "rejected" ? "bg-rose-400" : "bg-amber-400";
  return <span title={status} className={`mt-1.5 size-2 shrink-0 rounded-full ${tone}`} />;
}

function Select({ value, onChange, label, options }: { value: string; onChange: (v: string | null) => void; label: string; options: Option[] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value || null)}
      className="h-9 rounded-[var(--radius-control)] border border-line bg-bg-2 px-2 text-sm text-fg-hi">
      <option value="">{label}</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

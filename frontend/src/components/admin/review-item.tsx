"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Loader2, RotateCcw, Send, Undo2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import { DIFFICULTIES, FLAG_LABELS, type ItemDetail, type ItemSummary, type Option } from "@/lib/admin";

const field = "w-full rounded-[var(--radius-control)] border border-line bg-bg-2 px-3 py-2 text-sm text-fg-hi outline-none focus:border-accent/60";

export function ReviewItem({ id, categories, lessons }: { id: number; categories: Option[]; lessons: Option[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const query = params.toString();
  const [item, setItem] = useState<ItemDetail | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<ItemDetail>(`/admin/items/${id}`).then(setItem).catch((e) => setError(e.message));
  }, [id]);
  useEffect(() => {
    const p = new URLSearchParams(query);
    if (!p.get("status")) p.set("status", "pending");
    p.delete("offset"); p.set("limit", "200");
    api<{ items: ItemSummary[] }>(`/admin/items?${p}`).then((d) => setOrder(d.items.map((i) => i.id))).catch(() => {});
  }, [query]);

  const idx = order.indexOf(id);
  const prev = idx > 0 ? order[idx - 1] : null;
  const next = idx >= 0 ? order[idx + 1] ?? null : order.find((x) => x !== id) ?? null;
  const go = useCallback((target: number | null) => {
    if (target) router.push(`/admin/review/${target}?${query}`); else router.push(`/admin/review?${query}`);
  }, [router, query]);

  async function run<T>(fn: () => Promise<T>): Promise<T | undefined> {
    setBusy(true); setError(null);
    try { return await fn(); } catch (e) { setError(e instanceof ApiError ? e.message : String(e)); } finally { setBusy(false); }
  }
  const save = (body: Record<string, unknown>) => run(async () => setItem(await api<ItemDetail>(`/admin/items/${id}`, { method: "PATCH", body })));
  const decide = (action: "approve" | "reject" | "reset", advance: boolean) => run(async () => {
    const updated = await api<ItemDetail>(`/admin/items/${id}/decision`, { method: "POST", body: { action } });
    setItem(updated);
    if (advance) go(next);
  });

  if (!item) return error ? <p role="alert" className="rounded-md bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p>
    : <div className="h-96 animate-pulse rounded-xl bg-bg-1" />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link href={`/admin/review?${query}`} className="inline-flex items-center gap-1.5 text-sm text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-4" /> Queue</Link>
        <span className="font-mono text-xs text-fg-lo">#{item.id}{idx >= 0 && ` · ${idx + 1} of ${order.length}${order.length === 200 ? "+" : ""}`}</span>
        <StatusBadge status={item.status} />
        <div className="ml-auto flex gap-1">
          <Button size="sm" variant="ghost" disabled={!prev} onClick={() => go(prev)}><ChevronLeft /> Previous</Button>
          <Button size="sm" variant="ghost" disabled={!next} onClick={() => go(next)}>Next <ChevronRight /></Button>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-bg-1">
          <header className="border-b border-line px-5 py-3">
            <p className="text-xs uppercase tracking-wider text-fg-lo">Extracted from (admin only)</p>
            <p className="mt-1 text-sm text-fg-hi">{item.document} <span className="text-fg-lo">· page {item.page}{item.number != null && ` · item ${item.number}`}</span></p>
          </header>
          <div className="space-y-4 p-5">
            {item.flags.length > 0 && <div className="flex flex-wrap gap-1.5">{item.flags.map((f) => <Badge key={f} tone={f.includes("duplicate") ? "danger" : "warn"}>{FLAG_LABELS[f] ?? f}</Badge>)}</div>}
            <div><p className="text-xs text-fg-lo">Question</p><p className="mt-1 font-medium text-fg-hi">{item.extracted_question}</p></div>
            <div><p className="text-xs text-fg-lo">Answer as extracted</p>
              <pre className="mt-1 max-h-[420px] overflow-auto whitespace-pre-wrap rounded-md bg-bg-0 p-3 font-mono text-xs leading-relaxed text-fg-mid">{item.extracted_answer || "(no answer text found)"}</pre></div>
            {item.duplicate_of && (
              <div className="rounded-md border border-rose-400/30 bg-rose-400/5 p-3 text-sm">
                <p className="text-xs text-rose-300">Duplicate of #{item.duplicate_of.id} ({item.duplicate_of.status}) · {item.duplicate_of.document} p.{item.duplicate_of.page}</p>
                <p className="mt-1 text-fg-mid">{item.duplicate_of.question}</p>
                <Link className="mt-1 inline-block text-xs text-accent" href={`/admin/review/${item.duplicate_of.id}?${query}`}>Open it</Link>
              </div>
            )}
            {item.similar_question && (
              <div className="rounded-md border border-sky-400/30 bg-sky-400/5 p-3 text-sm">
                <p className="text-xs text-sky-300">Similar question already in the bank ({item.similar_question.category})</p>
                <p className="mt-1 text-fg-mid">{item.similar_question.prompt}</p>
              </div>
            )}
          </div>
        </section>

        <section className="space-y-4">
          {error && <ErrorNote message={error} />}
          <EditForm key={`${item.id}-${item.reviewed_at}`} item={item} categories={categories} busy={busy} onSave={save} />
          <div className="flex flex-wrap gap-2 rounded-xl border border-line bg-bg-1 p-4">
            {item.status !== "approved" && <Button disabled={busy} onClick={() => decide("approve", false)}><Check /> Approve</Button>}
            {item.status === "pending" && <Button variant="secondary" disabled={busy} onClick={() => decide("reject", true)}><X /> Reject and next</Button>}
            {item.status !== "pending" && !item.published_question_id && <Button variant="ghost" disabled={busy} onClick={() => decide("reset", false)}><Undo2 /> Back to pending</Button>}
            <p className="w-full text-xs text-fg-lo">Approving means the content is accurate and worth teaching. Learners only see questions you write from it below.</p>
          </div>
          {item.status === "approved" && (
            item.published_question_id
              ? <Published item={item} busy={busy} onUnpublish={() => run(async () => setItem(await api<ItemDetail>(`/admin/items/${id}/unpublish`, { method: "POST" })))} />
              : <PublishForm item={item} lessons={lessons} busy={busy}
                  onPublish={(body) => run(async () => { await api(`/admin/items/${id}/publish`, { method: "POST", body }); setItem(await api<ItemDetail>(`/admin/items/${id}`)); })} />
          )}
        </section>
      </div>
    </div>
  );
}

function EditForm({ item, categories, busy, onSave }: { item: ItemDetail; categories: Option[]; busy: boolean; onSave: (b: Record<string, unknown>) => void }) {
  return (
    <form className="space-y-3 rounded-xl border border-line bg-bg-1 p-5" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const v = (k: string) => String(f.get(k) ?? "");
      onSave({ edited_question: v("edited_question"), edited_answer: v("edited_answer"), category: v("category") || null,
        topic: v("topic"), difficulty: v("difficulty") || null, review_note: v("review_note") });
    }}>
      <p className="text-sm font-medium text-fg-hi">Review details</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-xs text-fg-lo">Category
          <select name="category" defaultValue={item.category ?? ""} className={`${field} mt-1`}>
            <option value="">Choose…</option>{categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select></label>
        <label className="text-xs text-fg-lo">Difficulty
          <select name="difficulty" defaultValue={item.difficulty ?? ""} className={`${field} mt-1`}>
            <option value="">Choose…</option>{DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
          </select></label>
        <label className="text-xs text-fg-lo">Topic<Input name="topic" defaultValue={item.topic ?? ""} className="mt-1" /></label>
      </div>
      <label className="block text-xs text-fg-lo">Corrected question (optional)
        <Input name="edited_question" defaultValue={item.edited_question ?? ""} placeholder={item.extracted_question} className="mt-1" /></label>
      <label className="block text-xs text-fg-lo">Corrected answer, for reviewers (optional)
        <textarea name="edited_answer" defaultValue={item.edited_answer ?? ""} rows={4} className={`${field} mt-1`}
          placeholder="Fix wrong or incomplete answers here. The extracted text is kept unchanged." /></label>
      <label className="block text-xs text-fg-lo">Review note
        <Input name="review_note" defaultValue={item.review_note ?? ""} className="mt-1" /></label>
      <Button type="submit" variant="secondary" size="sm" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Check />} Save details</Button>
    </form>
  );
}

function PublishForm({ item, lessons, busy, onPublish }: { item: ItemDetail; lessons: Option[]; busy: boolean; onPublish: (b: Record<string, unknown>) => void }) {
  const [answer, setAnswer] = useState(0);
  return (
    <form className="space-y-3 rounded-xl border border-accent/30 bg-accent/5 p-5" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const v = (k: string) => String(f.get(k) ?? "").trim();
      onPublish({ prompt: v("prompt"), code: v("code") || null, options: [0, 1, 2, 3].map((i) => v(`option${i}`)).filter(Boolean),
        answer, explanation: v("explanation"), topic: v("topic"), difficulty: v("difficulty"), learn: v("learn") || null });
    }}>
      <p className="text-sm font-medium text-fg-hi">Write an interview question from this</p>
      <p className="text-xs text-fg-mid">Use your own words. Publishing is refused if the options or explanation repeat the reference text.</p>
      <textarea name="prompt" required minLength={8} rows={2} placeholder="Question (a scenario works well)" className={field} />
      <textarea name="code" rows={3} placeholder="Code snippet (optional)" className={`${field} font-mono text-xs`} />
      <div className="space-y-2">
        {[0, 1, 2, 3].map((i) => (
          <label key={i} className="flex items-center gap-2">
            <input type="radio" name="correct" checked={answer === i} onChange={() => setAnswer(i)} className="accent-emerald-500" aria-label={`Option ${"ABCD"[i]} is correct`} />
            <Input name={`option${i}`} required={i < 2} placeholder={`Option ${"ABCD"[i]}${i >= 2 ? " (optional)" : ""}`} />
          </label>
        ))}
        <p className="text-xs text-fg-lo">Select the correct option with the radio button.</p>
      </div>
      <textarea name="explanation" required minLength={20} rows={3} placeholder="Why the answer is right (shown after answering)" className={field} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input name="topic" required defaultValue={item.topic ?? ""} placeholder="Topic" />
        <select name="difficulty" defaultValue={item.difficulty ?? "Beginner"} className={field}>{DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}</select>
      </div>
      <select name="learn" defaultValue="" className={field}>
        <option value="">Lesson that teaches this (optional)</option>
        {lessons.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
      </select>
      <Button type="submit" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Send />} Publish to Interview practice</Button>
    </form>
  );
}

function Published({ item, busy, onUnpublish }: { item: ItemDetail; busy: boolean; onUnpublish: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm">
      <Check className="size-4 text-accent" />
      <span className="text-fg-hi">Published as <Link className="font-mono text-accent" href={`/interview/q/${item.published_question_id}`}>{item.published_question_id}</Link></span>
      <Button size="sm" variant="ghost" className="ml-auto" disabled={busy} onClick={onUnpublish}><RotateCcw /> Unpublish</Button>
    </div>
  );
}

/** Shown beside the actions and scrolled into view, so a refused action is never missed. */
function ErrorNote({ message }: { message: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => { ref.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [message]);
  return <p ref={ref} role="alert" className="rounded-md border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{message}</p>;
}

function StatusBadge({ status }: { status: string }) {
  return <Badge tone={status === "approved" ? "accent" : status === "rejected" ? "danger" : "warn"}>{status}</Badge>;
}

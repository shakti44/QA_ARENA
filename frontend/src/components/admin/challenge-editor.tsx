"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, Check, Loader2, Play, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CodeEditor } from "@/components/challenges/code-editor";
import { api } from "@/lib/api";
import type { Draft, DraftCase, Preview } from "@/lib/admin-labs";
import { Stat, Toggle } from "./admin-nav";

type Detail = Partial<Omit<Draft, "cases">> & {
  slug: string; title: string; editable: boolean; active: boolean; origin: string; category: string; difficulty: string; kind: string;
  stats: { submissions: number; learners: number; solved: number }; case_count?: number; hidden_count?: number;
  cases?: { args: unknown[]; hidden: boolean; note: string; expected: unknown }[];
};

const BLANK: Draft = {
  slug: "", title: "", difficulty: "Beginner", xp: 20, summary: "", statement: "", function: "solve", java_method: "solve",
  params: [{ name: "value", type: "str" }], returns: "str", unordered: false,
  cases: [{ args: '["example"]', hidden: false, note: "typical input" }, { args: '[""]', hidden: true, note: "empty string" }],
  solution_py: "def solve(value: str) -> str:\n    return value\n", solution_java: "",
};
const field = "w-full rounded-lg border border-line bg-bg-0 px-3 py-2 text-[13.5px] text-fg-hi placeholder:text-fg-lo focus:border-accent focus:outline-none";
const label = "mb-1 block text-[12.5px] text-fg-lo";

function toPayload(d: Draft) {
  const cases = d.cases.map((c, i) => {
    let args: unknown;
    try { args = JSON.parse(c.args); } catch { throw new Error(`Case ${i + 1}: arguments must be valid JSON, like ["text", 3].`); }
    if (!Array.isArray(args)) throw new Error(`Case ${i + 1}: arguments must be a JSON list, one entry per parameter.`);
    return { args, hidden: c.hidden, note: c.note };
  });
  return { ...d, cases };
}

export function ChallengeEditor({ slug }: { slug?: string }) {
  const router = useRouter();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [d, setD] = useState<Draft | null>(slug ? null : BLANK);
  const [types, setTypes] = useState<string[]>([]);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState<"preview" | "save" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    api<{ types: string[] }>("/admin/challenges/types").then((t) => setTypes(t.types)).catch(() => {});
    if (!slug) return;
    api<Detail>(`/admin/challenges/${slug}`).then((x) => {
      setDetail(x);
      if (x.editable) setD({ ...BLANK, ...(x as unknown as Draft), cases: (x.cases ?? []).map((c) => ({ args: JSON.stringify(c.args), hidden: c.hidden, note: c.note, expected: c.expected })) });
    }).catch((e) => setError((e as Error).message));
  }, [slug]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => { setD((x) => (x ? { ...x, [k]: v } : x)); setPreview(null); };
  const setCase = (i: number, patch: Partial<DraftCase>) => set("cases", d!.cases.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  async function run(kind: "preview" | "save") {
    if (!d) return;
    setBusy(kind); setError(null); setNotice(null);
    try {
      const body = toPayload(d);
      if (kind === "preview") {
        setPreview(await api<Preview>("/admin/challenges/preview", { method: "POST", body }));
      } else if (slug) {
        await api(`/admin/challenges/${slug}`, { method: "PUT", body });
        setNotice("Saved. Expected outputs were recomputed from your reference solution.");
        const p = await api<Preview>("/admin/challenges/preview", { method: "POST", body }); setPreview(p);
      } else {
        await api("/admin/challenges", { method: "POST", body });
        router.push(`/admin/challenges/${d.slug}`);
      }
    } catch (e) {
      const m = (e as Error).message;
      try { const j = JSON.parse(m); setError((j.problems ?? [m]).join("\n")); } catch { setError(m); }
    } finally { setBusy(null); }
  }

  async function setActive(active: boolean) {
    await api(`/admin/challenges/${slug}`, { method: "PATCH", body: { active } });
    setDetail((x) => (x ? { ...x, active } : x));
  }

  async function remove() {
    if (!confirm("Delete this challenge? This can't be undone.")) return;
    setBusy("delete");
    try { await api(`/admin/challenges/${slug}`, { method: "DELETE" }); router.push("/admin/challenges"); }
    catch (e) { setError((e as Error).message); setBusy(null); }
  }

  if (slug && !detail) return error ? <p role="alert" className="rounded-lg bg-rose-500/10 p-4 text-sm text-rose-300">{error}</p> : <div className="h-64 animate-pulse rounded-xl bg-bg-1" />;

  const header = (
    <div>
      <Link href="/admin/challenges" className="inline-flex items-center gap-1 text-[13px] text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-3.5" /> All challenges</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <h2 className="text-2xl font-semibold text-fg-hi">{detail ? detail.title : "New coding challenge"}</h2>
        {detail && (
          <label className="flex items-center gap-2 text-[13px] text-fg-mid">
            <Toggle on={detail.active} onChange={setActive} label="Challenge is live" /> {detail.active ? "Live for learners" : "Hidden from learners"}
          </label>
        )}
      </div>
      {detail && (
        <section className="mt-4 grid grid-cols-3 gap-3">
          <Stat label="Graded submissions" value={detail.stats.submissions} />
          <Stat label="Learners" value={detail.stats.learners} />
          <Stat label="Solved (100%)" value={detail.stats.solved} />
        </section>
      )}
    </div>
  );

  if (detail && !detail.editable) {
    return (
      <div className="space-y-6">
        {header}
        <div className="rounded-xl border border-line bg-bg-1 p-5 text-[13.5px] text-fg-mid">
          <p><Badge>Built-in</Badge> <span className="ml-2">{detail.category} · {detail.kind} · {detail.case_count} test case(s), {detail.hidden_count} hidden</span></p>
          <p className="mt-3">Built-in challenges are defined in <code className="font-mono">backend/app/challenges/</code>, where tests run every reference solution through the sandbox. You can switch it on or off here; to change its content, edit the code.</p>
          <Link href={`/challenges/${detail.slug}`} className="mt-3 inline-block text-accent-hi hover:underline">Open as a learner</Link>
        </div>
      </div>
    );
  }
  if (!d) return null;

  return (
    <div className="space-y-6">
      {header}
      <p className="max-w-3xl text-[13px] text-fg-mid">A function challenge: learners write one function in Python (and Java, if you add a Java reference). You give the inputs; the expected outputs come from running your reference solution in the sandbox. New challenges start hidden, so you can try them before switching them on.</p>

      <section className="grid gap-4 md:grid-cols-2">
        <div><label className={label} htmlFor="slug">Slug (URL, can&apos;t change later)</label>
          <Input id="slug" className={field} value={d.slug} disabled={!!slug} placeholder="mask-email" onChange={(e) => set("slug", e.target.value.toLowerCase())} /></div>
        <div><label className={label} htmlFor="title">Title</label><Input id="title" className={field} value={d.title} onChange={(e) => set("title", e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={label} htmlFor="difficulty">Difficulty</label>
            <select id="difficulty" className={field} value={d.difficulty} onChange={(e) => set("difficulty", e.target.value)}>
              {["Beginner", "Intermediate", "Advanced", "Expert"].map((x) => <option key={x}>{x}</option>)}</select></div>
          <div><label className={label} htmlFor="xp">XP</label><Input id="xp" type="number" min={0} max={200} className={field} value={d.xp} onChange={(e) => set("xp", Number(e.target.value))} /></div>
        </div>
        <div><label className={label} htmlFor="summary">One-line summary</label><Input id="summary" className={field} value={d.summary} onChange={(e) => set("summary", e.target.value)} /></div>
        <div className="md:col-span-2"><label className={label} htmlFor="statement">Problem statement (Markdown)</label>
          <textarea id="statement" rows={7} className={field} value={d.statement} onChange={(e) => set("statement", e.target.value)} /></div>
      </section>

      <section className="space-y-3 rounded-xl border border-line p-4">
        <h3 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">Signature</h3>
        <div className="grid gap-3 md:grid-cols-4">
          <div><label className={label} htmlFor="fn">Python function</label><Input id="fn" className={field} value={d.function} onChange={(e) => set("function", e.target.value)} /></div>
          <div><label className={label} htmlFor="jm">Java method</label><Input id="jm" className={field} value={d.java_method} onChange={(e) => set("java_method", e.target.value)} /></div>
          <div><label className={label} htmlFor="ret">Returns</label>
            <select id="ret" className={field} value={d.returns} onChange={(e) => set("returns", e.target.value)}>{types.map((t) => <option key={t}>{t}</option>)}</select></div>
          <label className="flex items-end gap-2 pb-2 text-[13px] text-fg-mid"><input type="checkbox" checked={d.unordered} onChange={(e) => set("unordered", e.target.checked)} /> List result in any order</label>
        </div>
        {d.params.map((p, i) => (
          <div key={i} className="flex items-end gap-2">
            <div className="flex-1"><label className={label} htmlFor={`pn${i}`}>Parameter {i + 1}</label>
              <Input id={`pn${i}`} className={field} value={p.name} onChange={(e) => set("params", d.params.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} /></div>
            <div className="w-48"><label className="sr-only" htmlFor={`pt${i}`}>Type</label>
              <select id={`pt${i}`} className={field} value={p.type} onChange={(e) => set("params", d.params.map((x, j) => (j === i ? { ...x, type: e.target.value } : x)))}>{types.map((t) => <option key={t}>{t}</option>)}</select></div>
            <Button variant="ghost" size="sm" aria-label={`Remove parameter ${i + 1}`} disabled={d.params.length === 1}
              onClick={() => { set("params", d.params.filter((_, j) => j !== i)); }}><Trash2 className="size-4" /></Button>
          </div>
        ))}
        <Button variant="secondary" size="sm" disabled={d.params.length >= 6} onClick={() => set("params", [...d.params, { name: `arg${d.params.length + 1}`, type: "int" }])}><Plus className="size-4" /> Parameter</Button>
      </section>

      <section className="space-y-3 rounded-xl border border-line p-4">
        <h3 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">Test cases</h3>
        <p className="text-[12.5px] text-fg-lo">Arguments as a JSON list, one entry per parameter, e.g. <code className="font-mono">[&quot;ada@example.com&quot;]</code> or <code className="font-mono">[[3, 1, 2], true]</code>. Visible cases are shown as examples; hidden ones only report pass or fail.</p>
        {d.cases.map((c, i) => {
          const p = preview?.cases[i];
          return (
            <div key={i} className="grid gap-2 rounded-lg border border-line p-3 md:grid-cols-[1fr_1fr_auto_auto] md:items-center">
              <div><label className="sr-only" htmlFor={`ca${i}`}>Case {i + 1} arguments</label>
                <Input id={`ca${i}`} className={`${field} font-mono`} value={c.args} onChange={(e) => setCase(i, { args: e.target.value })} /></div>
              <div><label className="sr-only" htmlFor={`cn${i}`}>Case {i + 1} note</label>
                <Input id={`cn${i}`} className={field} placeholder="What this case checks" value={c.note} onChange={(e) => setCase(i, { note: e.target.value })} /></div>
              <label className="flex items-center gap-2 text-[13px] text-fg-mid"><input type="checkbox" checked={c.hidden} onChange={(e) => setCase(i, { hidden: e.target.checked })} /> Hidden</label>
              <Button variant="ghost" size="sm" aria-label={`Remove case ${i + 1}`} disabled={d.cases.length <= 2} onClick={() => set("cases", d.cases.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
              {p && (
                <p className={`font-mono text-[12px] md:col-span-4 ${p.error ? "text-rose-300" : "text-fg-mid"}`}>
                  → {p.error ? `error: ${p.error}` : JSON.stringify(p.expected)}
                </p>
              )}
            </div>
          );
        })}
        <Button variant="secondary" size="sm" disabled={d.cases.length >= 40} onClick={() => set("cases", [...d.cases, { args: "[]", hidden: true, note: "" }])}><Plus className="size-4" /> Case</Button>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div><p className={label}>Python reference solution (required, admins only)</p>
          <div className="h-72 overflow-hidden rounded-xl border border-line"><CodeEditor value={d.solution_py} language="python" onChange={(v) => set("solution_py", v)} /></div></div>
        <div><p className={label}>Java reference (optional: adds Java for learners; must agree with Python)</p>
          <div className="h-72 overflow-hidden rounded-xl border border-line"><CodeEditor value={d.solution_java} language="java" onChange={(v) => set("solution_java", v)} /></div></div>
      </section>

      <div role="status" aria-live="polite" className="space-y-2">
        {error && <pre className="flex gap-2 whitespace-pre-wrap rounded-lg bg-rose-500/10 p-3 font-sans text-sm text-rose-300"><AlertTriangle className="mt-0.5 size-4 shrink-0" />{error}</pre>}
        {preview && !preview.ok && <ul className="list-disc space-y-1 rounded-lg bg-amber-500/10 p-3 pl-8 text-sm text-amber-200">{preview.problems.map((p, i) => <li key={i}>{p}</li>)}</ul>}
        {preview?.ok && <p className="flex items-center gap-2 rounded-lg bg-accent/10 p-3 text-sm text-accent-hi"><Check className="size-4" /> Reference ran on every case{preview.java ? "; Java agrees with Python" : ""}. Expected outputs are shown under each case.</p>}
        {notice && <p className="text-sm text-accent-hi">{notice}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => run("preview")} disabled={busy !== null}>{busy === "preview" ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />} Run reference</Button>
        <Button onClick={() => run("save")} disabled={busy !== null}>{busy === "save" && <Loader2 className="size-4 animate-spin" />}{slug ? "Save changes" : "Create (hidden)"}</Button>
        {slug && <Button variant="ghost" onClick={remove} disabled={busy !== null || (detail?.stats.submissions ?? 0) > 0}
          title={(detail?.stats.submissions ?? 0) > 0 ? "Learners have submitted: switch it off instead" : undefined}><Trash2 className="size-4" /> Delete</Button>}
        {slug && detail?.active && <Button variant="ghost" asChild><Link href={`/challenges/${slug}`}>Open as a learner</Link></Button>}
      </div>
    </div>
  );
}

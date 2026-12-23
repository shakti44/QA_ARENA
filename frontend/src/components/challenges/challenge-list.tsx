"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Code2, Eye, FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useAccount } from "@/lib/account";
import { DIFFICULTY_TONE, type ChallengeSummary, type Completion } from "@/lib/challenges";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export function ChallengeList() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useAccount();
  const [all, setAll] = useState<ChallengeSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Record<string, Completion>>({});
  const [query, setQuery] = useState("");
  const [hideSolved, setHideSolved] = useState(false);
  const category = params.get("category") ?? "";
  const level = params.get("level") ?? "";

  useEffect(() => {
    api<ChallengeSummary[]>("/challenges", { auth: false }).then(setAll).catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (status !== "signed-in") return;
    api<Completion[]>("/me/completions").then((cs) => setDone(Object.fromEntries(cs.filter((c) => c.kind === "challenge").map((c) => [c.slug, c])))).catch(() => {});
  }, [status]);

  const categories = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of all ?? []) m.set(c.category, c.category_name);
    return [...m];
  }, [all]);
  const q = query.trim().toLowerCase();
  const shown = (all ?? []).filter((c) => (!category || c.category === category) && (!level || c.difficulty === level)
    && (!q || c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q))
    && !(hideSolved && done[c.slug]?.completed));

  function set(key: string, value: string) {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value); else p.delete(key);
    router.replace(`${pathname}${p.size ? `?${p}` : ""}`, { scroll: false });
  }

  if (error) return <p role="alert" className="rounded-lg border border-line bg-bg-1 p-6 text-sm text-fg-mid">Challenges couldn&apos;t be loaded ({error}). Check that the API is running.</p>;
  if (!all) return <div className="h-96 animate-pulse rounded-xl bg-bg-1" />;
  const solved = Object.values(done).filter((c) => c.completed).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Chip active={!category} onClick={() => set("category", "")}>All</Chip>
        {categories.map(([slug, name]) => <Chip key={slug} active={category === slug} onClick={() => set("category", slug)}>{name}</Chip>)}
        <select value={level} onChange={(e) => set("level", e.target.value)} aria-label="Difficulty"
          className="ml-auto h-8 rounded-[var(--radius-control)] border border-line bg-bg-2 px-2 text-sm text-fg-hi">
          <option value="">All levels</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${all.length} challenges…`} aria-label="Search challenges"
          className="h-9 w-full max-w-sm rounded-[var(--radius-control)] border border-line bg-bg-2 px-3 text-sm text-fg-hi placeholder:text-fg-lo focus:border-accent focus:outline-none" />
        {status === "signed-in" && (
          <label className="flex items-center gap-2 text-sm text-fg-mid">
            <input type="checkbox" checked={hideSolved} onChange={(e) => setHideSolved(e.target.checked)} className="accent-[var(--color-accent)]" />
            Hide solved
          </label>
        )}
        <p className="text-sm text-fg-lo sm:ml-auto">
          {shown.length} shown{status === "signed-in" && <> · {solved} of {all.filter((c) => c.executable).length} runnable solved</>}
        </p>
      </div>
      {shown.length === 0 ? <p className="rounded-lg border border-line bg-bg-1 p-8 text-center text-sm text-fg-mid">No challenges match these filters.</p> : (
        <div className="space-y-8">
          {[...LEVELS, ...new Set(shown.map((c) => c.difficulty).filter((d) => !LEVELS.includes(d)))].map((lvl) => {
            const group = shown.filter((c) => c.difficulty === lvl);
            if (!group.length) return null;
            return (
          <section key={lvl} aria-labelledby={`level-${lvl}`}>
            <h2 id={`level-${lvl}`} className="mb-3 flex items-baseline gap-2 text-sm font-medium text-fg-hi">
              {lvl}<span className="font-mono text-xs text-fg-lo">{group.length}</span>
            </h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {group.map((c) => {
            const mine = done[c.slug];
            const Icon = c.kind === "pytest" ? FlaskConical : c.executable ? Code2 : Eye;
            return (
              <li key={c.slug}>
                <Link href={`/challenges/${c.slug}`} className="group flex h-full flex-col rounded-xl border border-line bg-bg-1 p-5 transition-colors hover:border-accent/40 hover:bg-bg-2/60">
                  <div className="flex items-center gap-2 text-xs text-fg-lo">
                    <Icon className="size-4 text-accent" strokeWidth={1.75} />
                    <span>{c.category_name}</span>
                    <span className="ml-auto">{c.languages.map((l) => l === "python" ? "Python" : "Java").join(" · ")}</span>
                  </div>
                  <h3 className="mt-3 font-medium text-fg-hi group-hover:text-accent-hi">{c.title}</h3>
                  <p className="mt-1 flex-1 text-sm text-fg-mid">{c.summary}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge tone={DIFFICULTY_TONE[c.difficulty]}>{c.difficulty}</Badge>
                    {c.executable ? <Badge>{c.xp} XP</Badge> : <Badge tone="warn">Model answer only</Badge>}
                    {mine && (mine.completed
                      ? <span className="ml-auto inline-flex items-center gap-1 text-xs text-accent"><CheckCircle2 className="size-3.5" /> Solved</span>
                      : <span className="ml-auto font-mono text-xs text-fg-mid">Best {mine.best_score}%</span>)}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
          </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`h-8 rounded-full border px-3 text-sm transition-colors ${active ? "border-accent/50 bg-accent/10 text-accent-hi" : "border-line text-fg-mid hover:text-fg-hi"}`}>
      {children}
    </button>
  );
}

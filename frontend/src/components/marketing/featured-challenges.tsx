"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Code2, Eye, FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { DIFFICULTY_TONE, type ChallengeSummary } from "@/lib/challenges";

/** A few real challenges from the coding arena: one per category, easiest first. */
export function FeaturedChallenges() {
  const [all, setAll] = useState<ChallengeSummary[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    api<ChallengeSummary[]>("/challenges", { auth: false }).then(setAll).catch(() => setFailed(true));
  }, []);

  const order = ["Beginner", "Intermediate", "Advanced", "Expert"];
  const picks: ChallengeSummary[] = [];
  for (const c of [...(all ?? [])].sort((a, b) => order.indexOf(a.difficulty) - order.indexOf(b.difficulty))) {
    if (c.executable && !picks.some((p) => p.category_name === c.category_name)) picks.push(c);
    if (picks.length === 6) break;
  }

  return (
    <div>
      {failed ? (
        <p className="rounded-xl border border-line bg-bg-1 p-8 text-center text-sm text-fg-mid">
          Challenges couldn&rsquo;t be loaded right now. <Link href="/challenges" className="text-accent hover:underline">Open the coding arena</Link>
        </p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {all === null
            ? Array.from({ length: 6 }, (_, i) => <li key={i} className="h-40 animate-pulse rounded-xl border border-line bg-bg-1" />)
            : picks.map((c) => {
              const Icon = c.kind === "pytest" ? FlaskConical : c.executable ? Code2 : Eye;
              return (
                <li key={c.slug}>
                  <Link href={`/challenges/${c.slug}`} className="group flex h-full flex-col rounded-xl border border-line bg-bg-1 p-5 transition-colors hover:border-accent/40 hover:bg-bg-2/60">
                    <div className="flex items-center gap-2 text-xs text-fg-lo">
                      <Icon className="size-4 text-accent" strokeWidth={1.75} />
                      <span>{c.category_name}</span>
                      <span className="ml-auto">{c.languages.map((l) => (l === "python" ? "Python" : "Java")).join(" · ")}</span>
                    </div>
                    <h3 className="mt-3 font-medium text-fg-hi group-hover:text-accent-hi">{c.title}</h3>
                    <p className="mt-1 flex-1 text-sm text-fg-mid">{c.summary}</p>
                    <div className="mt-4 flex items-center gap-2">
                      <Badge tone={DIFFICULTY_TONE[c.difficulty]}>{c.difficulty}</Badge>
                      <Badge>{c.xp} XP</Badge>
                    </div>
                  </Link>
                </li>
              );
            })}
        </ul>
      )}
      <Link href="/challenges" className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hi">
        See all {all ? all.length : ""} challenges <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

import { cn } from "@/lib/utils";
import type { DayCount } from "@/lib/progress";

const LEVEL = ["bg-bg-3", "bg-accent/30", "bg-accent/55", "bg-accent/80", "bg-accent"];
const level = (n: number) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4);

/** A year of scored activity, one square per UTC day, weeks as columns (Monday on top). */
export function Heatmap({ days }: { days: DayCount[] }) {
  if (!days.length) return null;
  const first = new Date(`${days[0].date}T00:00:00Z`);
  const pad = (first.getUTCDay() + 6) % 7; // Monday = 0
  const cells: (DayCount | null)[] = [...Array(pad).fill(null), ...days];
  const weeks: (DayCount | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const active = days.filter((d) => d.count > 0).length;
  return (
    <div>
      <div className="overflow-x-auto pb-1">
        <div className="flex gap-[3px]" role="img" aria-label={`Active on ${active} of the last ${days.length} days`}>
          {weeks.map((w, i) => (
            <div key={i} className="flex flex-col gap-[3px]">
              {w.map((d, j) => d ? (
                <span key={j} title={`${d.date}: ${d.count} scored action${d.count === 1 ? "" : "s"}`} className={cn("size-[11px] rounded-[2px]", LEVEL[level(d.count)])} />
              ) : <span key={j} className="size-[11px]" />)}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between text-[11.5px] text-fg-lo">
        <span>{active} active day{active === 1 ? "" : "s"} in the last year</span>
        <span className="flex items-center gap-1">Less {LEVEL.map((c) => <span key={c} className={cn("size-[10px] rounded-[2px]", c)} />)} More</span>
      </div>
    </div>
  );
}

export function SkillBars({ categories }: { categories: { slug: string; name: string; xp: number }[] }) {
  const max = Math.max(1, ...categories.map((c) => c.xp));
  return (
    <ul className="space-y-2.5">
      {categories.map((c) => (
        <li key={c.slug}>
          <div className="flex justify-between text-[13px]"><span className="text-fg-mid">{c.name}</span><span className="font-mono text-fg-hi">{c.xp.toLocaleString("en-US")} XP</span></div>
          <div className="mt-1 h-1.5 rounded-full bg-bg-3"><div className="h-full rounded-full bg-accent" style={{ width: `${(100 * c.xp) / max}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

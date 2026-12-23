"use client";
import { CheckCircle2 } from "lucide-react";
import { useLocalStore } from "@/lib/local-store";
import { cn } from "@/lib/utils";
import { FillBar, PopIn } from "@/components/motion";

/** Progress bar for a set of lesson keys ("track/lesson"). */
export function ProgressBar({ keys, className, label = true }: { keys: string[]; className?: string; label?: boolean }) {
  const { completed } = useLocalStore();
  const done = keys.filter((k) => completed.includes(k)).length;
  const pct = keys.length ? Math.round((done / keys.length) * 100) : 0;
  return (
    <div className={className}>
      {label && <div className="mb-1.5 flex justify-between text-xs text-fg-lo"><span>{done}/{keys.length} lessons</span><span className="font-mono">{pct}%</span></div>}
      <FillBar className="h-1.5" barClassName="bg-accent" pct={pct} />
    </div>
  );
}

export function DoneTick({ id, fallback }: { id: string; fallback: React.ReactNode }) {
  const { completed } = useLocalStore();
  return completed.includes(id) ? <PopIn><CheckCircle2 className={cn("size-4 text-accent")} /></PopIn> : <>{fallback}</>;
}

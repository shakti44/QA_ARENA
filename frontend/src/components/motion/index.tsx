"use client";
/**
 * Shared motion for the app. Rules: animate progress and results (things the learner just earned or caused),
 * never text they are reading or code they are writing; keep it under ~400 ms; MotionProvider turns transforms
 * off for reduce-motion, and these pieces show their final state then.
 */
import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** A number that counts from 0 (or its previous value) to `value` when first seen and whenever it changes. */
export function Counter({ value, format = (n) => n.toLocaleString("en-US"), duration = 0.9, className }: {
  value: number; format?: (n: number) => string; duration?: number; className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const from = useRef(0);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!inView || reduce) { from.current = value; return; }
    const c = animate(from.current, value, { duration, ease: EASE, onUpdate: (v) => setShown(Math.round(v)) });
    from.current = value;
    return () => c.stop();
  }, [inView, reduce, value, duration]);
  return <span ref={ref} className={cn("tabular-nums", className)}>{format(reduce ? value : shown)}</span>;
}

/** "+N XP" that pops in with a small sparkle burst. Use only for XP the server just awarded. */
export function XpGain({ amount, className }: { amount: number; className?: string }) {
  return (
    <motion.span initial={{ opacity: 0, scale: 0.6, y: 4 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 520, damping: 22, delay: 0.15 }}
      className={cn("relative inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/15 px-2 py-0.5 font-mono text-[12px] text-accent-hi", className)}>
      <Burst />
      <Sparkles className="size-3.5" /> +<Counter value={amount} duration={0.6} /> XP
    </motion.span>
  );
}

/** Eight sparks flying out once. Decorative only. */
export function Burst({ color = "bg-accent-hi", spread = 1 }: { color?: string; spread?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <motion.span key={i} className={cn("absolute size-1 rounded-full", color)}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.6 }}
            animate={{ x: Math.cos(a) * 26 * spread, y: Math.sin(a) * 18 * spread, opacity: [0, 1, 0], scale: [0.6, 1, 0.4] }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }} />
        );
      })}
    </span>
  );
}

/** Children appear one after another (results, badges). Keep lists short; the total stagger is capped. */
export function Stagger({ children, className, as = "ul", step = 0.045, max = 0.5 }: {
  children: React.ReactNode[]; className?: string; as?: "ul" | "div"; step?: number; max?: number;
}) {
  const Tag = as === "ul" ? motion.ul : motion.div;
  const Item = as === "ul" ? motion.li : motion.div;
  const n = children.length;
  const s = n > 1 ? Math.min(step, max / (n - 1)) : 0;
  return (
    <Tag className={className} initial="hidden" animate="shown" variants={{ shown: { transition: { staggerChildren: s } } }}>
      {children.map((c, i) => (
        <Item key={i} variants={{ hidden: { opacity: 0, y: 4 }, shown: { opacity: 1, y: 0, transition: { duration: 0.22, ease: EASE } } }}>{c}</Item>
      ))}
    </Tag>
  );
}

/** A bar that fills from 0 to `pct` the first time it's seen, and glides when `pct` changes. */
export function FillBar({ pct, className, barClassName }: { pct: number; className?: string; barClassName?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const p = Math.max(0, Math.min(100, pct));
  return (
    <div ref={ref} className={cn("h-1 overflow-hidden rounded-full bg-bg-3", className)}>
      <motion.div className={cn("h-full rounded-full bg-accent/70", barClassName)} initial={{ width: 0 }}
        animate={{ width: inView ? `${p}%` : 0 }} transition={{ duration: 0.7, ease: EASE }} />
    </div>
  );
}

/** A check that draws itself; for "done" states the learner just reached. */
export function PopIn({ children, className, show = true }: { children: React.ReactNode; className?: string; show?: boolean }) {
  if (!show) return null;
  return (
    <motion.span className={cn("inline-flex", className)} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 600, damping: 20 }}>
      {children}
    </motion.span>
  );
}

/** The moving background behind the active tab of a group. Put it inside the active tab (position: relative). */
export function ActivePill({ group, className }: { group: string; className?: string }) {
  return <motion.span layoutId={`pill-${group}`} aria-hidden className={cn("absolute inset-0 -z-0 rounded-[inherit]", className)} transition={{ duration: 0.25, ease: EASE }} />;
}

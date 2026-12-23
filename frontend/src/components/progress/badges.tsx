"use client";
import { BookOpen, Brain, Bug, CalendarCheck, Code2, Database, Flame, Languages, Lock, Send, ShieldCheck, Smartphone, Sparkles, Star, Timer, Zap, Trophy, Award } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { BadgeItem, NewBadge, Tier } from "@/lib/progress";
import { Burst, FillBar } from "@/components/motion";

const ICONS = { code: Code2, languages: Languages, bug: Bug, shield: ShieldCheck, send: Send, smartphone: Smartphone, book: BookOpen,
  brain: Brain, timer: Timer, calendar: CalendarCheck, flame: Flame, zap: Zap, star: Star, database: Database, trophy: Trophy, award: Award } as const;
export const TIER: Record<Tier, { ring: string; text: string; label: string }> = {
  bronze: { ring: "border-[#b87333]/50 bg-[#b87333]/10", text: "text-[#d4925a]", label: "Bronze" },
  silver: { ring: "border-slate-300/40 bg-slate-300/10", text: "text-slate-200", label: "Silver" },
  gold: { ring: "border-amber-400/50 bg-amber-400/10", text: "text-amber-300", label: "Gold" },
};

export function BadgeIcon({ icon, tier, earned = true, size = "md" }: { icon: string; tier: Tier; earned?: boolean; size?: "sm" | "md" }) {
  const Icon = earned ? (ICONS[icon as keyof typeof ICONS] ?? Star) : Lock;
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-full border", size === "sm" ? "size-8" : "size-11",
      earned ? TIER[tier].ring : "border-line bg-bg-2")}>
      <Icon className={cn(size === "sm" ? "size-4" : "size-5", earned ? TIER[tier].text : "text-fg-lo")} strokeWidth={1.75} />
    </span>
  );
}

export function BadgeGrid({ items, showLocked = true }: { items: BadgeItem[]; showLocked?: boolean }) {
  const list = showLocked ? items : items.filter((b) => b.earned_at);
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((b) => {
        const earned = !!b.earned_at;
        const pct = b.target ? Math.round((100 * (b.progress ?? 0)) / b.target) : 0;
        return (
          <li key={b.slug} className={cn("flex gap-3 rounded-xl border p-3", earned ? "border-line bg-bg-1" : "border-line/60 bg-bg-1/40")}>
            <BadgeIcon icon={b.icon} tier={b.tier} earned={earned} />
            <div className="min-w-0 flex-1">
              <p className={cn("text-[13.5px] font-medium", earned ? "text-fg-hi" : "text-fg-mid")}>{b.title}
                <span className={cn("ml-2 text-[11px] font-normal", earned ? TIER[b.tier].text : "text-fg-lo")}>{TIER[b.tier].label}</span></p>
              <p className="text-[12.5px] text-fg-lo">{b.description}</p>
              {earned ? (
                <p className="mt-1 text-[11.5px] text-fg-lo">Earned {new Date(b.earned_at!).toLocaleDateString()}</p>
              ) : b.target ? (
                <div className="mt-1.5 flex items-center gap-2" aria-label={`${b.progress} of ${b.target}`}>
                  <FillBar className="flex-1" pct={pct} />
                  <span className="font-mono text-[11px] text-fg-lo">{b.progress}/{b.target}</span>
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Shown in a result panel when a scored action just earned badges (the server decides, not the browser). */
export function NewBadges({ badges }: { badges?: NewBadge[] }) {
  if (!badges?.length) return null;
  return (
    <div role="status" className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-[13px]">
      <Sparkles className="size-4 text-amber-300" />
      <span className="text-fg-mid">Badge{badges.length > 1 ? "s" : ""} earned:</span>
      {badges.map((b, i) => (
        <motion.span key={b.slug} className="relative flex items-center gap-1.5 text-fg-hi" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 16, delay: 0.25 + i * 0.12 }}>
          <span className="relative"><Burst color="bg-amber-300" /><BadgeIcon icon={b.icon} tier={b.tier} size="sm" /></span> {b.title}
        </motion.span>
      ))}
    </div>
  );
}

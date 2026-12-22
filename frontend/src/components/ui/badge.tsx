import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral: "border-line bg-bg-2 text-fg-mid",
        accent: "border-accent/30 bg-accent/10 text-accent-hi",
        info: "border-sky-400/30 bg-sky-400/10 text-sky-300",
        warn: "border-amber-400/30 bg-amber-400/10 text-amber-300",
        danger: "border-rose-400/30 bg-rose-400/10 text-rose-300",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({ className, tone, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

const DIFF_TONE = { Beginner: "accent", Intermediate: "info", Advanced: "warn", Expert: "danger" } as const;

export function DifficultyBadge({ level }: { level: keyof typeof DIFF_TONE | null }) {
  if (!level) return <Badge>Unrated</Badge>;
  return <Badge tone={DIFF_TONE[level]}>{level}</Badge>;
}

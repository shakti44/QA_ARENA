import { Bug, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { PlayInView } from "./play-in-view";

/** Small looping illustrations for the home page's platform cards. Pure CSS (globals.css `qa-*`), no JavaScript.
 * They are drawings of the idea, so they carry no numbers that could be mistaken for real stats. */
const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

function Frame({ children, className }: { children: React.ReactNode; className?: string }) {
  return <PlayInView className={cn("mb-5 h-24 overflow-hidden rounded-lg border border-line bg-bg-0/60 p-3", className)}>{children}</PlayInView>;
}

export function FeaturePreview({ kind }: { kind: "learn" | "interview" | "code" | "lab" | "leaderboard" | "profile" }) {
  switch (kind) {
    case "learn":
      return (
        <Frame className="flex flex-col justify-between">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="qa-pass grid size-3.5 place-items-center rounded-full" style={d(i * 0.5)}><Check className="size-2.5 text-bg-0" strokeWidth={4} /></span>
              <span className="h-1.5 rounded-full bg-line-strong" style={{ width: `${70 - i * 14}%` }} />
            </div>
          ))}
          <div className="h-1 overflow-hidden rounded-full bg-line"><div className="qa-fill h-full bg-accent" /></div>
        </Frame>
      );
    case "interview":
      return (
        <Frame className="grid grid-cols-2 gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={cn("flex items-center gap-1.5 rounded-md border border-line px-2", i === 1 && "qa-pick")} style={d(0)}>
              <span className={cn("size-2.5 rounded-full border border-line-strong", i === 1 && "qa-pass border-0")} style={d(0.6)} />
              <span className="h-1.5 flex-1 rounded-full bg-line-strong" />
            </div>
          ))}
        </Frame>
      );
    case "code":
      return (
        <Frame className="flex flex-col justify-between font-mono text-[10px] text-fg-lo">
          <div className="space-y-1.5">
            <span className="block h-1.5 w-3/4 rounded-full bg-line-strong" />
            <span className="ml-4 block h-1.5 w-1/2 rounded-full bg-line-strong" />
          </div>
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="qa-pass size-3 rounded-sm" style={d(0.3 + i * 0.18)} />)}
            <span className="qa-on ml-auto text-accent-hi" style={d(1.5)}>all passed</span>
          </div>
        </Frame>
      );
    case "lab":
      return (
        <Frame className="flex items-center justify-between gap-2 font-mono text-[10px]">
          <span className="rounded border border-line px-1.5 py-1 text-fg-mid">GET /orders</span>
          <span className="relative h-px flex-1 overflow-hidden bg-line"><span className="qa-fill absolute inset-0 bg-accent" style={d(0)} /></span>
          <span className="qa-on rounded bg-accent/15 px-1.5 py-1 text-accent-hi" style={d(0.9)}>200</span>
          <span className="qa-on grid size-6 place-items-center rounded-full border border-danger/50 bg-danger/10" style={d(1.6)}><Bug className="size-3.5 text-danger" /></span>
        </Frame>
      );
    case "leaderboard":
      return (
        <Frame className="flex items-end justify-center gap-3 pb-0">
          {[{ h: "h-12", s: 0.2 }, { h: "h-16", s: 0 }, { h: "h-9", s: 0.4 }].map((b, i) => (
            <span key={i} className={cn("qa-grow w-10 rounded-t-md border border-b-0", i === 1 ? "border-accent/50 bg-accent/20" : "border-line bg-bg-2", b.h)} style={d(b.s)} />
          ))}
        </Frame>
      );
    case "profile":
      return (
        <Frame className="grid grid-cols-[repeat(14,minmax(0,1fr))] content-center gap-1">
          {Array.from({ length: 42 }, (_, i) => {
            const on = (i * 7) % 5 < 3; // a fixed pattern, not data
            return <span key={i} className={cn("aspect-square rounded-[2px]", on ? "qa-on bg-accent/70" : "bg-line")} style={on ? d((i % 14) * 0.08) : undefined} />;
          })}
        </Frame>
      );
  }
}

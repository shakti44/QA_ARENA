"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Bug, CheckCircle2, Code2, Crosshair, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DIFFICULTY_TONE } from "@/lib/challenges";
import { labApi } from "@/lib/lab";
import { useAccount } from "@/lib/account";
import type { MobileInfo, MobileSummary } from "@/lib/mobilelab";

const KIND = {
  bug_hunt: { icon: Bug, label: (m: MobileSummary) => `Bug hunt · ${m.bug_count} planted bugs` },
  locators: { icon: Crosshair, label: (m: MobileSummary) => `Locators · ${m.platform === "ios" ? "iOS" : "Android"}` },
  appium: { icon: Code2, label: () => "Appium automation" },
};

export function MobileMissionList() {
  const { status } = useAccount();
  const [list, setList] = useState<MobileSummary[] | null>(null);
  const [info, setInfo] = useState<MobileInfo | null>(null);
  useEffect(() => {
    if (status === "loading") return;
    labApi<MobileSummary[]>("/lab/mobile/missions").then(setList).catch(() => setList([]));
    labApi<MobileInfo>("/lab/mobile/info").then(setInfo).catch(() => {});
  }, [status]);
  if (!list) return <div className="grid gap-3 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-40 animate-pulse rounded-xl border border-line bg-bg-1" />)}</div>;
  if (!list.length) return <p className="text-fg-mid">Couldn&apos;t load missions. Is the API running?</p>;
  return (
    <div className="space-y-8">
      <Link href="/lab/mobile/playground" className="group flex items-center gap-4 rounded-xl border border-accent/30 bg-accent/5 p-5 hover:border-accent/60">
        <span className="grid size-11 place-items-center rounded-xl border border-line bg-bg-2"><Smartphone className="size-5 text-accent" /></span>
        <div className="flex-1">
          <h2 className="text-[16px] font-semibold text-fg-hi">Playground: phone, inspector and Appium</h2>
          <p className="text-[13.5px] text-fg-mid">Use QuickBite on Android or iOS, read its page source, try locators and run your own Appium tests. No score, just practice.</p>
        </div>
        <ArrowRight className="size-4 text-fg-lo transition-transform group-hover:translate-x-0.5" />
      </Link>
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((m) => {
          const k = KIND[m.kind];
          return (
            <Link key={m.slug} href={`/lab/mobile/${m.slug}`} className="group flex flex-col gap-2 rounded-xl border border-line bg-bg-1 p-5 transition-colors hover:border-accent/50">
              <div className="flex items-center gap-2">
                <k.icon className="size-4 text-accent" />
                <span className="text-[12px] text-fg-lo">{k.label(m)}</span>
                <Badge tone={DIFFICULTY_TONE[m.difficulty] ?? "neutral"} className="ml-auto">{m.difficulty}</Badge>
              </div>
              <h2 className="text-[16px] font-semibold text-fg-hi">{m.title}</h2>
              <p className="text-[13.5px] leading-6 text-fg-mid">{m.summary}</p>
              <div className="mt-auto flex items-center gap-3 pt-1 text-[12.5px]">
                <span className="text-fg-lo">{m.technique}</span>
                <span className="font-mono text-fg-lo">{m.xp} XP</span>
                {m.best_score !== null && (
                  <span className={m.best_score === 100 ? "inline-flex items-center gap-1 text-emerald-300" : "text-fg-mid"}>
                    {m.best_score === 100 && <CheckCircle2 className="size-3.5" />}{m.kind === "appium" ? "Done" : `Best ${m.best_score}%`}
                  </span>
                )}
                <ArrowRight className="ml-auto size-4 text-fg-lo transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
      {info && (
        <section className="space-y-3">
          <h2 className="text-[13px] font-medium uppercase tracking-wider text-fg-lo">Where tests run</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {info.providers.map((p) => (
              <div key={p.key} className="rounded-xl border border-line bg-bg-1 p-4">
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-medium text-fg-hi">{p.name}</span>
                  {p.available ? <Badge tone="accent" className="ml-auto">Available</Badge> : <Badge className="ml-auto">Not yet</Badge>}
                </div>
                <p className="mt-1 text-[12.5px] leading-5 text-fg-mid">{p.description}</p>
                {p.reason && <p className="mt-1 text-[12px] text-fg-lo">{p.reason}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

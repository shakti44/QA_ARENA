"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useAccount } from "@/lib/account";
import { labApi } from "@/lib/lab";
import type { DeviceState, MobileElement, MobilePlayground } from "@/lib/mobilelab";
import { cn } from "@/lib/utils";
import { AppiumPanel } from "./appium-panel";
import { Inspector } from "./inspector";
import { Header, SHELL, Tabs } from "./mobile-mission";
import { PhoneFrame } from "./phone-frame";

function usePlayground() {
  const [data, setData] = useState<MobilePlayground | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    labApi<MobilePlayground>("/lab/mobile/playground").then(setData).catch(() => setError("Couldn't load the playground. Is the API running?"));
  }, []);
  return { data, error };
}

export function ElementList() {
  const { data, error } = usePlayground();
  if (error) return <p className="text-sm text-rose-300">{error}</p>;
  if (!data) return <div className="h-64 animate-pulse rounded-xl bg-bg-1" />;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {data.elements.map((e) => (
        <li key={e.slug}>
          <Link href={`/lab/mobile/elements/${e.slug}`} className="group flex h-full items-start gap-3 rounded-[var(--radius-card)] border border-line bg-bg-1 p-4 hover:border-accent/50">
            <span className="flex-1">
              <span className="block text-[15px] font-medium text-fg-hi group-hover:text-accent-hi">{e.title}</span>
              <span className="mt-0.5 block text-[13px] text-fg-mid">{e.summary}</span>
            </span>
            <ArrowRight className="mt-1 size-4 shrink-0 text-fg-lo group-hover:text-accent" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

const saved = (key: string, fallback: string) => {
  if (typeof window === "undefined") return fallback;
  return localStorage.getItem(key) ?? fallback;
};

function Editor({ el, platform, signedIn }: { el: MobileElement; platform: "android" | "ios"; signedIn: boolean }) {
  const starter = el[platform];
  const key = `qa-arena:lab:mobile:element:${el.slug}:${platform}`;
  const [code, setCode] = useState(() => saved(key, starter));
  useEffect(() => { localStorage.setItem(key, code); }, [code, key]);
  return (
    <AppiumPanel code={code} setCode={setCode} starter={starter} signedIn={signedIn} next={`/lab/mobile/elements/${el.slug}`}>
      <p className="text-[12.5px] text-fg-mid">This {platform === "android" ? "Android" : "iOS"} test passes as written. It runs in the sandbox on its own fresh copy of TouchKit, not the phone on the left. Change it, break it, and run it again. Nothing here is scored.</p>
    </AppiumPanel>
  );
}

export function ElementPage({ slug }: { slug: string }) {
  const { status } = useAccount();
  const { data, error: loadError } = usePlayground();
  const [base, setBase] = useState<string | null>(null);
  const [state, setState] = useState<DeviceState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"learn" | "inspect" | "appium">("learn");
  useEffect(() => {
    if (status === "loading") return;
    labApi<{ token: string }>("/lab/mobile/session", { method: "POST" })
      .then((s) => { setBase(`/lab/mobile/kit/${s.token}`); return labApi<DeviceState>(`/lab/mobile/kit/${s.token}/state`); })
      .then(setState).catch(() => setError("Couldn't start the simulated phone. Is the API running?"));
  }, [status]);
  const onError = useCallback((msg: string) => { setError(msg); setTimeout(() => setError(null), 4000); }, []);

  const els = data?.elements ?? [];
  const i = els.findIndex((e) => e.slug === slug);
  const el = els[i];
  if (loadError) return <p className="p-6 text-sm text-rose-300">{loadError}</p>;
  if (data && !el) return <p className="p-6 text-sm text-fg-mid">There&apos;s no such element. <Link href="/lab/mobile/elements" className="text-accent-hi">See them all</Link>.</p>;
  const platform = state?.platform ?? "android";
  return (
    <div className={SHELL}>
      <Header title={el?.title ?? "…"} technique="Mobile element playground">
        <Link href="/lab/mobile/elements" className="inline-flex items-center gap-1 text-[12.5px] text-fg-lo hover:text-fg-hi"><ArrowLeft className="size-3.5" /> All elements</Link>
      </Header>
      {error && <div className="border-b border-line bg-rose-500/10 px-4 py-1.5 text-[12.5px] text-rose-200">{error}</div>}
      <div className="grid flex-1 gap-3 p-3 lg:min-h-0 lg:grid-cols-[auto_minmax(0,1fr)]">
        <div className="overflow-auto py-2 lg:min-h-0">
          {base && el
            ? <PhoneFrame key={el.slug} base={base} state={state} setState={setState} onError={onError} start={`/go/${el.screen}`} label="TouchKit" />
            : <div className="mx-auto h-[640px] w-[320px] animate-pulse rounded-[36px] border border-line bg-bg-1" />}
        </div>
        <section className="flex min-h-[520px] flex-col overflow-hidden rounded-xl border border-line bg-bg-1/50 lg:min-h-0">
          <Tabs tab={tab} setTab={setTab} tabs={[["learn", "Tasks and tips"], ["inspect", "Inspector"], ["appium", `Appium test (${platform === "android" ? "Android" : "iOS"})`]]} />
          {tab === "learn" && el && (
            <div className="min-h-0 flex-1 space-y-5 overflow-auto p-4 text-[14px]">
              <p className="text-fg-mid">{el.summary}</p>
              <div>
                <h2 className="mb-1.5 text-[12px] font-semibold uppercase tracking-wider text-fg-lo">Try it by hand, then automate it</h2>
                <ol className="list-decimal space-y-1 pl-5 text-fg-mid">{el.tasks.map((t) => <li key={t}>{t}</li>)}</ol>
              </div>
              <div>
                <h2 className="mb-1.5 text-[12px] font-semibold uppercase tracking-wider text-fg-lo">Good to know</h2>
                <ul className="list-disc space-y-1 pl-5 text-fg-mid">{el.tips.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <p className="text-[12.5px] text-fg-lo">On the phone: drag with the mouse (or your finger) to swipe, and hold for a long press. Switch Android and iOS above the phone; the Appium test follows.</p>
              <nav className="flex justify-between gap-3 border-t border-line pt-3 text-[13px]">
                {i > 0 ? <Link href={`/lab/mobile/elements/${els[i - 1].slug}`} className="inline-flex items-center gap-1 text-fg-mid hover:text-fg-hi"><ArrowLeft className="size-3.5" /> {els[i - 1].title}</Link> : <span />}
                {i < els.length - 1 ? <Link href={`/lab/mobile/elements/${els[i + 1].slug}`} className="inline-flex items-center gap-1 text-fg-mid hover:text-fg-hi">{els[i + 1].title} <ArrowRight className="size-3.5" /></Link> : <span />}
              </nav>
            </div>
          )}
          {tab === "inspect" && <div className="min-h-0 flex-1 overflow-auto p-4">{base && state && <Inspector path={base} platform={state.platform} refreshKey={state} />}</div>}
          {tab === "appium" && el && <div className={cn("flex min-h-0 flex-1 flex-col")}><Editor key={`${el.slug}:${platform}`} el={el} platform={platform} signedIn={status === "signed-in"} /></div>}
        </section>
      </div>
    </div>
  );
}

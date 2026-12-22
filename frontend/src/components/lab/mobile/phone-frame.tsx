"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Home, Loader2, RotateCcw, RotateCw, ShieldOff, Smartphone, Wifi, WifiOff } from "lucide-react";
import { API_BASE } from "@/lib/api";
import { labApi } from "@/lib/lab";
import { cn } from "@/lib/utils";
import type { DeviceState, Platform } from "@/lib/mobilelab";

const SIZE = { portrait: "w-[300px] h-[620px]", landscape: "w-[620px] h-[300px]" };

/** A phone-shaped frame around a screen served by the API (a different origin, so the app can't reach this page). */
export function PhoneShell({ src, platform, orientation, nonce, frameRef, label = "QuickBite", children }: {
  src: string; platform: Platform; orientation: "portrait" | "landscape"; nonce: number;
  frameRef?: React.RefObject<HTMLIFrameElement | null>; label?: string; children?: React.ReactNode;
}) {
  const ios = platform === "ios";
  return (
    <div className="relative max-w-full overflow-x-auto">
      <div className={cn("relative mx-auto shadow-2xl shadow-black/50", ios ? "rounded-[44px] border-[10px] border-zinc-800 bg-zinc-800" : "rounded-[28px] border-[9px] border-zinc-900 bg-zinc-900",
        "outline outline-1 outline-white/10")}>
        <div className={cn("relative overflow-hidden bg-white", SIZE[orientation], ios ? "rounded-[34px]" : "rounded-[20px]")}>
          {ios && orientation === "portrait" && <div className="pointer-events-none absolute left-1/2 top-1.5 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />}
          {!ios && orientation === "portrait" && <div className="pointer-events-none absolute left-1/2 top-2 z-10 size-3 -translate-x-1/2 rounded-full bg-black" />}
          <iframe key={nonce} ref={frameRef} src={src} title={`${label} on the simulated phone`} referrerPolicy="no-referrer"
            className={cn("size-full border-0", ios && orientation === "portrait" && "pt-6")} />
          {children}
        </div>
      </div>
    </div>
  );
}

/** `base` is the device's API path: /lab/mobile/device/<token> (QuickBite) or /lab/mobile/kit/<token> (TouchKit).
 * `start` is the in-app path the phone opens first, such as /go/scroll. */
export function PhoneFrame({ base, state, setState, onError, start, label }: {
  base: string; state: DeviceState | null; setState: (s: DeviceState) => void; onError: (m: string) => void; start?: string; label?: string;
}) {
  const root = `${API_BASE}${base}`;
  const frame = useRef<HTMLIFrameElement>(null);
  const [nonce, setNonce] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || typeof e.data !== "object" || e.data?.type !== "qa-lab-nav") return;
      labApi<DeviceState>(`${base}/state`).then(setState).catch(() => {});
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [base, setState]);

  async function control(action: string, path = "control/" + action) {
    setBusy(action);
    try {
      setState(await labApi<DeviceState>(`${base}/${path}`, { method: "POST" }));
      setNonce((n) => n + 1);
    } catch (e) {
      onError((e as Error).message);
    } finally { setBusy(null); }
  }

  if (!state) return <div className="mx-auto h-[640px] w-[320px] animate-pulse rounded-[36px] border border-line bg-bg-1" />;
  const btn = "flex flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] text-fg-lo hover:bg-bg-2 hover:text-fg-hi disabled:opacity-40";
  const icon = (a: string, I: React.ComponentType<{ className?: string }>) => busy === a ? <Loader2 className="size-4 animate-spin" /> : <I className="size-4" />;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-1 rounded-lg border border-line bg-bg-1 p-1 text-[12px]" role="radiogroup" aria-label="Platform">
        {(["android", "ios"] as const).map((p) => (
          <button key={p} role="radio" aria-checked={state.platform === p} onClick={() => state.platform !== p && control(p)}
            className={cn("rounded-md px-3 py-1", state.platform === p ? "bg-bg-3 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>
            {p === "android" ? "Android" : "iOS"}
          </button>
        ))}
      </div>
      <PhoneShell src={nonce === 0 && start ? `${root}${start}` : `${root}/screen`} platform={state.platform} orientation={state.orientation}
        nonce={nonce} frameRef={frame} label={label}>
        {state.backgrounded && <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/50 py-1 text-center text-[11px] text-white">App in background</div>}
      </PhoneShell>
      <div className="flex flex-wrap justify-center gap-0.5 rounded-xl border border-line bg-bg-1 p-1" aria-label="Device controls">
        <button className={btn} onClick={() => control("back")} disabled={state.platform === "ios" || !!busy} title={state.platform === "ios" ? "iPhones have no Back button" : "System Back button"}>{icon("back", ArrowLeft)}Back</button>
        <button className={btn} onClick={() => control("rotate")} disabled={!!busy} title="Rotate the phone">{icon("rotate", RotateCw)}{state.orientation === "portrait" ? "Landscape" : "Portrait"}</button>
        <button className={btn} onClick={() => control("network")} disabled={!!busy} title="Turn the network on or off">{state.online ? icon("network", Wifi) : icon("network", WifiOff)}{state.online ? "Go offline" : "Go online"}</button>
        <button className={btn} onClick={() => control(state.backgrounded ? "resume" : "background")} disabled={!!busy} title="Send the app to the background, or bring it back">
          {state.backgrounded ? icon("resume", Smartphone) : icon("background", Home)}{state.backgrounded ? "Resume app" : "Home"}
        </button>
        <button className={btn} onClick={() => control("permissions")} disabled={!!busy} title="Revoke the app's permissions, as in system settings">{icon("permissions", ShieldOff)}Permissions</button>
        <button className={btn} onClick={() => control("reset", "reset")} disabled={!!busy} title="Reinstall: restore the app's starting data (forgets the bugs you reproduced)">{icon("reset", RotateCcw)}Reinstall</button>
      </div>
      <p className="text-[11.5px] text-fg-lo">
        {state.platform === "android" ? "Android" : "iOS"} · {state.orientation} · {state.online ? "online" : "offline"}{state.backgrounded ? " · in background" : ""}
      </p>
    </div>
  );
}

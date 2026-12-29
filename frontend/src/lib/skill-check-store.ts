"use client";
import { useSyncExternalStore } from "react";
import type { SkillResult } from "./skill-check";

/* ───────── result storage (this device only) ───────── */

const KEY = "qa-arena:skill-check";
const listeners = new Set<() => void>();
let cache: SkillResult | null | undefined;

function read(): SkillResult | null {
  if (cache !== undefined) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { cache = null; }
  return cache ?? null;
}
export function saveResult(r: SkillResult | null) {
  cache = r;
  if (r) localStorage.setItem(KEY, JSON.stringify(r)); else localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = undefined; l(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}
/** undefined while rendering on the server, null when no check has been taken. */
export function useSkillResult(): SkillResult | null | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}

"use client";
// Runs Python in a dedicated Web Worker (Pyodide). One shared worker per tab; it is
// terminated and replaced if a run exceeds the time limit (e.g. an infinite loop).

export type RunResult = { stdout: string; stderr: string; ok: boolean; ms: number; timedOut?: boolean };
export type RunnerStatus = "idle" | "loading" | "ready" | "error";

const TIMEOUT_MS = 8000;

let worker: Worker | null = null;
let status: RunnerStatus = "idle";
let seq = 0;
const listeners = new Set<(s: RunnerStatus) => void>();
const pending = new Map<number, (r: RunResult) => void>();

function setStatus(s: RunnerStatus) {
  status = s;
  listeners.forEach((l) => l(s));
}

function boot() {
  if (worker) return worker;
  setStatus("loading");
  worker = new Worker("/py-worker.mjs", { type: "module" });
  worker.onmessage = (ev: MessageEvent) => {
    const m = ev.data;
    if (m.type === "ready") setStatus("ready");
    else if (m.type === "load-error") setStatus("error");
    else if (m.type === "result") {
      pending.get(m.id)?.(m);
      pending.delete(m.id);
    }
  };
  worker.onerror = () => setStatus("error");
  return worker;
}

/** Start downloading the Python runtime early (e.g. when a runner scrolls into view). */
export function warmUp() {
  boot();
}

export function getStatus() {
  return status;
}

export function onStatus(fn: (s: RunnerStatus) => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function runPython(code: string, stdin = ""): Promise<RunResult> {
  const w = boot();
  const id = ++seq;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      // Kill the stuck worker and start a fresh one for the next run.
      w.terminate();
      worker = null;
      pending.forEach((r) => r({ stdout: "", stderr: "Cancelled: another run timed out.", ok: false, ms: 0 }));
      pending.clear();
      boot();
      resolve({
        stdout: "",
        stderr: `Stopped after ${TIMEOUT_MS / 1000} seconds. Check for an infinite loop (a while loop whose condition never becomes False).`,
        ok: false,
        ms: TIMEOUT_MS,
        timedOut: true,
      });
    }, TIMEOUT_MS + (status === "ready" ? 0 : 20000)); // allow first-time runtime download
    pending.set(id, (r) => {
      clearTimeout(timer);
      resolve(r);
    });
    w.postMessage({ id, code, stdin });
  });
}

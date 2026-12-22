"use client";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CheckCircle2, Keyboard, Loader2, Play, RotateCcw, TerminalSquare, XCircle } from "lucide-react";
import { getStatus, onStatus, runPython, warmUp, type RunResult } from "@/lib/python-runner";
import { cn } from "@/lib/utils";

type Props = {
  initialCode: string;
  caption?: string;
  /** When set, the run is checked against this exact output. */
  expected?: string;
  /** Pre-filled stdin for input() calls. */
  stdin?: string;
};

const normalize = (s: string) => s.replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).join("\n").trim();

export function PythonRunner({ initialCode, caption = "python", expected, stdin: initialStdin = "" }: Props) {
  const [code, setCode] = useState(initialCode);
  const [stdin, setStdin] = useState(initialStdin);
  const [showStdin, setShowStdin] = useState(initialCode.includes("input(") || !!initialStdin);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const status = useSyncExternalStore(onStatus, getStatus, () => "idle" as const);
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  // Download the runtime once a runner is close to the viewport.
  useEffect(() => {
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { warmUp(); io.disconnect(); } }, { rootMargin: "400px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const lines = useMemo(() => Math.max(code.split("\n").length, 1), [code]);
  const matches = expected !== undefined && result?.ok ? normalize(result.stdout) === normalize(expected) : null;

  async function run() {
    if (running) return;
    setRunning(true);
    setResult(null);
    const r = await runPython(code, stdin.endsWith("\n") || !stdin ? stdin : stdin + "\n");
    setResult(r);
    setRunning(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); run(); return; }
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      const ta = e.currentTarget, s = ta.selectionStart, en = ta.selectionEnd;
      const next = code.slice(0, s) + "    " + code.slice(en);
      setCode(next);
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + 4; });
    }
  }

  const dirty = code !== initialCode;

  return (
    <div ref={ref} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-bg-0">
      {/* Toolbar */}
      <div className="flex items-center gap-2 border-b border-line bg-bg-1 px-3 py-1.5">
        <span className="font-mono text-[11px] text-fg-lo">{caption}</span>
        <span className="text-[11px] text-fg-lo/70">· editable</span>
        <div className="ml-auto flex items-center gap-1">
          <button onClick={() => setShowStdin((v) => !v)} title="Input for input()"
            className={cn("flex h-7 items-center gap-1 rounded px-2 text-[11px] transition-colors hover:bg-bg-2 hover:text-fg-hi", showStdin ? "text-accent-hi" : "text-fg-lo")}>
            <Keyboard className="size-3.5" /> Input
          </button>
          {dirty && (
            <button onClick={() => { setCode(initialCode); setResult(null); }} title="Reset code"
              className="flex h-7 items-center gap-1 rounded px-2 text-[11px] text-fg-lo hover:bg-bg-2 hover:text-fg-hi">
              <RotateCcw className="size-3.5" /> Reset
            </button>
          )}
          <button onClick={run} disabled={running}
            className="flex h-7 items-center gap-1.5 rounded-md bg-accent px-3 text-[12px] font-medium text-accent-ink transition-colors hover:bg-accent-hi disabled:opacity-60"
            title="Run (Ctrl/⌘ + Enter)">
            {running ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5 fill-current" />}
            {running ? (status === "ready" ? "Running" : "Loading Python…") : "Run"}
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="relative flex font-mono text-[13px] leading-6">
        <div aria-hidden className="select-none border-r border-line/60 bg-bg-0 py-3 pr-3 pl-3 text-right text-fg-lo/50">
          {Array.from({ length: lines }, (_, i) => <div key={i}>{i + 1}</div>)}
        </div>
        <textarea
          ref={taRef}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Python code editor"
          rows={lines}
          className="block min-h-12 w-full resize-none overflow-x-auto whitespace-pre bg-transparent px-4 py-3 text-fg-hi/90 caret-accent outline-none"
        />
      </div>

      {/* stdin */}
      {showStdin && (
        <div className="border-t border-line bg-bg-1/60 px-3 py-2">
          <label htmlFor={`${id}-stdin`} className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-fg-lo">Input · one value per line, used by input()</label>
          <textarea id={`${id}-stdin`} value={stdin} onChange={(e) => setStdin(e.target.value)} rows={2} spellCheck={false}
            className="w-full resize-y rounded border border-line bg-bg-0 px-2 py-1 font-mono text-[12.5px] text-fg-hi outline-none focus:border-accent/50" />
        </div>
      )}

      {/* Console */}
      {(result || running) && (
        <div className="border-t border-line bg-[#0c0c0e]">
          <div className="flex items-center gap-2 px-3 pt-2 font-mono text-[10px] uppercase tracking-wider text-fg-lo">
            <TerminalSquare className="size-3.5" /> Output
            {result && !result.timedOut && <span className="ml-auto normal-case tracking-normal">{result.ms} ms</span>}
          </div>
          <pre className="max-h-72 overflow-auto px-4 py-2 font-mono text-[13px] leading-6 whitespace-pre-wrap">
            {running && <span className="text-fg-lo">{status === "ready" ? "Running…" : "Loading Python runtime (first run only)…"}</span>}
            {result?.stdout && <span className="text-fg-hi/90">{result.stdout}</span>}
            {result?.stderr && <span className="text-rose-300">{result.stderr}</span>}
            {result && !result.stdout && !result.stderr && <span className="text-fg-lo">(no output; did you forget print()?)</span>}
          </pre>
          {matches !== null && (
            <div className={cn("flex items-start gap-2 border-t px-3 py-2 text-[13px]", matches ? "border-accent/20 bg-accent/5 text-accent-hi" : "border-amber-400/20 bg-amber-400/5 text-amber-200")}>
              {matches ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <XCircle className="mt-0.5 size-4 shrink-0" />}
              {matches ? "Output matches the expected result. Nice work!" : (
                <div>Not quite. Expected output:<pre className="mt-1 font-mono text-[12.5px] text-fg-mid">{expected}</pre></div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

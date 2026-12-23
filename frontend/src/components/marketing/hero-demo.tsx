"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Check, CircleDot, Play, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The hero's product demo: three short scenes replayed from a timeline (`t` = ms into the scene).
 * Everything shown is real: the challenge, its 6 test cases and 15 XP come from backend/app/challenges/classic.py
 * ("Reverse the words"); the API response is what the practice API returns for GET /products/1; the question is
 * mt-02 from the interview bank. The code was run to check its output.
 * Reduced motion: each scene shows its finished state and nothing advances by itself.
 */
export type DemoQuestion = { q: string; options: string[]; answer: number; explanation: string; category: string };

const CODE = `def reverse_words(sentence: str) -> str:
    # split() with no argument also drops extra spaces
    words = sentence.split()
    return " ".join(reversed(words))`;
const CASES = ["simple sentence", "extra spaces", "hidden case", "hidden case", "hidden case", "hidden case"];
const URL = "https://api.qa-arena.test/products/1";
const RESPONSE = [
  "{",
  '  "id": 1,',
  '  "name": "Testing Without Tears",',
  '  "category": "books",',
  '  "price": 24.99,',
  '  "stock": 12',
  "}",
];
const ASSERTIONS = ["Status code is 200", "Header equals Content-Type application/json", 'JSON value equals name "Testing Without Tears"'];

const SCENES = [
  { id: "code", label: "Coding challenge", ms: 9000 },
  { id: "api", label: "API lab", ms: 8000 },
  { id: "interview", label: "Interview practice", ms: 8000 },
] as const;
const STEP_MS = 80;
const DONE = 1e9; // a time past every step: the finished state

const ease = [0.22, 1, 0.36, 1] as const;

export function HeroDemo({ question }: { question: DemoQuestion }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { margin: "-80px" });
  const [scene, setScene] = useState(0);
  const [t, setT] = useState(0);
  const playing = !reduce && inView;
  const holdRef = useRef(false); // true while the pointer is over the demo

  const clock = useRef(0);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = 0;
    let shown = clock.current;
    const tick = (now: number) => {
      clock.current += Math.min(100, now - last); // a backgrounded tab doesn't jump ahead
      last = now;
      if (clock.current >= SCENES[scene].ms) {
        if (holdRef.current) { // hovering: stay on the finished scene
          clock.current = SCENES[scene].ms;
          if (shown !== clock.current) { shown = clock.current; setT(shown); }
          frame = requestAnimationFrame(tick);
          return;
        }
        clock.current = 0;
        setT(0);
        setScene((scene + 1) % SCENES.length);
        return;
      }
      if (clock.current - shown >= STEP_MS) { shown = clock.current; setT(shown); } // ~12 updates a second is plenty
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, scene]);

  const time = reduce ? DONE : t;
  const go = (i: number) => { clock.current = 0; setScene(i); setT(0); };
  const current = SCENES[scene];

  return (
    <div ref={box} onPointerEnter={() => { holdRef.current = true; }} onPointerLeave={() => { holdRef.current = false; }}
      className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-bg-1 shadow-[0_30px_80px_-30px_rgba(0,0,0,.8),0_0_0_1px_rgba(16,185,129,.06)]">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="size-2.5 rounded-full bg-[#3f3f46]" />
        <span className="size-2.5 rounded-full bg-[#3f3f46]" />
        <span className="size-2.5 rounded-full bg-[#3f3f46]" />
        <div role="tablist" aria-label="Demo" className="ml-3 flex min-w-0 gap-1 overflow-x-auto">
          {SCENES.map((s, i) => (
            <button key={s.id} role="tab" aria-selected={i === scene} onClick={() => go(i)}
              className={cn("relative shrink-0 rounded-md px-2.5 py-1 font-mono text-[11.5px] transition-colors", i === scene ? "text-fg-hi" : "text-fg-lo hover:text-fg-mid")}>
              {i === scene && <motion.span layoutId="demo-tab" className="absolute inset-0 rounded-md bg-bg-2" transition={{ duration: 0.3, ease }} />}
              <span className="relative">{s.label}</span>
              {i === scene && !reduce && (
                <span className="absolute inset-x-2 -bottom-[13px] h-px overflow-hidden bg-line">
                  <span className="block h-full origin-left bg-accent transition-transform duration-100 ease-linear" style={{ transform: `scaleX(${Math.min(1, t / s.ms)})` }} />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="relative h-[392px] sm:h-[372px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={current.id} className="absolute inset-0" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease }}>
            {current.id === "code" && <CodeScene t={time} />}
            {current.id === "api" && <ApiScene t={time} />}
            {current.id === "interview" && <InterviewScene t={time} q={question} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** 0 → 1 as `t` goes from `start` to `start + len`. */
const prog = (t: number, start: number, len: number) => Math.max(0, Math.min(1, (t - start) / len));

function Pop({ show, children, className }: { show: boolean; children: React.ReactNode; className?: string }) {
  return (
    <AnimatePresence initial={false}>
      {show && <motion.div className={className} initial={{ opacity: 0, y: 6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.3, ease }}>{children}</motion.div>}
    </AnimatePresence>
  );
}

function Caret({ on }: { on: boolean }) {
  return on ? <span className="ml-px inline-block h-4 w-[2px] translate-y-[3px] animate-pulse bg-accent-hi" /> : null;
}

function CodeScene({ t }: { t: number }) {
  const typed = Math.round(prog(t, 300, 2600) * CODE.length);
  const running = t > 3100 && t < 3700;
  const passed = Math.max(0, Math.min(CASES.length, Math.floor((t - 3700) / 230) + 1));
  const done = t > 3700 + CASES.length * 230 + 200;
  const lines = CODE.slice(0, typed).split("\n");
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2 font-mono text-[11.5px] text-fg-lo">
        <span className="min-w-0 truncate">reverse_words.py<span className="hidden sm:inline"> · <span className="text-fg-mid">Reverse the words</span> · Beginner</span></span>
        <span className={cn("inline-flex items-center gap-1 rounded-md border px-2 py-0.5 transition-colors", running ? "border-accent bg-accent/20 text-accent-hi" : "border-line text-fg-mid")}>
          <Play className="size-3" /> Run
        </span>
      </div>
      <pre className="min-h-0 flex-1 overflow-x-auto px-0 py-3 font-mono text-[12.5px] leading-6">
        {lines.map((line, i) => (
          <div key={i} className="flex">
            <span className="w-9 shrink-0 select-none pr-3 text-right text-fg-lo/60">{i + 1}</span>
            <span className="whitespace-pre text-fg-mid">{tint(line)}{i === lines.length - 1 && <Caret on={typed < CODE.length || t < 3100} />}</span>
          </div>
        ))}
      </pre>
      <div className="border-t border-line bg-bg-0/60 px-4 py-2.5 font-mono text-[11.5px]">
        {t < 3100 ? <span className="text-fg-lo">Press Run to test against 6 cases (4 hidden)</span>
          : running ? <span className="inline-flex items-center gap-1.5 text-fg-mid"><CircleDot className="size-3 animate-ping text-accent" /> Running in the sandbox…</span>
          : (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {CASES.slice(0, passed).map((c, i) => (
                <motion.span key={i} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} className="inline-flex items-center gap-1 text-accent-hi">
                  <Check className="size-3" />{c}
                </motion.span>
              ))}
            </div>
          )}
        <Pop show={done} className="mt-2 flex items-center justify-between">
          <span className="text-fg-hi">6/6 passed</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/15 px-2 py-0.5 text-accent-hi"><Sparkles className="size-3" /> +15 XP</span>
        </Pop>
      </div>
    </div>
  );
}

function ApiScene({ t }: { t: number }) {
  const typed = Math.round(prog(t, 300, 1400) * URL.length);
  const sending = t > 1900 && t < 2500;
  const shown = Math.max(0, Math.min(RESPONSE.length, Math.floor((t - 2500) / 110) + 1));
  const asserted = Math.max(0, Math.min(ASSERTIONS.length, Math.floor((t - 3600) / 350) + 1));
  return (
    <div className="flex h-full flex-col font-mono text-[12px]">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="rounded bg-accent/15 px-1.5 py-0.5 text-[11px] font-semibold text-accent-hi">GET</span>
        <span className="min-w-0 flex-1 truncate text-fg-mid">{URL.slice(0, typed)}<Caret on={t < 1900} /></span>
        <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11.5px] transition-colors", sending ? "border-accent bg-accent/20 text-accent-hi" : "border-line text-fg-mid")}>
          <Send className="size-3" /> Send
        </span>
      </div>
      <div className="flex items-center gap-3 border-b border-line px-4 py-2 text-[11.5px]">
        {t < 2500 ? <span className="text-fg-lo">{sending ? "Sending…" : "Response"}</span> : (
          <>
            <span className="rounded bg-accent/15 px-1.5 py-0.5 font-semibold text-accent-hi">200 OK</span>
            <span className="text-fg-lo">application/json</span>
          </>
        )}
      </div>
      <pre className="min-h-0 flex-1 overflow-x-auto px-4 py-2.5 leading-[1.55rem] text-fg-mid">
        {RESPONSE.slice(0, t < 2500 ? 0 : shown).map((l, i) => (
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{jsonTint(l)}</motion.div>
        ))}
      </pre>
      <div className="space-y-1 border-t border-line bg-bg-0/60 px-4 py-2.5 text-[11.5px]">
        <p className="text-fg-lo">Assertions {t > 3600 ? `(${asserted}/${ASSERTIONS.length})` : ""}</p>
        {ASSERTIONS.slice(0, t > 3600 ? asserted : 0).map((a) => (
          <motion.p key={a} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-1.5 truncate text-accent-hi">
            <Check className="size-3 shrink-0" /><span className="truncate">{a}</span>
          </motion.p>
        ))}
      </div>
    </div>
  );
}

function InterviewScene({ t, q }: { t: number; q: DemoQuestion }) {
  const hoverAt = [1600, 2300]; // the cursor considers option 2, then the right one
  const picked = t > 3200;
  const hovered = picked ? -1 : t > hoverAt[1] ? q.answer : t > hoverAt[0] ? 1 : -1;
  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center gap-2 font-mono text-[11px] text-fg-lo">
        <span className="rounded border border-line px-1.5 py-0.5">{q.category}</span><span>Beginner</span>
      </div>
      <p className="text-[14px] leading-6 text-fg-hi">{q.q}</p>
      <div className="grid gap-1.5">
        {q.options.map((o, i) => {
          const right = picked && i === q.answer;
          return (
            <div key={o} className={cn("flex items-center gap-2 rounded-md border px-3 py-1.5 text-[13px] transition-colors duration-300",
              right ? "border-accent/60 bg-accent/10 text-fg-hi" : hovered === i ? "border-line-strong bg-bg-2 text-fg-hi" : "border-line text-fg-mid")}>
              <span className={cn("grid size-4 shrink-0 place-items-center rounded-full border text-[9px]", right ? "border-accent bg-accent text-bg-0" : "border-line-strong")}>
                {right && <Check className="size-3" strokeWidth={3} />}
              </span>
              {o}
            </div>
          );
        })}
      </div>
      <Pop show={t > 3700} className="rounded-md border border-line bg-bg-0/60 px-3 py-2 text-[12.5px] leading-5 text-fg-mid">
        <span className="font-medium text-accent-hi">Correct. </span>{q.explanation}
      </Pop>
    </div>
  );
}

const KW = /\b(def|return|str|import|for|in)\b/;
function tint(line: string) {
  if (/^\s*#/.test(line)) return <span className="text-fg-lo">{line}</span>;
  return line.split(/(\b(?:def|return|str)\b|"[^"]*"|#.*$)/g).map((p, i) =>
    /^"/.test(p) ? <span key={i} className="text-amber-200/90">{p}</span>
      : /^#/.test(p) ? <span key={i} className="text-fg-lo">{p}</span>
      : KW.test(p) && p.trim() === p ? <span key={i} className="text-accent-hi">{p}</span>
      : <span key={i}>{p}</span>);
}
function jsonTint(line: string) {
  return line.split(/("[^"]*"(?=:)|"[^"]*"|\b\d+(?:\.\d+)?\b)/g).map((p, i) =>
    /^"[^"]*"$/.test(p) && line.includes(p + ":") ? <span key={i} className="text-sky-300/90">{p}</span>
      : /^"/.test(p) ? <span key={i} className="text-amber-200/90">{p}</span>
      : /^\d/.test(p) ? <span key={i} className="text-accent-hi">{p}</span>
      : <span key={i}>{p}</span>);
}

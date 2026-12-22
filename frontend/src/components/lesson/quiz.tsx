"use client";
import { useState } from "react";
import { CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/content/types";
import { RichText } from "./rich-text";
import { cn } from "@/lib/utils";

export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const answered = Object.keys(picked).length;
  const correct = questions.filter((q, i) => picked[i] === q.answer).length;
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight"><CircleHelp className="size-5 text-accent-hi" /> Quick check</h2>
        {answered > 0 && <span className="font-mono text-sm text-fg-mid">{correct}/{questions.length} correct</span>}
      </div>
      {questions.map((q, i) => {
        const done = picked[i] !== undefined;
        return (
          <div key={i} className="rounded-[var(--radius-card)] border border-line bg-bg-1 p-5">
            <p className="font-medium text-fg-hi"><RichText text={q.q} /></p>
            <div className="mt-3 grid gap-2">
              {q.options.map((o, j) => {
                const isAns = j === q.answer, isPick = picked[i] === j;
                return (
                  <button key={j} disabled={done} onClick={() => setPicked((p) => ({ ...p, [i]: j }))}
                    className={cn("flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm transition-colors",
                      !done && "border-line text-fg-mid hover:border-line-strong hover:bg-bg-2 hover:text-fg-hi",
                      done && isAns && "border-accent/50 bg-accent/10 text-accent-hi",
                      done && isPick && !isAns && "border-rose-400/50 bg-rose-400/10 text-rose-300",
                      done && !isAns && !isPick && "border-line text-fg-lo")}>
                    <span><RichText text={o} /></span>
                    {done && isAns && <CheckCircle2 className="size-4 shrink-0" />}
                    {done && isPick && !isAns && <XCircle className="size-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
            {done && <p className="mt-3 text-sm text-fg-mid"><RichText text={q.why} /></p>}
          </div>
        );
      })}
    </section>
  );
}

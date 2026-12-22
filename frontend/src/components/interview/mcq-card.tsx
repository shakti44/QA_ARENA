"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { BookOpen, Bookmark, Check, X } from "lucide-react";
import { Badge, DifficultyBadge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/lesson/code-block";
import { useLocalStore } from "@/lib/local-store";
import { cn } from "@/lib/utils";
import type { Mcq } from "@/content/types";

export type McqView = Mcq & { lesson?: { href: string; title: string; track: string } };

const LETTERS = "ABCDEF";

/**
 * One multiple-choice question. `choice` is the option the learner picked (undefined = not answered yet).
 * With `hideResult` (mock interview), the pick is recorded but right/wrong stays hidden until the end.
 */
export function McqCard({ q, choice, onChoose, hideResult = false, index, total }: {
  q: McqView;
  choice: number | undefined;
  onChoose: (i: number) => void;
  hideResult?: boolean;
  index?: number;
  total?: number;
}) {
  const { bookmarks, toggleBookmark } = useLocalStore();
  const answered = choice !== undefined;
  const reveal = answered && !hideResult;
  const correct = choice === q.answer;
  const marked = bookmarks.includes(q.id);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {index !== undefined && total !== undefined && (
          <span className="font-mono text-xs text-fg-lo">Question {index + 1} of {total}</span>
        )}
        <Badge>{q.topic}</Badge>
        <DifficultyBadge level={q.difficulty} />
        <button onClick={() => toggleBookmark(q.id)} aria-pressed={marked} aria-label={marked ? "Remove bookmark" : "Bookmark"}
          className="ml-auto grid size-8 place-items-center rounded-md text-fg-lo transition-colors hover:bg-bg-2 hover:text-fg-hi">
          <Bookmark className={cn("size-4", marked && "fill-accent/40 text-accent")} />
        </button>
      </div>

      <h2 className="text-xl leading-snug font-semibold tracking-tight text-balance md:text-2xl">{renderInline(q.q)}</h2>
      {q.code && <div className="mt-4"><CodeBlock code={q.code} lang={q.codeLang ?? "text"} /></div>}

      <ul className="mt-6 space-y-2" role="radiogroup" aria-label="Answer options">
        {q.options.map((opt, i) => {
          const picked = choice === i;
          const isRight = i === q.answer;
          return (
            <li key={i}>
              <button
                role="radio"
                aria-checked={picked}
                disabled={answered}
                onClick={() => onChoose(i)}
                className={cn(
                  "group flex w-full items-start gap-3 rounded-[var(--radius-card)] border px-4 py-3 text-left text-[15px] transition-colors",
                  !answered && "border-line bg-bg-1 hover:border-accent/50 hover:bg-bg-2",
                  answered && !reveal && (picked ? "border-accent/60 bg-accent/10" : "border-line bg-bg-1 opacity-70"),
                  reveal && isRight && "border-accent/60 bg-accent/10",
                  reveal && picked && !isRight && "border-rose-400/60 bg-rose-400/10",
                  reveal && !picked && !isRight && "border-line bg-bg-1 opacity-60",
                )}
              >
                <span className={cn(
                  "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border font-mono text-xs",
                  reveal && isRight ? "border-accent bg-accent text-bg-0"
                    : reveal && picked ? "border-rose-400 bg-rose-400 text-bg-0"
                    : picked ? "border-accent text-accent-hi" : "border-line-strong text-fg-lo group-hover:text-fg-hi",
                )}>
                  {reveal && isRight ? <Check className="size-3.5" /> : reveal && picked ? <X className="size-3.5" /> : LETTERS[i]}
                </span>
                <span className="min-w-0 flex-1 break-words">{renderInline(opt)}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {reveal && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
          className={cn("mt-5 rounded-[var(--radius-card)] border p-4", correct ? "border-accent/40 bg-accent/5" : "border-rose-400/40 bg-rose-400/5")}>
          <p className={cn("text-sm font-semibold", correct ? "text-accent-hi" : "text-rose-300")}>
            {correct ? "Correct" : `Not quite. The answer is ${LETTERS[q.answer]}.`}
          </p>
          <p className="mt-1 text-sm text-fg-mid">{renderInline(q.why)}</p>
          {q.lesson && (
            <Link href={q.lesson.href} className="mt-3 inline-flex items-center gap-1.5 text-sm text-accent-hi hover:underline">
              <BookOpen className="size-4" /> Study this: {q.lesson.title} <span className="text-fg-lo">· {q.lesson.track}</span>
            </Link>
          )}
        </motion.div>
      )}
    </div>
  );
}

/** Minimal inline formatting: `code` and **bold**. */
export function renderInline(text: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 1
      ? <code key={i} className="rounded bg-bg-3 px-1 py-0.5 font-mono text-[0.9em] text-fg-hi">{part.slice(1, -1)}</code>
      : part.startsWith("**") && part.endsWith("**")
        ? <strong key={i} className="text-fg-hi">{part.slice(2, -2)}</strong>
        : <span key={i}>{part}</span>,
  );
}

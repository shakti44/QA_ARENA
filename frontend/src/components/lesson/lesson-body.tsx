import { AlertTriangle, Lightbulb, MessageSquareQuote } from "lucide-react";
import type { LessonBlock } from "@/content/types";
import { RichText } from "./rich-text";
import { CodeBlock, NeedsCode, ProjectFile } from "./code-block";
import { PythonRunner } from "./python-runner";
import { cn } from "@/lib/utils";

const CALLOUT = {
  tip: { icon: Lightbulb, cls: "border-accent/25 bg-accent/5", ic: "text-accent-hi" },
  warn: { icon: AlertTriangle, cls: "border-amber-400/25 bg-amber-400/5", ic: "text-amber-300" },
  interview: { icon: MessageSquareQuote, cls: "border-sky-400/25 bg-sky-400/5", ic: "text-sky-300" },
};

export function LessonBody({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="space-y-5 text-[15.5px] leading-[1.75] text-fg-mid">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h":
            return <h2 key={i} className="pt-4 text-xl font-semibold tracking-tight text-fg-hi">{b.text}</h2>;
          case "p":
            return <p key={i} className="text-pretty"><RichText text={b.text} /></p>;
          case "list": {
            const L = b.ordered ? "ol" : "ul";
            return (
              <L key={i} className={cn("space-y-2 pl-5", b.ordered ? "list-decimal marker:font-mono marker:text-accent" : "list-disc marker:text-accent/70")}>
                {b.items.map((it, j) => <li key={j} className="pl-1"><RichText text={it} /></li>)}
              </L>
            );
          }
          case "code":
            if (b.needs) return <NeedsCode key={i} code={b.code} lang={b.lang} caption={b.caption} needs={b.needs} file={b.file} />;
            if (b.file) return <ProjectFile key={i} code={b.code} lang={b.lang} file={b.file} command={b.command} />;
            return b.lang === "python"
              ? <PythonRunner key={i} initialCode={b.code} caption={b.caption ?? "python"} stdin={b.stdin} />
              : <CodeBlock key={i} code={b.code} lang={b.lang} caption={b.caption} />;
          case "callout": {
            const c = CALLOUT[b.tone];
            return (
              <aside key={i} className={cn("flex gap-3 rounded-[var(--radius-card)] border p-4", c.cls)}>
                <c.icon className={cn("mt-1 size-4 shrink-0", c.ic)} />
                <div><p className="font-medium text-fg-hi">{b.title}</p><p className="mt-1 text-[14.5px]"><RichText text={b.text} /></p></div>
              </aside>
            );
          }
          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-[var(--radius-card)] border border-line">
                <table className="w-full text-left text-[14px]">
                  <thead className="bg-bg-1 text-fg-hi">
                    <tr>{b.head.map((h, j) => <th key={j} className="border-b border-line px-4 py-2.5 font-medium">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j} className="border-b border-line/60 last:border-0">
                        {r.map((c, k) => <td key={k} className={cn("px-4 py-2.5 align-top", k === 0 && "text-fg-hi")}><RichText text={c} /></td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}

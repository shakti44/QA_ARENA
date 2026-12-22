"use client";
import { useState } from "react";
import { Dumbbell, Eye, Lightbulb } from "lucide-react";
import type { Practice } from "@/content/types";
import { Button } from "@/components/ui/button";
import { RichText } from "./rich-text";
import { CodeBlock } from "./code-block";
import { PythonRunner } from "./python-runner";

/** Try-first exercises: hint and solution are hidden until the learner asks. */
export function PracticeList({ items }: { items: Practice[] }) {
  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight"><Dumbbell className="size-5 text-accent-hi" /> Practice</h2>
      <p className="text-sm text-fg-lo">{practiceIntro(items)} Stuck? Use the hint, then the solution.</p>
      {items.map((p, i) => <PracticeItem key={i} n={i + 1} p={p} />)}
    </section>
  );
}

function practiceIntro(items: Practice[]) {
  if (items.some((p) => p.file)) return "Write each answer on your computer and run it with pytest.";
  if (items.some((p) => p.lang === "python" && !p.needs)) return "Write your answer, press Run (or Ctrl/⌘ + Enter), and we check your output.";
  if (items.every((p) => p.lang === "java" && !p.needs)) return "Write each answer in your IDE (or a file run with java Main.java) and compare your output.";
  if (items.every((p) => p.lang === "sql")) return "Write each query and run it against the sample shop database (see the first SQL lesson), then compare.";
  return "Try each one yourself first, then compare with the solution.";
}

function PracticeItem({ n, p }: { n: number; p: Practice }) {
  const [hint, setHint] = useState(false);
  const [sol, setSol] = useState(false);
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-bg-1 p-5">
      <p className="text-[15px] leading-7 text-fg-mid"><span className="mr-2 font-mono text-accent">{String(n).padStart(2, "0")}</span><RichText text={p.task} /></p>
      {p.file && (
        <p className="mt-3 text-[13px] text-fg-lo">
          Write this on your computer as <code className="font-mono text-fg-mid">{p.file}</code> and run <code className="font-mono text-accent-hi">pytest {p.file}</code>.
          {p.pytestResult && <> Aim for <code className="font-mono text-accent-hi">{p.pytestResult}</code>.</>}
        </p>
      )}
      {p.needs && (
        <p className="mt-3 text-[13px] text-fg-lo">Do this in your own project. It needs <span className="text-fg-mid">{p.needs}</span>.</p>
      )}
      {p.lang === "python" && !p.file && !p.needs && (
        <div className="mt-4">
          <PythonRunner initialCode={p.starter ?? "# Write your solution here\n"} caption="your solution" expected={p.output} stdin={p.stdin} />
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {p.hint && !hint && <Button size="sm" variant="secondary" onClick={() => setHint(true)}><Lightbulb /> Hint</Button>}
        {!sol && <Button size="sm" variant="outline" onClick={() => setSol(true)}><Eye /> Show solution</Button>}
      </div>
      {hint && p.hint && <p className="mt-3 rounded-md border border-line bg-bg-2 px-3 py-2 text-sm text-fg-mid"><RichText text={p.hint} /></p>}
      {sol && (
        <div className="mt-4 space-y-3">
          <CodeBlock code={p.solution} lang={p.lang} caption={p.file ? `Solution · ${p.file}` : "Solution"} />
          {p.output && <CodeBlock code={p.output} lang="text" caption="Output" />}
        </div>
      )}
    </div>
  );
}

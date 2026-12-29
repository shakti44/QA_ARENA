"use client";
import { useEffect, useState } from "react";
import { Bug, Clock, Database, Lock } from "lucide-react";
import { CodeBlock } from "@/components/lesson/code-block";
import { renderInline } from "@/components/interview/mcq-card";
import { Stagger } from "@/components/motion";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

export type Writeup = { approach: string; time: string; space: string; code: Record<string, string>; kind: "solution" | "tests"; bugs: string[] };

/** Our approach and reference code. The server only sends it once this learner has fully solved the challenge. */
export function WriteupPanel({ slug, signedIn, solved }: { slug: string; signedIn: boolean; solved: boolean | undefined }) {
  const [w, setW] = useState<Writeup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState("python");

  useEffect(() => {
    if (!signedIn || !solved) return;
    api<Writeup>(`/challenges/${slug}/writeup`).then(setW)
      .catch((e) => setError(e instanceof ApiError && e.status === 404 ? "This challenge doesn't have a write-up yet." : e.message));
  }, [slug, signedIn, solved]);

  if (!signedIn || solved === false) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <span className="grid size-12 place-items-center rounded-full border border-line bg-bg-2"><Lock className="size-5 text-fg-lo" /></span>
        <p className="font-medium text-fg-hi">Solve it to unlock the write-up</p>
        <p className="max-w-xs text-sm text-fg-mid">
          {signedIn ? "Pass every test with Submit and our approach, its cost and the reference code appear here." : "Sign in and solve this challenge to see our approach and reference code."}
        </p>
      </div>
    );
  }
  if (error) return <p role="alert" className="text-sm text-rose-300">{error}</p>;
  if (!w) return <div className="h-48 animate-pulse rounded-lg bg-bg-2" />;

  const langs = Object.keys(w.code);
  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-sm font-medium text-fg-hi">{w.kind === "tests" ? "What a strong suite checks" : "Approach"}</h2>
        <p className="mt-2 text-[15px] leading-7 text-fg-mid">{renderInline(w.approach)}</p>
      </section>
      {w.kind === "solution" && (
        <div className="grid grid-cols-2 gap-2">
          <Cost icon={Clock} label="Time" value={w.time} />
          <Cost icon={Database} label="Extra space" value={w.space} />
        </div>
      )}
      {w.bugs.length > 0 && (
        <section>
          <h2 className="text-sm font-medium text-fg-hi">The planted bugs your tests had to catch</h2>
          <Stagger className="mt-2 space-y-1.5">
            {w.bugs.map((b) => <span key={b} className="flex items-start gap-2 text-sm text-fg-mid"><Bug className="mt-0.5 size-3.5 shrink-0 text-accent" />{b}</span>)}
          </Stagger>
        </section>
      )}
      <section>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-fg-hi">{w.kind === "tests" ? "Our model test suite" : "Reference solution"}</h2>
          {langs.length > 1 && (
            <div className="flex gap-1">
              {langs.map((l) => (
                <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
                  className={cn("rounded px-2 py-0.5 text-xs capitalize", lang === l ? "bg-bg-3 text-fg-hi" : "text-fg-lo hover:text-fg-hi")}>{l}</button>
              ))}
            </div>
          )}
        </div>
        <div className="mt-2"><CodeBlock code={w.code[lang] ?? w.code[langs[0]]} lang={langs.includes(lang) ? lang : langs[0]} /></div>
        <p className="mt-2 text-xs text-fg-lo">Yours doesn&apos;t have to look like this: any solution that passes every test is correct.</p>
      </section>
    </div>
  );
}

function Cost({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-line bg-bg-0 p-3">
      <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-fg-lo"><Icon className="size-3.5" />{label}</p>
      <p className="mt-1 break-words font-mono text-sm text-fg-hi">{value}</p>
    </div>
  );
}

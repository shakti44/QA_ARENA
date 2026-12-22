"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CodeBlock({ code, lang, caption }: { code: string; lang: string; caption?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <figure className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-bg-0">
      <figcaption className="flex items-center justify-between border-b border-line bg-bg-1 px-4 py-1.5">
        <span className="font-mono text-[11px] text-fg-lo">{caption ?? lang}</span>
        <button
          onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
          className="flex items-center gap-1 text-[11px] text-fg-lo hover:text-fg-hi" aria-label="Copy code">
          {copied ? <><Check className="size-3.5 text-accent" /> Copied</> : <><Copy className="size-3.5" /> Copy</>}
        </button>
      </figcaption>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-6 text-fg-hi/90"><code>{code}</code></pre>
    </figure>
  );
}

/** Code that depends on tools the learner installs (Selenium, Playwright, Rest Assured…). */
export function NeedsCode({ code, lang, caption, needs, file }: { code: string; lang: string; caption?: string; needs: string; file?: string }) {
  return (
    <div className="space-y-2">
      <CodeBlock code={code} lang={lang} caption={file ?? caption} />
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-[12.5px] text-fg-lo">
        <span className="rounded border border-line bg-bg-2 px-1.5 py-0.5 font-mono text-[10.5px] uppercase tracking-wider">Run in your project</span>
        needs <span className="text-fg-mid">{needs}</span>
      </p>
    </div>
  );
}

/** A file from a small project the learner builds on their own machine (pytest, packages, venvs). */
export function ProjectFile({ code, lang, file, command }: { code: string; lang: string; file: string; command?: string }) {
  return (
    <div className="space-y-2">
      <CodeBlock code={code} lang={lang} caption={file} />
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-[12.5px] text-fg-lo">
        <span className="rounded border border-line bg-bg-2 px-1.5 py-0.5 font-mono text-[10.5px] uppercase tracking-wider">Run on your computer</span>
        {command
          ? <>save as <code className="font-mono text-fg-mid">{file}</code>, then run <code className="font-mono text-accent-hi">{command}</code></>
          : <>save as <code className="font-mono text-fg-mid">{file}</code> in the same folder</>}
      </p>
    </div>
  );
}

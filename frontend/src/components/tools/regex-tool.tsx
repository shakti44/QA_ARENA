"use client";
import { Fragment, useMemo, useState } from "react";
import { PRESETS, javaCode, notes, pythonCode, run, type Flags } from "@/lib/tools/regex";
import { cn } from "@/lib/utils";
import { CodeTabs, ErrorNote, Findings, Panel, TextArea, fieldCls } from "./ui";

export function RegexTool() {
  const [pattern, setPattern] = useState(PRESETS[0].pattern);
  const [flags, setFlags] = useState<Flags>(PRESETS[0].flags);
  const [text, setText] = useState(PRESETS[0].text);
  const res = useMemo(() => run(pattern, flags, text), [pattern, flags, text]);
  const n = notes(pattern);
  const found = res.matches.map((m) => m.text);
  const pieces = useMemo(() => {
    const out: { t: string; hit: boolean }[] = []; let at = 0;
    for (const m of res.matches) { if (!m.text) continue; out.push({ t: text.slice(at, m.index), hit: false }, { t: m.text, hit: true }); at = m.index + m.text.length; }
    out.push({ t: text.slice(at), hit: false });
    return out;
  }, [res, text]);
  const flag = (k: keyof Flags, label: string) => (
    <label className="flex items-center gap-1.5 text-[12.5px] text-fg-mid"><input type="checkbox" checked={flags[k]} onChange={(e) => setFlags({ ...flags, [k]: e.target.checked })} /> {label}</label>
  );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        <span className="py-1 text-[12px] text-fg-lo">Examples:</span>
        {PRESETS.map((p) => (
          <button key={p.name} onClick={() => { setPattern(p.pattern); setFlags(p.flags); setText(p.text); }}
            className="rounded-full border border-line bg-bg-2 px-2.5 py-1 text-[12px] text-fg-mid hover:border-accent/50 hover:text-fg-hi">{p.name}</button>
        ))}
      </div>
      <Panel title="Pattern">
        <div className="flex items-center gap-2 font-mono">
          <span className="text-fg-lo">/</span>
          <input aria-label="Pattern" spellCheck={false} className={cn(fieldCls, "font-mono text-[13px]")} value={pattern} onChange={(e) => setPattern(e.target.value)} />
          <span className="text-fg-lo">/</span>
        </div>
        <div className="flex flex-wrap gap-4">{flag("i", "ignore case (i)")}{flag("m", "^ and $ per line (m)")}{flag("s", ". matches newlines (s)")}</div>
        {res.error && <ErrorNote>{res.error}</ErrorNote>}
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Test text"><TextArea aria-label="Test text" value={text} onChange={(e) => setText(e.target.value)} rows={8} /></Panel>
        <Panel title={res.error ? "Matches" : `${res.matches.length} match${res.matches.length === 1 ? "" : "es"}`}>
          <pre data-testid="regex-highlight" className="max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-md border border-line bg-bg-0 px-3 py-2 font-mono text-[12.5px] text-fg-mid">
            {pieces.map((p, i) => p.hit ? <mark key={i} className="rounded bg-accent/25 px-0.5 text-fg-hi">{p.t}</mark> : <Fragment key={i}>{p.t}</Fragment>)}
          </pre>
          {res.matches.length > 0 && (
            <div className="max-h-56 overflow-auto">
              <table className="w-full text-[12.5px]">
                <thead><tr className="text-left text-[11px] uppercase tracking-wider text-fg-lo"><th className="py-1 pr-3 font-medium">#</th><th className="py-1 pr-3 font-medium">Match</th><th className="py-1 pr-3 font-medium">At</th><th className="py-1 font-medium">Groups</th></tr></thead>
                <tbody>{res.matches.map((m, i) => (
                  <tr key={i} className="border-t border-line align-top">
                    <td className="py-1 pr-3 text-fg-lo">{i + 1}</td>
                    <td className="break-all py-1 pr-3 font-mono text-fg-hi">{JSON.stringify(m.text)}</td>
                    <td className="py-1 pr-3 font-mono text-fg-lo">{m.index}</td>
                    <td className="break-all py-1 font-mono text-fg-mid">
                      {Object.keys(m.named).length ? Object.entries(m.named).map(([k, v]) => `${k}=${JSON.stringify(v ?? null)}`).join("  ") : m.groups.map((g, j) => `${j + 1}=${JSON.stringify(g ?? null)}`).join("  ")}
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
      {!res.error && (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Python differences"><Findings items={n.python.map((t) => ({ level: "info" as const, text: t }))} /></Panel>
            <Panel title="Java differences"><Findings items={n.java.map((t) => ({ level: "info" as const, text: t }))} /></Panel>
          </div>
          <CodeTabs tabs={[
            { label: "pytest", lang: "python", code: pythonCode(pattern, flags, text, found), file: "test_pattern.py", run: "pytest -v", needs: "pytest" },
            { label: "JUnit 5", lang: "java", code: javaCode(pattern, flags, text, found), file: "PatternTest.java", needs: "JUnit 5" },
          ]} />
        </>
      )}
    </div>
  );
}

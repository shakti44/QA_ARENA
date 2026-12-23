"use client";
import { useEffect, useState } from "react";
import { Pause, Play, Square, Trash2 } from "lucide-react";
import { BLANK, HEURISTICS, NOTE_TYPES, addNote, charter, clock, elapsed, end, pause, report, start, type NoteType, type Session } from "@/lib/tools/exploratory";
import { cn } from "@/lib/utils";
import { CodeTabs, Field, Panel, Segmented, SmallButton, TextArea, fieldCls, useDraft, useMounted } from "./ui";

const TONE: Record<NoteType, string> = { bug: "text-danger", question: "text-sky-400", idea: "text-accent-hi", risk: "text-warn", note: "text-fg-mid" };

export function ExploratoryTool() {
  const [s, setS] = useDraft<Session>("exploratory", BLANK);
  const mounted = useMounted();
  const [now, setNow] = useState(() => Date.now());
  const [type, setType] = useState<NoteType>("bug");
  const [text, setText] = useState("");
  const running = s.startedAt !== null;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [running]);
  const t = mounted ? elapsed(s, running ? Math.max(now, s.startedAt ?? 0) : now) : 0;
  const over = t > s.timeboxMin * 60000;
  const set = (p: Partial<Session>) => setS({ ...s, ...p });
  const log = () => { setS(addNote(s, type, text, Date.now())); setText(""); };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="1. Charter">
          <Field label="Explore…" hint="the area or feature"><input className={fieldCls} value={s.target} onChange={(e) => set({ target: e.target.value })} placeholder="the checkout discount code field" /></Field>
          <Field label="With…" hint="resources, data, tools"><input className={fieldCls} value={s.resources} onChange={(e) => set({ resources: e.target.value })} placeholder="expired, stacked and lower-case codes, on mobile Safari" /></Field>
          <Field label="To discover…" hint="the information you're after"><input className={fieldCls} value={s.information} onChange={(e) => set({ information: e.target.value })} placeholder="whether totals stay correct when codes are misused" /></Field>
          <p className="rounded-md border border-line bg-bg-2 px-3 py-2 text-[13px] leading-5 text-fg-mid">{charter(s)}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Tester"><input className={fieldCls} value={s.tester} onChange={(e) => set({ tester: e.target.value })} /></Field>
            <Field label="Time-box (minutes)"><input type="number" min={5} max={240} className={fieldCls} value={s.timeboxMin} onChange={(e) => set({ timeboxMin: Math.min(240, Math.max(5, Number(e.target.value) || 45)) })} /></Field>
          </div>
        </Panel>
        <Panel title="2. Session" actions={<span aria-label="Elapsed time" className={cn("font-mono text-[15px] tabular-nums", over ? "text-warn" : "text-fg-hi")}>{clock(t)} <span className="text-[12px] text-fg-lo">/ {s.timeboxMin}:00</span></span>}>
          <div className="flex flex-wrap gap-1.5">
            {!running ? <SmallButton tone="accent" onClick={() => { setNow(Date.now()); setS(start(s, Date.now())); }}><Play className="size-3.5" /> {s.elapsedBefore ? "Resume" : "Start"}</SmallButton>
              : <SmallButton onClick={() => setS(pause(s, Date.now()))}><Pause className="size-3.5" /> Pause</SmallButton>}
            <SmallButton disabled={!s.elapsedBefore && !running} onClick={() => setS(end(s, Date.now()))}><Square className="size-3.5" /> End</SmallButton>
            <SmallButton tone="danger" onClick={() => { if (confirm("Clear this session, its notes and charter?")) setS(BLANK); }}><Trash2 className="size-3.5" /> New session</SmallButton>
          </div>
          {over && <p className="text-[12.5px] text-warn">Over the time-box. Wrap up, or note why you kept going.</p>}
          {s.endedAt && <p className="text-[12.5px] text-accent-hi">Session ended. The report is below.</p>}
          <Segmented label="Note type" value={type} onChange={setType} options={NOTE_TYPES.map((n) => ({ value: n.type, label: n.label }))} />
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); log(); }}>
            <input aria-label="Note" className={fieldCls} value={text} onChange={(e) => setText(e.target.value)} placeholder="What did you see? Press Enter to log it" />
            <SmallButton type="submit" tone="accent" disabled={!text.trim()}>Log</SmallButton>
          </form>
          <ul aria-label="Session notes" className="max-h-64 space-y-1 overflow-auto">
            {s.notes.length === 0 && <li className="text-[12.5px] text-fg-lo">No notes yet. Notes are stamped with the session time.</li>}
            {[...s.notes].reverse().map((n) => (
              <li key={n.id} className="flex gap-2 text-[12.5px] leading-5">
                <span className="shrink-0 font-mono text-fg-lo">{clock(n.at)}</span>
                <span className={cn("shrink-0 font-medium capitalize", TONE[n.type])}>{n.type}</span>
                <span className="min-w-0 break-words text-fg-mid">{n.text}</span>
                <button type="button" aria-label="Delete note" onClick={() => set({ notes: s.notes.filter((x) => x.id !== n.id) })} className="ml-auto shrink-0 text-fg-lo hover:text-danger"><Trash2 className="size-3" /></button>
              </li>
            ))}
          </ul>
          <Field label="Areas covered" hint="one per line, for the report"><TextArea mono={false} rows={2} className="min-h-0" value={s.areas} onChange={(e) => set({ areas: e.target.value })} /></Field>
        </Panel>
      </div>
      <Panel title="Ideas to try when you run dry">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {HEURISTICS.map((h) => (
            <div key={h.name} className="min-w-0">
              <p className="mb-1.5 text-[12px] font-semibold text-fg-hi">{h.name}</p>
              <ul className="space-y-1">{h.tips.map((tip) => (
                <li key={tip}><button type="button" onClick={() => { setType("idea"); setText(tip); }} className="text-left text-[12.5px] leading-5 text-fg-lo hover:text-fg-hi">{tip}</button></li>
              ))}</ul>
            </div>
          ))}
        </div>
      </Panel>
      {mounted && <CodeTabs title="3. Session report" tabs={[{ label: "Markdown", lang: "markdown", code: report(s, now), file: "exploratory-session.md", needs: "nothing: paste into a ticket, wiki or chat" }]} />}
    </div>
  );
}

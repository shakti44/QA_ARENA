"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label, Output, Panel, button, input, secondary } from "../ui";

export function TextInputs() {
  const [name, setName] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [bio, setBio] = useState("");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Type and read back">
        <div><Label htmlFor="full-name">Full name</Label><input id="full-name" name="fullName" className={input} placeholder="e.g. Ada Lovelace" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <Output id="greeting">{name.trim() ? `Hello, ${name.trim()}!` : "Waiting for a name…"}</Output>
        <div><Label htmlFor="email">Email (has a value: clear it first)</Label><input id="email" name="email" type="email" className={input} defaultValue="old.address@example.com" /></div>
      </Panel>
      <Panel title="Read-only, disabled and multi-line">
        <div><Label htmlFor="readonly-code">Voucher code (read-only)</Label><input id="readonly-code" className={input} value="QA-2026-SPRING" readOnly /></div>
        <div>
          <Label htmlFor="disabled-input">Comment (disabled until you enable it)</Label>
          <div className="flex gap-2"><input id="disabled-input" className={input} disabled={!enabled} placeholder="Now you can type" />
            <button id="enable-input" className={secondary} onClick={() => setEnabled((v) => !v)}>{enabled ? "Disable" : "Enable"}</button></div>
        </div>
        <div>
          <Label htmlFor="bio">Bio (max 200 characters)</Label>
          <textarea id="bio" rows={3} maxLength={200} className={input} value={bio} onChange={(e) => setBio(e.target.value)} />
          <p id="bio-count" className="mt-1 text-right font-mono text-[12px] text-fg-lo">{bio.length}/200</p>
        </div>
      </Panel>
    </div>
  );
}

export function Buttons() {
  const [single, setSingle] = useState("Not clicked yet");
  const [double, setDouble] = useState("Not double-clicked yet");
  const [right, setRight] = useState("Not right-clicked yet");
  const [agree, setAgree] = useState(false);
  const [sent, setSent] = useState(false);
  const count = useRef(0);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Click, double-click, right-click">
        <div className="flex flex-wrap gap-2">
          <button id="btn-click" className={button} onClick={() => setSingle(`Clicked ${++count.current} time${count.current === 1 ? "" : "s"}`)}>Click me</button>
          <button id="btn-double" className={secondary} onDoubleClick={() => setDouble("Double-clicked")}>Double-click me</button>
          <button id="btn-right" className={secondary} onContextMenu={(e) => { e.preventDefault(); setRight("Right-clicked"); }}>Right-click me</button>
        </div>
        <Output id="click-result">{single}</Output>
        <Output id="double-result">{double}</Output>
        <Output id="right-result">{right}</Output>
      </Panel>
      <Panel title="A button that starts disabled">
        <label className="flex items-center gap-2 text-[14px] text-fg-mid"><input id="agree" type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> I have read the test plan</label>
        <button id="btn-submit" className={button} disabled={!agree} onClick={() => setSent(true)}>Submit plan</button>
        <Output id="submit-result">{sent ? "Plan submitted" : "Nothing submitted"}</Output>
      </Panel>
    </div>
  );
}

const TOPICS = [["api", "API testing"], ["ui", "UI automation"], ["mobile", "Mobile testing"], ["perf", "Performance"]] as const;

export function Checkboxes() {
  const [terms, setTerms] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const all = useRef<HTMLInputElement>(null);
  useEffect(() => { if (all.current) all.current.indeterminate = picked.length > 0 && picked.length < TOPICS.length; }, [picked]);
  const toggle = (v: string) => setPicked((p) => (p.includes(v) ? p.filter((x) => x !== v) : TOPICS.map(([k]) => k).filter((k) => k === v || p.includes(k))));
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="A single checkbox">
        <label className="flex items-center gap-2 text-[14px] text-fg-mid"><input id="check-terms" type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} /> Accept the terms</label>
        <Output id="terms-status">{terms ? "Terms accepted" : "Terms not accepted"}</Output>
        <label className="flex items-center gap-2 text-[14px] text-fg-lo"><input id="check-locked" type="checkbox" checked disabled readOnly /> Always on (disabled)</label>
      </Panel>
      <Panel title="A group with select-all">
        <label className="flex items-center gap-2 text-[14px] font-medium text-fg-hi"><input ref={all} id="check-all" type="checkbox" checked={picked.length === TOPICS.length}
          onChange={(e) => setPicked(e.target.checked ? TOPICS.map(([k]) => k) : [])} /> Select all topics</label>
        <div className="space-y-1.5 pl-5">
          {TOPICS.map(([k, label]) => (
            <label key={k} className="flex items-center gap-2 text-[14px] text-fg-mid"><input id={`topic-${k}`} type="checkbox" name="topics" value={k} checked={picked.includes(k)} onChange={() => toggle(k)} /> {label}</label>
          ))}
        </div>
        <Output id="topics-selected">{picked.length ? `Selected: ${picked.join(", ")}` : "Selected: none"}</Output>
      </Panel>
    </div>
  );
}

export function RadioButtons() {
  const [level, setLevel] = useState("");
  const [notify, setNotify] = useState("no");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Pick one level">
        <fieldset className="space-y-1.5">
          <legend className="mb-1 text-[13px] text-fg-mid">Experience level</legend>
          {[["beginner", "Beginner"], ["intermediate", "Intermediate"], ["advanced", "Advanced"], ["expert", "Expert (closed)"]].map(([v, l]) => (
            <label key={v} className="flex items-center gap-2 text-[14px] text-fg-mid"><input id={`level-${v}`} type="radio" name="level" value={v} disabled={v === "expert"} checked={level === v} onChange={() => setLevel(v)} /> {l}</label>
          ))}
        </fieldset>
        <Output id="level-result">{level ? `Level: ${level}` : "Level: not chosen"}</Output>
      </Panel>
      <Panel title="Yes / No with a default">
        <p className="text-[13px] text-fg-mid">Email me when a run fails</p>
        <div className="flex gap-4">
          {[["yes", "Yes"], ["no", "No"]].map(([v, l]) => (
            <label key={v} className="flex items-center gap-2 text-[14px] text-fg-mid"><input id={`notify-${v}`} type="radio" name="notify" value={v} checked={notify === v} onChange={() => setNotify(v)} /> {l}</label>
          ))}
        </div>
        <Output id="notify-result">{notify === "yes" ? "Notifications on" : "Notifications off"}</Output>
      </Panel>
    </div>
  );
}

const FRAMEWORKS = ["Playwright", "Selenium", "Cypress", "WebdriverIO"];

export function Dropdowns() {
  const [country, setCountry] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [framework, setFramework] = useState("");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Native select">
        <div><Label htmlFor="country">Country</Label>
          <select id="country" name="country" className={input} value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">-- Choose a country --</option>
            <option value="in">India</option><option value="us">United States</option><option value="uk">United Kingdom</option>
            <option value="de">Germany</option><option value="jp">Japan</option>
          </select></div>
        <Output id="country-result">{country ? `Country: ${country}` : "Country: none"}</Output>
      </Panel>
      <Panel title="Multi-select">
        <div><Label htmlFor="skills">Skills (Ctrl/Cmd-click for more than one)</Label>
          <select id="skills" name="skills" multiple size={5} className={input} value={skills} onChange={(e) => setSkills(Array.from(e.target.selectedOptions, (o) => o.value))}>
            {["python", "java", "selenium", "playwright", "appium"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select></div>
        <Output id="skills-result">{skills.length ? `Skills: ${skills.join(", ")}` : "Skills: none"}</Output>
      </Panel>
      <Panel title="Custom dropdown (not a <select>)" className="md:col-span-2">
        <div className="relative max-w-xs">
          <button id="framework-toggle" type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}
            className={cn(input, "flex items-center justify-between text-left")}>
            <span>{framework || "Choose a framework"}</span><ChevronDown className="size-4 text-fg-lo" />
          </button>
          {open && (
            <ul id="framework-menu" role="listbox" className="absolute z-10 mt-1 w-full rounded-md border border-line bg-bg-2 py-1 shadow-lg">
              {FRAMEWORKS.map((f) => (
                <li key={f} role="option" aria-selected={framework === f} data-value={f.toLowerCase()}
                  onClick={() => { setFramework(f); setOpen(false); }} className="cursor-pointer px-3 py-1.5 text-[14px] text-fg-hi hover:bg-bg-3">{f}</li>
              ))}
            </ul>
          )}
        </div>
        <Output id="framework-result">{framework ? `Framework: ${framework}` : "Framework: none"}</Output>
      </Panel>
    </div>
  );
}

const FEATURES = ["Login", "Search", "Cart", "Checkout", "Payments", "Profile"];

export function ListBox() {
  const [left, setLeft] = useState(FEATURES);
  const [right, setRight] = useState<string[]>([]);
  const [selL, setSelL] = useState<string[]>([]);
  const [selR, setSelR] = useState<string[]>([]);
  const order = (xs: string[]) => FEATURES.filter((f) => xs.includes(f));
  const move = (from: "l" | "r", items: string[]) => {
    if (from === "l") { setRight(order([...right, ...items])); setLeft(left.filter((x) => !items.includes(x))); setSelL([]); }
    else { setLeft(order([...left, ...items])); setRight(right.filter((x) => !items.includes(x))); setSelR([]); }
  };
  const list = (id: string, items: string[], sel: string[], set: (v: string[]) => void, label: string) => (
    <div className="flex-1"><Label htmlFor={id}>{label}</Label>
      <select id={id} multiple size={6} className={input} value={sel} onChange={(e) => set(Array.from(e.target.selectedOptions, (o) => o.value))}>
        {items.map((f) => <option key={f} value={f}>{f}</option>)}
      </select></div>
  );
  return (
    <Panel title="Choose features to test">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {list("available", left, selL, setSelL, "Available")}
        <div className="flex gap-2 sm:flex-col">
          <button id="add" className={secondary} disabled={!selL.length} onClick={() => move("l", selL)}>Add &gt;</button>
          <button id="add-all" className={secondary} disabled={!left.length} onClick={() => move("l", left)}>Add all &gt;&gt;</button>
          <button id="remove" className={secondary} disabled={!selR.length} onClick={() => move("r", selR)}>&lt; Remove</button>
          <button id="remove-all" className={secondary} disabled={!right.length} onClick={() => move("r", right)}>&lt;&lt; Remove all</button>
        </div>
        {list("chosen", right, selR, setSelR, "In scope")}
      </div>
      <Output id="chosen-count">{`${right.length} in scope`}</Output>
    </Panel>
  );
}

export function Slider() {
  const [volume, setVolume] = useState(50);
  const [threshold, setThreshold] = useState(2);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Range slider (0–100, steps of 5)">
        <input id="volume" type="range" min={0} max={100} step={5} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-full accent-[#10B981]" aria-label="Volume" />
        <Output id="volume-value">{`Volume: ${volume}`}</Output>
      </Panel>
      <Panel title="Response-time alert threshold (seconds)">
        <input id="threshold" type="range" min={1} max={10} step={1} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full accent-[#10B981]" aria-label="Threshold" />
        <Output id="threshold-value">{`Alert after ${threshold}s`}</Output>
      </Panel>
    </div>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");

export function DatePicker() {
  const [native, setNative] = useState("");
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ y: 2026, m: 2 }); // opens on March 2026, always
  const [picked, setPicked] = useState("");
  const days = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(view.y, view.m, 1)).getUTCDay() + 6) % 7;
  const step = (d: number) => setView(({ y, m }) => ({ y: y + Math.floor((m + d) / 12), m: (m + d + 12) % 12 }));
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Native date input">
        <div><Label htmlFor="start-date">Release date</Label><input id="start-date" type="date" className={input} value={native} onChange={(e) => setNative(e.target.value)} /></div>
        <Output id="start-date-result">{native ? `Release on ${native}` : "No date"}</Output>
      </Panel>
      <Panel title="Custom calendar (opens on March 2026)">
        <button id="open-calendar" className={secondary} onClick={() => setOpen((o) => !o)}>{picked || "Pick a date"}</button>
        {open && (
          <div id="calendar" className="w-72 rounded-lg border border-line bg-bg-2 p-3">
            <div className="mb-2 flex items-center justify-between">
              <button id="cal-prev" className="rounded px-2 py-1 text-fg-mid hover:bg-bg-3" aria-label="Previous month" onClick={() => step(-1)}>‹</button>
              <span id="cal-month" className="text-[14px] font-medium text-fg-hi">{MONTHS[view.m]} {view.y}</span>
              <button id="cal-next" className="rounded px-2 py-1 text-fg-mid hover:bg-bg-3" aria-label="Next month" onClick={() => step(1)}>›</button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[12px]">
              {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d} className="text-fg-lo">{d}</span>)}
              {Array.from({ length: offset }, (_, i) => <span key={`x${i}`} />)}
              {Array.from({ length: days }, (_, i) => {
                const iso = `${view.y}-${pad(view.m + 1)}-${pad(i + 1)}`;
                return <button key={iso} data-date={iso} className={cn("rounded py-1 text-fg-hi hover:bg-accent/20", picked === iso && "bg-accent text-accent-ink")}
                  onClick={() => { setPicked(iso); setOpen(false); }}>{i + 1}</button>;
              })}
            </div>
          </div>
        )}
        <Output id="picked-date">{picked ? `Picked ${picked}` : "No date picked"}</Output>
      </Panel>
    </div>
  );
}

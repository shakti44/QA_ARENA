"use client";
import { useEffect, useRef, useState } from "react";
import { Info, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label, Output, Panel, button, input, secondary } from "../ui";

export function Alerts() {
  const [a, setA] = useState("No alert yet");
  const [c, setC] = useState("No choice yet");
  const [p, setP] = useState("No answer yet");
  const [d, setD] = useState("Not started");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="alert, confirm, prompt">
        <div className="flex flex-wrap gap-2">
          <button id="btn-alert" className={secondary} onClick={() => { window.alert("The nightly run finished"); setA("Alert accepted"); }}>Show alert</button>
          <button id="btn-confirm" className={secondary} onClick={() => setC(window.confirm("Delete this test run?") ? "You pressed OK" : "You pressed Cancel")}>Show confirm</button>
          <button id="btn-prompt" className={secondary} onClick={() => { const v = window.prompt("Which build should we test?"); setP(v ? `Testing build ${v}` : "No build entered"); }}>Show prompt</button>
        </div>
        <Output id="alert-result">{a}</Output>
        <Output id="confirm-result">{c}</Output>
        <Output id="prompt-result">{p}</Output>
      </Panel>
      <Panel title="An alert that arrives late">
        <button id="btn-delayed-alert" className={secondary} onClick={() => { setD("Waiting…"); setTimeout(() => { window.alert("Late alert, after 2 seconds"); setD("Late alert accepted"); }, 2000); }}>Alert in 2 seconds</button>
        <Output id="delayed-result">{d}</Output>
      </Panel>
    </div>
  );
}

export function DragDrop() {
  const [dropped, setDropped] = useState(false);
  const [over, setOver] = useState(false);
  const [cols, setCols] = useState<Record<string, string[]>>({ todo: ["Write test plan", "Review bugs", "Automate login"], done: [] });
  const dragging = useRef<string | null>(null);
  // Pointer-based drag, like most UI libraries: mousedown on a card, mouseup over a column.
  useEffect(() => {
    const up = (e: MouseEvent) => {
      const card = dragging.current; dragging.current = null;
      if (!card) return;
      const col = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-column]")?.dataset.column;
      if (!col) return;
      setCols((c) => {
        const from = Object.keys(c).find((k) => c[k].includes(card))!;
        if (from === col) return c;
        return { ...c, [from]: c[from].filter((x) => x !== card), [col]: [...c[col], card] };
      });
    };
    window.addEventListener("mouseup", up);
    return () => window.removeEventListener("mouseup", up);
  }, []);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="HTML5 drag and drop">
        <div className="flex items-center gap-4">
          <div id="drag-source" draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", "bug")}
            className="cursor-grab rounded-md border border-line bg-bg-2 px-4 py-3 text-[14px] text-fg-hi">🐞 Bug report</div>
          <div id="drop-target" onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.getData("text/plain") === "bug") setDropped(true); }}
            className={cn("grid h-24 flex-1 place-items-center rounded-md border-2 border-dashed text-[13px]", over ? "border-accent text-accent-hi" : "border-line text-fg-lo")}>
            {dropped ? "Filed!" : "Drop it here"}
          </div>
        </div>
        <Output id="drop-status">{dropped ? "Dropped: bug report filed" : "Not dropped yet"}</Output>
      </Panel>
      <Panel title="Pointer-based board (mouse events)">
        <div className="grid grid-cols-2 gap-3">
          {(["todo", "done"] as const).map((k) => (
            <div key={k} id={`col-${k}`} data-column={k} className="min-h-32 rounded-md border border-line bg-bg-0 p-2">
              <p className="mb-2 text-[12px] uppercase tracking-wider text-fg-lo">{k === "todo" ? "To do" : "Done"}</p>
              {cols[k].map((card, i) => (
                <div key={card} id={`card-${card.split(" ")[0].toLowerCase()}`} data-card={card} onMouseDown={(e) => { e.preventDefault(); dragging.current = card; }}
                  className="mb-1.5 cursor-grab select-none rounded border border-line bg-bg-2 px-2 py-1.5 text-[13px] text-fg-hi" data-index={i}>{card}</div>
              ))}
            </div>
          ))}
        </div>
        <Output id="board-status">{`Done: ${cols.done.length ? cols.done.join(", ") : "nothing"}`}</Output>
      </Panel>
    </div>
  );
}

export function Hover() {
  const [menu, setMenu] = useState(false);
  const [tip, setTip] = useState(false);
  const [choice, setChoice] = useState("Nothing chosen");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="A menu that opens on hover">
        <nav className="relative inline-block" onMouseEnter={() => setMenu(true)} onMouseLeave={() => setMenu(false)}>
          <button id="menu-courses" className={secondary} aria-expanded={menu}>Courses ▾</button>
          {menu && (
            <ul id="submenu" className="absolute left-0 z-10 w-48 rounded-md border border-line bg-bg-2 py-1 shadow-lg">
              {[["sub-web", "Web testing"], ["sub-mobile", "Mobile testing"], ["sub-api", "API testing"]].map(([id, l]) => (
                <li key={id}><button id={id} className="w-full px-3 py-1.5 text-left text-[14px] text-fg-hi hover:bg-bg-3" onClick={() => { setChoice(`You chose ${l}`); setMenu(false); }}>{l}</button></li>
              ))}
            </ul>
          )}
        </nav>
        <Output id="hover-result">{choice}</Output>
      </Panel>
      <Panel title="A tooltip">
        <span className="inline-flex items-center gap-2 text-[14px] text-fg-mid">Nightly regression
          <span id="info-icon" tabIndex={0} className="relative" onMouseEnter={() => setTip(true)} onMouseLeave={() => setTip(false)} onFocus={() => setTip(true)} onBlur={() => setTip(false)}>
            <Info className="size-4 text-fg-lo" />
            {tip && <span id="tooltip" role="tooltip" className="absolute left-6 top-0 z-10 w-52 rounded-md border border-line bg-bg-3 px-2 py-1 text-[12.5px] text-fg-hi">Runs every night at 02:00 UTC</span>}
          </span>
        </span>
      </Panel>
    </div>
  );
}

export function Keyboard() {
  const [last, setLast] = useState("none");
  const [shortcut, setShortcut] = useState("No shortcut yet");
  const [text, setText] = useState("");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Which key was pressed?">
        <div><Label htmlFor="key-input">Press any key in here</Label>
          <input id="key-input" className={input} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => setLast(e.key === " " ? "Space" : e.key)} /></div>
        <Output id="key-last">{`Last key: ${last}`}</Output>
        <Output id="key-upper">{`Upper case: ${text.toUpperCase()}`}</Output>
      </Panel>
      <Panel title="Keyboard shortcuts and Tab order">
        <div id="shortcut-area" tabIndex={0} onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setShortcut("Search opened (Ctrl/Cmd+K)"); }
          else if (e.key === "Escape") setShortcut("Closed with Escape");
        }} className="rounded-md border border-dashed border-line p-4 text-[13px] text-fg-mid focus:border-accent focus:outline-none">Click here, then press Ctrl+K (Cmd+K on a Mac) or Escape</div>
        <Output id="shortcut-result">{shortcut}</Output>
        <div className="grid grid-cols-3 gap-2">
          <input id="tab-first" className={input} placeholder="First" /><input id="tab-second" className={input} placeholder="Second" /><input id="tab-third" className={input} placeholder="Third" />
        </div>
      </Panel>
    </div>
  );
}

type Toast = { id: number; kind: "success" | "error"; text: string };

export function Notifications() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const n = useRef(0);
  const add = (kind: Toast["kind"], text: string, ms?: number) => {
    const id = ++n.current;
    setToasts((t) => [...t, { id, kind, text }]);
    if (ms) setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), ms);
  };
  return (
    <Panel title="Toasts">
      <div className="flex flex-wrap gap-2">
        <button id="toast-success" className={secondary} onClick={() => add("success", "Test plan saved", 3000)}>Save (toast hides after 3 s)</button>
        <button id="toast-error" className={secondary} onClick={() => add("error", "Upload failed: file too large")}>Upload (error stays until closed)</button>
      </div>
      <p className="text-[13px] text-fg-lo">Toasts appear in the bottom-right corner.</p>
      <div className="fixed bottom-20 right-4 z-50 flex w-72 flex-col gap-2 lg:bottom-4">
        {toasts.map((t) => (
          <div key={t.id} role={t.kind === "error" ? "alert" : "status"} data-kind={t.kind} className={cn("toast flex items-start gap-2 rounded-lg border px-3 py-2 text-[13.5px] shadow-lg",
            t.kind === "success" ? "border-accent/40 bg-bg-2 text-accent-hi" : "border-rose-400/40 bg-bg-2 text-rose-300")}>
            <span className="toast-text flex-1">{t.text}</span>
            {t.kind === "error" && <button className="toast-close text-fg-lo hover:text-fg-hi" aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}><X className="size-4" /></button>}
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function Waits() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<string[] | null>(null);
  const [armed, setArmed] = useState<"idle" | "waiting" | "ready">("idle");
  const [status, setStatus] = useState("Idle");
  const [shown, setShown] = useState(false);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Spinner, then data (2 s)">
        <button id="load-data" className={button} disabled={loading} onClick={() => { setLoading(true); setData(null); setTimeout(() => { setLoading(false); setData(["Chrome 131", "Firefox 133", "Safari 18"]); }, 2000); }}>Load browsers</button>
        {loading && <p id="spinner" className="flex items-center gap-2 text-[13px] text-fg-mid"><Loader2 className="size-4 animate-spin" /> Loading…</p>}
        {data && <ul id="data-list" className="list-disc pl-5 text-[14px] text-fg-hi">{data.map((d) => <li key={d} className="data-item">{d}</li>)}</ul>}
      </Panel>
      <Panel title="A button that becomes enabled (3 s)">
        <button id="start-timer" className={secondary} onClick={() => { setArmed("waiting"); setTimeout(() => setArmed("ready"), 3000); }}>Start</button>
        <button id="delayed-button" className={button} disabled={armed !== "ready"} onClick={() => setStatus("Delayed button clicked")}>Enabled after 3 s</button>
      </Panel>
      <Panel title="Text that changes (2 s)">
        <button id="change-text" className={secondary} onClick={() => { setStatus("Processing…"); setTimeout(() => setStatus("Done"), 2000); }}>Process</button>
        <Output id="status-text">{status}</Output>
      </Panel>
      <Panel title="An element that appears (2.5 s)">
        <button id="reveal" className={secondary} onClick={() => setTimeout(() => setShown(true), 2500)}>Reveal a message</button>
        {shown && <p id="hidden-message" className="text-[14px] text-accent-hi">Thanks for waiting!</p>}
      </Panel>
    </div>
  );
}

const TOTAL = 50;

export function InfiniteScroll() {
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (busy || count >= TOTAL || el.scrollTop + el.clientHeight < el.scrollHeight - 20) return;
    setBusy(true);
    setTimeout(() => { setCount((c) => Math.min(TOTAL, c + 10)); setBusy(false); }, 800);
  };
  return (
    <Panel title="A feed that loads more as you scroll">
      <div id="feed" onScroll={onScroll} className="h-72 overflow-y-auto rounded-md border border-line bg-bg-0">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="feed-item border-b border-line px-3 py-3 text-[14px] text-fg-hi" data-index={i + 1}>Build #{1000 + i + 1} finished</div>
        ))}
        {busy && <p id="feed-loading" className="flex items-center gap-2 px-3 py-3 text-[13px] text-fg-mid"><Loader2 className="size-4 animate-spin" /> Loading more…</p>}
      </div>
      <Output id="feed-status">{count >= TOTAL ? `All ${TOTAL} loaded` : `Showing ${count} of ${TOTAL}`}</Output>
    </Panel>
  );
}

export function DynamicIds() {
  const [ids, setIds] = useState<{ user: string; pass: string; btn: string } | null>(null);
  const [result, setResult] = useState("Not signed in");
  useEffect(() => {
    const r = () => Math.random().toString(36).slice(2, 8);
    // ids and classes change on every page load, like many generated UIs; stable hooks are the label, name and test id
    const t = setTimeout(() => setIds({ user: `user-${r()}`, pass: `pass-${r()}`, btn: `btn-${r()}` }), 0);
    return () => clearTimeout(t);
  }, []);
  if (!ids) return <div className="h-60 animate-pulse rounded-xl bg-bg-1" />;
  return (
    <Panel title="Sign in (ids change on every load)">
      <p className="text-[13px] text-fg-lo">Use <code className="font-mono">tester</code> / <code className="font-mono">Pass1234</code>. Reload the page and the ids are different.</p>
      <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget);
        setResult(f.get("username") === "tester" && f.get("password") === "Pass1234" ? "Welcome back, tester" : "Wrong username or password"); }} className="max-w-sm space-y-3">
        <div><Label htmlFor={ids.user}>Username</Label><input id={ids.user} name="username" className={cn(input, `in-${ids.user}`)} autoComplete="off" /></div>
        <div><Label htmlFor={ids.pass}>Password</Label><input id={ids.pass} name="password" type="password" className={input} /></div>
        <button id={ids.btn} type="submit" data-testid="sign-in" className={button}>Sign in</button>
      </form>
      <p role="status" className="min-h-[22px] rounded-md bg-bg-0 px-3 py-1.5 font-mono text-[13px] text-accent-hi">{result}</p>
    </Panel>
  );
}

export function FileUpload() {
  const [single, setSingle] = useState<File | null>(null);
  const [many, setMany] = useState<File[]>([]);
  const [error, setError] = useState("");
  const hidden = useRef<HTMLInputElement>(null);
  const [custom, setCustom] = useState("");
  const kb = (f: File) => `${Math.max(1, Math.round(f.size / 1024))} KB`;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="One file (max 1 MB)">
        <input id="file-single" type="file" className="text-[13px] text-fg-mid" onChange={(e) => {
          const f = e.target.files?.[0] ?? null;
          if (f && f.size > 1024 * 1024) { setError(`${f.name} is larger than 1 MB`); setSingle(null); } else { setError(""); setSingle(f); }
        }} />
        <Output id="file-name">{single ? `${single.name} (${kb(single)})` : "No file chosen"}</Output>
        <p id="file-error" className="min-h-[18px] text-[12.5px] text-rose-300">{error}</p>
      </Panel>
      <Panel title="Several files">
        <input id="file-multi" type="file" multiple className="text-[13px] text-fg-mid" onChange={(e) => setMany(Array.from(e.target.files ?? []))} />
        <ul id="file-list" className="space-y-1 text-[13.5px] text-fg-hi">{many.map((f) => <li key={f.name}>{f.name}</li>)}</ul>
        <Output id="file-count">{`${many.length} file${many.length === 1 ? "" : "s"} selected`}</Output>
      </Panel>
      <Panel title="A styled button over a hidden input" className="md:col-span-2">
        <input ref={hidden} id="file-hidden" type="file" className="hidden" onChange={(e) => setCustom(e.target.files?.[0]?.name ?? "")} />
        <button id="upload-button" className={button} onClick={() => hidden.current?.click()}>Choose evidence…</button>
        <Output id="hidden-file-name">{custom ? `Evidence: ${custom}` : "No evidence yet"}</Output>
      </Panel>
    </div>
  );
}

const CSV = "id,test,status\nTC-01,Login with valid credentials,Passed\nTC-02,Search by product name,Failed\nTC-03,Add item to cart,Passed\n";

export function FileDownload() {
  const [count, setCount] = useState(0);
  const download = (name: string, body: string, type: string) => {
    const url = URL.createObjectURL(new Blob([body], { type }));
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setCount((c) => c + 1);
  };
  return (
    <Panel title="Download generated files">
      <div className="flex flex-wrap gap-2">
        <button id="download-csv" className={button} onClick={() => download("test-results.csv", CSV, "text/csv")}>Download test-results.csv</button>
        <button id="download-txt" className={secondary} onClick={() => download("release-notes.txt", "Release 2.4.0\n- Faster login\n- Fixed cart total rounding\n", "text/plain")}>Download release-notes.txt</button>
      </div>
      <p className="text-[13px] text-fg-lo">test-results.csv has a header row and 3 test rows; one of them failed.</p>
      <Output id="download-count">{`Downloads started: ${count}`}</Output>
    </Panel>
  );
}

export function Links() {
  const links = [["link-ok", "/lab/web/playground", "Playground home"], ["link-404", "/playground-status/404", "Retired report"], ["link-500", "/playground-status/500", "Flaky server page"], ["link-301", "/playground-status/301", "Old docs link (moved)"]];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Links: which ones are broken?">
        <ul className="space-y-1.5 text-[14px]">
          {links.map(([id, href, label]) => <li key={id}><a id={id} href={href} className="text-accent-hi hover:underline">{label}</a></li>)}
        </ul>
      </Panel>
      <Panel title="Images: which one is broken?">
        <div className="flex gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img id="img-ok" src="/globe.svg" alt="Globe icon" width={64} height={64} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img id="img-broken" src="/images/missing-screenshot.png" alt="Missing screenshot" width={64} height={64} className="border border-dashed border-line" />
        </div>
      </Panel>
    </div>
  );
}

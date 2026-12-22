"use client";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label, Output, Panel, button, input, secondary } from "../ui";

type Errors = Partial<Record<"name" | "email" | "password" | "confirm" | "terms", string>>;

export function Form() {
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<string | null>(null);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const err: Errors = {};
    if (!v("name")) err.name = "Name is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) err.email = "Enter a valid email address";
    if (v("password").length < 8 || !/\d/.test(v("password"))) err.password = "At least 8 characters, including a digit";
    if (v("confirm") !== v("password")) err.confirm = "Passwords don't match";
    if (!f.get("terms")) err.terms = "You must accept the terms";
    setErrors(err);
    setDone(Object.keys(err).length ? null : `Registered ${v("name")} as ${v("role")}`);
  }
  const field = (k: keyof Errors, label: string, type = "text") => (
    <div><Label htmlFor={`reg-${k}`}>{label}</Label>
      <input id={`reg-${k}`} name={k} type={type} className={cn(input, errors[k] && "border-rose-400")} aria-invalid={!!errors[k]} aria-describedby={`${k}-error`} />
      <p id={`${k}-error`} className="mt-1 min-h-[18px] text-[12.5px] text-rose-300">{errors[k] ?? ""}</p></div>
  );
  return (
    <Panel title="Register for the test workshop">
      <form id="register-form" noValidate onSubmit={submit} onReset={() => { setErrors({}); setDone(null); }} className="grid gap-x-4 md:grid-cols-2">
        {field("name", "Full name")}
        {field("email", "Email", "email")}
        {field("password", "Password", "password")}
        {field("confirm", "Confirm password", "password")}
        <div><Label htmlFor="reg-role">Role</Label>
          <select id="reg-role" name="role" className={input} defaultValue="Tester">
            <option>Tester</option><option>SDET</option><option>QA Lead</option><option>Developer</option>
          </select></div>
        <div className="flex flex-col justify-center">
          <label className="flex items-center gap-2 text-[14px] text-fg-mid"><input id="reg-terms" name="terms" type="checkbox" /> I accept the terms</label>
          <p id="terms-error" className="mt-1 min-h-[18px] text-[12.5px] text-rose-300">{errors.terms ?? ""}</p>
        </div>
        <div className="flex gap-2 md:col-span-2">
          <button id="reg-submit" type="submit" className={button}>Register</button>
          <button id="reg-reset" type="reset" className={secondary}>Reset</button>
        </div>
      </form>
      <Output id="reg-result">{done ?? "Not registered"}</Output>
    </Panel>
  );
}

type Run = { id: string; test: string; suite: string; status: "Passed" | "Failed" | "Skipped"; duration: number; owner: string };
const RUNS: Run[] = [
  { id: "TC-01", test: "Login with valid credentials", suite: "Auth", status: "Passed", duration: 840, owner: "Priya" },
  { id: "TC-02", test: "Login with wrong password", suite: "Auth", status: "Passed", duration: 610, owner: "Priya" },
  { id: "TC-03", test: "Search by product name", suite: "Search", status: "Failed", duration: 1320, owner: "Marco" },
  { id: "TC-04", test: "Add item to cart", suite: "Cart", status: "Passed", duration: 950, owner: "Lena" },
  { id: "TC-05", test: "Remove item from cart", suite: "Cart", status: "Skipped", duration: 0, owner: "Lena" },
  { id: "TC-06", test: "Apply discount code", suite: "Checkout", status: "Failed", duration: 2210, owner: "Omar" },
  { id: "TC-07", test: "Pay with saved card", suite: "Checkout", status: "Passed", duration: 3050, owner: "Omar" },
  { id: "TC-08", test: "Reset password email", suite: "Auth", status: "Passed", duration: 1780, owner: "Priya" },
  { id: "TC-09", test: "Filter search results", suite: "Search", status: "Passed", duration: 1105, owner: "Marco" },
  { id: "TC-10", test: "Login is locked after 5 tries", suite: "Auth", status: "Failed", duration: 2640, owner: "Ken" },
  { id: "TC-11", test: "Update profile photo", suite: "Profile", status: "Passed", duration: 1490, owner: "Ken" },
  { id: "TC-12", test: "Export order history", suite: "Profile", status: "Skipped", duration: 0, owner: "Lena" },
];
const PAGE = 5;
const COLS: [keyof Run, string][] = [["id", "ID"], ["test", "Test case"], ["suite", "Suite"], ["status", "Status"], ["duration", "Duration (ms)"], ["owner", "Owner"]];

export function WebTable() {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: keyof Run; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(1);
  const rows = useMemo(() => {
    const f = RUNS.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(q.toLowerCase())));
    return sort ? [...f].sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir) : f;
  }, [q, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const shown = rows.slice((page - 1) * PAGE, page * PAGE);
  return (
    <Panel title="Test run results">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input id="table-search" className={cn(input, "max-w-xs")} placeholder="Search…" aria-label="Search runs" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <span id="row-count" className="text-[13px] text-fg-mid">{rows.length} result{rows.length === 1 ? "" : "s"}</span>
      </div>
      <div className="overflow-x-auto rounded-md border border-line">
        <table id="runs-table" className="w-full min-w-[640px] text-[13.5px]">
          <thead className="bg-bg-2 text-left text-[12.5px] text-fg-mid">
            <tr>{COLS.map(([k, label]) => (
              <th key={k} className="px-3 py-2 font-medium" aria-sort={sort?.key === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
                <button data-sort={k} className="inline-flex items-center gap-1 hover:text-fg-hi"
                  onClick={() => setSort((s) => ({ key: k, dir: s?.key === k && s.dir === 1 ? -1 : 1 }))}>
                  {label}{sort?.key === k && (sort.dir === 1 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                </button></th>))}</tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} data-id={r.id} className="border-t border-line">
                {COLS.map(([k]) => <td key={k} className={cn("px-3 py-2", k === "status" && (r.status === "Failed" ? "text-rose-300" : r.status === "Passed" ? "text-accent-hi" : "text-fg-lo"))}>{r[k]}</td>)}
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={6} className="px-3 py-6 text-center text-fg-lo">No matching runs</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-2">
        <button id="page-prev" className={secondary} disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
        <span id="page-info" className="text-[13px] text-fg-mid">Page {page} of {pages}</span>
        <button id="page-next" className={secondary} disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>
    </Panel>
  );
}

const FRAME_CSS = "body{font-family:system-ui,sans-serif;background:#0b0b0d;color:#e4e4e7;margin:12px;font-size:14px}input,button{font:inherit;padding:6px 10px;border-radius:6px;border:1px solid #3f3f46;background:#18181b;color:#e4e4e7}button{background:#10b981;color:#04130d;border:0}";
const SIMPLE_FRAME = `<!doctype html><html><head><style>${FRAME_CSS}</style></head><body>
<p>This form lives inside an iframe.</p>
<input id="frame-input" placeholder="Your name"> <button id="frame-button">Say hi</button>
<p id="frame-output">No greeting yet</p>
<script>document.getElementById('frame-button').onclick=function(){var n=document.getElementById('frame-input').value.trim();document.getElementById('frame-output').textContent=n?'Hi '+n+', from inside the frame':'Type a name first';};</script>
</body></html>`;
const INNER = `<!doctype html><html><head><style>${FRAME_CSS}</style></head><body><p id="inner-text">Deep inside the inner frame</p></body></html>`;
const OUTER = `<!doctype html><html><head><style>${FRAME_CSS}iframe{width:100%;height:70px;border:1px dashed #3f3f46}</style></head><body>
<p id="outer-text">Outer frame</p><iframe id="frame-inner" title="Inner frame" srcdoc="${INNER.replace(/"/g, "&quot;")}"></iframe></body></html>`;

export function Iframes() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="An iframe with a form">
        <iframe id="frame-simple" name="frame-simple" title="Greeting frame" srcDoc={SIMPLE_FRAME} className="h-40 w-full rounded-md border border-line" />
      </Panel>
      <Panel title="Nested iframes">
        <iframe id="frame-outer" name="frame-outer" title="Outer frame" srcDoc={OUTER} className="h-40 w-full rounded-md border border-line" />
      </Panel>
    </div>
  );
}

const SHADOW_CSS = ":host{display:block}input,button{font:inherit;padding:6px 10px;border-radius:6px;border:1px solid #3f3f46;background:#18181b;color:#e4e4e7}button{background:#10b981;color:#04130d;border:0;cursor:pointer}p{margin:.5rem 0;font-family:ui-monospace,monospace;color:#34d399}";

function defineShadowElements() {
  if (customElements.get("qa-greeter")) return;
  customElements.define("qa-greeter", class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${SHADOW_CSS}</style><input id="shadow-input" placeholder="Name"> <button id="shadow-button">Greet</button><p id="shadow-output">Nobody greeted yet</p>`;
      root.getElementById("shadow-button")!.addEventListener("click", () => {
        const v = (root.getElementById("shadow-input") as HTMLInputElement).value.trim();
        root.getElementById("shadow-output")!.textContent = v ? `Hello from the shadow DOM, ${v}` : "Type a name first";
      });
    }
  });
  customElements.define("qa-inner", class extends HTMLElement {
    connectedCallback() { if (!this.shadowRoot) this.attachShadow({ mode: "open" }).innerHTML = `<style>${SHADOW_CSS}</style><p id="deep-text">Text in a nested shadow root</p>`; }
  });
  customElements.define("qa-outer", class extends HTMLElement {
    connectedCallback() { if (!this.shadowRoot) this.attachShadow({ mode: "open" }).innerHTML = `<style>${SHADOW_CSS}</style><p id="outer-label">Outer shadow root</p><qa-inner id="inner-host"></qa-inner>`; }
  });
}

export function ShadowDom() {
  // the widget renders only in the browser, so the elements can be defined before first render
  const [ready] = useState(() => { defineShadowElements(); return true; });
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="An open shadow root">
        {ready && <qa-greeter id="shadow-host" />}
      </Panel>
      <Panel title="Shadow root inside a shadow root">
        {ready && <qa-outer id="outer-host" />}
      </Panel>
    </div>
  );
}

export function Windows() {
  const [modal, setModal] = useState(false);
  const [saved, setSaved] = useState("Nothing saved");
  const [name, setName] = useState("");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="New tabs and windows">
        <a id="open-tab" href="/lab/web/playground/new-window" target="_blank" rel="noopener" className={secondary}>Open a new tab</a>
        <button id="open-window" className={secondary} onClick={() => window.open("/lab/web/playground/new-window", "qa_popup", "width=520,height=420")}>Open a popup window</button>
        <p className="text-[13px] text-fg-lo">Both open a page whose heading reads “You are in the new window”.</p>
      </Panel>
      <Panel title="A modal dialog">
        <button id="open-modal" className={button} onClick={() => { setName(""); setModal(true); }}>Edit tester name</button>
        <Output id="modal-result">{saved}</Output>
      </Panel>
      {modal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={() => setModal(false)}>
          <div id="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-full max-w-sm rounded-xl border border-line bg-bg-1 p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h3 id="modal-title" className="font-medium text-fg-hi">Tester name</h3>
              <button id="modal-close" aria-label="Close" onClick={() => setModal(false)} className="text-fg-lo hover:text-fg-hi"><X className="size-4" /></button></div>
            <input id="modal-name" className={cn(input, "mt-3")} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <div className="mt-4 flex justify-end gap-2">
              <button id="modal-cancel" className={secondary} onClick={() => setModal(false)}>Cancel</button>
              <button id="modal-save" className={button} onClick={() => { setSaved(name.trim() ? `Saved: ${name.trim()}` : "Saved: (empty)"); setModal(false); }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

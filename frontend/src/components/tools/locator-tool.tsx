"use client";
import { useMemo, useState } from "react";
import { SAMPLE_HTML, assess, code, detectKind, playwrightRole, suggest, type Kind } from "@/lib/tools/locator";
import { cn } from "@/lib/utils";
import { CodeTabs, ErrorNote, Findings, Panel, Segmented, TextArea, fieldCls, useMounted } from "./ui";
import { XmlXpath } from "./xml-xpath";

type Result = { matches: Element[]; error?: string; preview: string };

/** Parse the HTML (scripts never run in a parsed document) and evaluate the locator against it. */
function evaluate(html: string, sel: string, kind: Kind): Result {
  const doc = new DOMParser().parseFromString(html, "text/html");
  let matches: Element[] = [];
  let error: string | undefined;
  if (sel.trim()) {
    try {
      if (kind === "css") matches = [...doc.querySelectorAll(sel)];
      else {
        const snap = doc.evaluate(sel, doc, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
        for (let i = 0; i < snap.snapshotLength; i++) { const n = snap.snapshotItem(i); if (n instanceof Element) matches.push(n); else if (n?.parentElement) matches.push(n.parentElement); }
      }
    } catch (e) { error = kind === "css" ? `Not a valid CSS selector: ${(e as Error).message.split(":").pop()?.trim()}` : "Not a valid XPath expression (or it returns something other than elements)."; }
  }
  // The preview gets outlines on matches; it runs in a sandboxed frame with scripts disabled.
  const prevDoc = doc.cloneNode(true) as Document;
  const all = [...doc.querySelectorAll("*")], prevAll = [...prevDoc.querySelectorAll("*")];
  matches.forEach((m, i) => prevAll[all.indexOf(m)]?.setAttribute("data-qa-arena-match", String(i + 1)));
  const style = prevDoc.createElement("style");
  style.textContent = "body{font:14px system-ui,sans-serif;color:#e5e7eb;background:#0b0d0f;padding:12px}a{color:#6ee7b7}input,button,select,textarea{font:inherit}[data-qa-arena-match]{outline:2px solid #10b981!important;outline-offset:2px;background:rgba(16,185,129,.15)!important}";
  prevDoc.head.append(style);
  prevDoc.querySelectorAll("script, iframe, object, embed, link[rel=stylesheet], meta[http-equiv]").forEach((n) => n.remove());
  return { matches, error, preview: "<!doctype html>" + prevDoc.documentElement.outerHTML };
}

const describe = (el: Element) => {
  const attrs = [...el.attributes].slice(0, 4).map((a) => `${a.name}="${a.value.length > 30 ? a.value.slice(0, 30) + "…" : a.value}"`).join(" ");
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  return { open: `<${el.tagName.toLowerCase()}${attrs ? " " + attrs : ""}>`, text: text.length > 50 ? text.slice(0, 50) + "…" : text };
};

export function LocatorTool() {
  const [docType, setDocType] = useState<"html" | "xml">("html");
  return (
    <div className="space-y-5">
      <Segmented label="Document type" value={docType} onChange={setDocType}
        options={[{ value: "html", label: "Web page (HTML)" }, { value: "xml", label: "XML document" }]} />
      {docType === "html" ? <HtmlLocators /> : <XmlXpath />}
    </div>
  );
}

function HtmlLocators() {
  const [html, setHtml] = useState(SAMPLE_HTML);
  const [sel, setSel] = useState("//form[@id='login-form']/button[1]");
  const [kindChoice, setKindChoice] = useState<"auto" | Kind>("auto");
  const kind: Kind = kindChoice === "auto" ? detectKind(sel) : kindChoice;
  const mounted = useMounted();
  const res = useMemo((): Result => (mounted ? evaluate(html, sel, kind) : { matches: [], preview: "" }), [mounted, html, sel, kind]);
  const hints = mounted && !res.error && sel.trim() ? assess(sel, kind, res.matches.length) : [];
  const better = res.matches.length >= 1 ? suggest(res.matches[0]) : null;
  const role = res.matches.length >= 1 ? playwrightRole(res.matches[0]) : null;
  const c = code(sel, kind);
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="HTML" actions={<span className="text-[12px] text-fg-lo">Tip: in DevTools, right-click an element → Copy → Copy outerHTML</span>}>
          <TextArea aria-label="HTML" value={html} onChange={(e) => setHtml(e.target.value)} rows={14} />
        </Panel>
        <Panel title="Preview">
          <iframe title="HTML preview with matches outlined" sandbox="" srcDoc={res.preview} className="h-[340px] w-full rounded-md border border-line bg-bg-0" />
        </Panel>
      </div>
      <Panel title="Locator">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input aria-label="Locator" spellCheck={false} className={cn(fieldCls, "font-mono text-[13px]")} value={sel} onChange={(e) => setSel(e.target.value)} placeholder="#email or //button[text()='Sign in']" />
<div className="shrink-0">
          <Segmented label="Locator type" value={kindChoice} onChange={setKindChoice}
            options={[{ value: "auto", label: `Auto (${detectKind(sel) === "xpath" ? "XPath" : "CSS"})` }, { value: "css", label: "CSS" }, { value: "xpath", label: "XPath" }]} />
          </div>
        </div>
        {res.error && <ErrorNote>{res.error}</ErrorNote>}
        {mounted && !res.error && sel.trim() && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="min-w-0 space-y-2">
              <p className="text-[12px] font-medium uppercase tracking-wider text-fg-lo">{res.matches.length} match{res.matches.length === 1 ? "" : "es"}</p>
              <ol className="max-h-52 space-y-1 overflow-auto">
                {res.matches.slice(0, 50).map((m, i) => { const d = describe(m); return (
                  <li key={i} className="rounded-md border border-line bg-bg-2/50 px-2.5 py-1.5 font-mono text-[12px]">
                    <span className="text-fg-lo">{i + 1}.</span> <span className="break-all text-accent-hi">{d.open}</span>{d.text && <span className="text-fg-mid"> {d.text}</span>}
                  </li>
                ); })}
              </ol>
            </div>
            <div className="min-w-0 space-y-3">
              <Findings items={hints} />
              {(better || role) && (
                <div className="space-y-1.5 rounded-md border border-accent/30 bg-accent/5 px-3 py-2.5 text-[13px]">
                  <p className="font-medium text-fg-hi">Sturdier options for the first match</p>
                  {better && <p className="text-fg-mid">CSS: <button className="font-mono text-accent-hi underline-offset-2 hover:underline" onClick={() => { setSel(better.css); setKindChoice("auto"); }}>{better.css}</button> <span className="text-fg-lo">(uses {better.why})</span></p>}
                  {role && <p className="text-fg-mid">Playwright: <code className="font-mono text-accent-hi">page.{role}</code> <span className="text-fg-lo">(how a user finds it)</span></p>}
                </div>
              )}
            </div>
          </div>
        )}
      </Panel>
      {sel.trim() && !res.error && (
        <CodeTabs title="Use it in a test" tabs={[
          { label: "Selenium Python", lang: "python", code: c.seleniumPython, file: "locator.py", needs: "selenium and a driver session" },
          { label: "Selenium Java", lang: "java", code: c.seleniumJava, file: "Locator.java", needs: "selenium-java and a driver session" },
          { label: "Playwright Python", lang: "python", code: c.playwrightPython, file: "locator.py", needs: "playwright and a page" },
          { label: "Playwright TS", lang: "typescript", code: c.playwrightTs, file: "locator.ts", needs: "@playwright/test and a page" },
        ]} />
      )}
    </div>
  );
}

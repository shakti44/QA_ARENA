"use client";
import { Fragment, useMemo, useState } from "react";
import { SAMPLE_XML, evaluateXml, hints, javaCode, namespaces, pythonCode } from "@/lib/tools/xml";
import { cn } from "@/lib/utils";
import { CodeTabs, ErrorNote, Findings, Panel, TextArea, fieldCls, useMounted } from "./ui";

const EXAMPLES = [
  "//o:order[@status='shipped']/o:customer",
  "//o:order/@id",
  "//o:total[@currency='USD']/text()",
  "count(//o:order)",
  "sum(//o:total)",
  "//*[local-name()='customer']",
];

export function XmlXpath() {
  const [xml, setXml] = useState(SAMPLE_XML);
  const [expr, setExpr] = useState(EXAMPLES[0]);
  const mounted = useMounted();
  const res = useMemo(() => (mounted ? evaluateXml(xml, expr) : {}), [mounted, xml, expr]);
  const ns = namespaces(xml);
  const r = res.result;
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="XML" actions={<span className="text-[12px] text-fg-lo">SOAP responses, RSS feeds, config files…</span>}>
          <TextArea aria-label="XML" value={xml} onChange={(e) => setXml(e.target.value)} rows={16} />
        </Panel>
        <Panel title="Namespaces">
          {Object.keys(ns.map).length === 0 && !ns.defaultNs ? <p className="text-[13px] text-fg-lo">No namespaces declared: plain names work.</p> : (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-[12.5px]">
              {Object.entries(ns.map).map(([k, v]) => <Fragment key={k}><dt className="text-accent-hi">{k}:</dt><dd className="min-w-0 break-all text-fg-mid">{v}</dd></Fragment>)}
              {ns.defaultNs && <><dt className="text-warn">(default)</dt><dd className="min-w-0 break-all text-fg-mid">{ns.defaultNs}</dd></>}
            </dl>
          )}
          <p className="text-[12.5px] leading-5 text-fg-lo">Use these prefixes in your expression. Your code must register the same prefix-to-URI pairs: the exported tests below already do.</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="py-1 text-[12px] text-fg-lo">Try:</span>
            {EXAMPLES.map((x) => <button key={x} onClick={() => setExpr(x)} className="rounded-full border border-line bg-bg-2 px-2.5 py-1 font-mono text-[11.5px] text-fg-mid hover:border-accent/50 hover:text-fg-hi">{x}</button>)}
          </div>
        </Panel>
      </div>
      <Panel title="XPath expression">
        <input aria-label="XPath expression" spellCheck={false} className={cn(fieldCls, "font-mono text-[13px]")} value={expr} onChange={(e) => setExpr(e.target.value)} />
        {res.error && <ErrorNote>{res.error}</ErrorNote>}
        {r && r.kind !== "nodes" && <p className="font-mono text-[13px] text-fg-hi">Result ({r.kind}): <span className="text-accent-hi">{r.value}</span></p>}
        {r && r.kind === "nodes" && (
          <div className="space-y-2">
            <p className="text-[12px] font-medium uppercase tracking-wider text-fg-lo">{r.values.length} match{r.values.length === 1 ? "" : "es"}</p>
            {r.values.length > 0 && (
              <div className="max-h-56 overflow-auto">
                <table className="w-full text-[12.5px]">
                  <thead><tr className="text-left text-[11px] uppercase tracking-wider text-fg-lo"><th className="py-1 pr-3 font-medium">#</th><th className="py-1 pr-3 font-medium">Node</th><th className="py-1 font-medium">Value</th></tr></thead>
                  <tbody>{r.values.slice(0, 200).map((v, i) => (
                    <tr key={i} className="border-t border-line"><td className="py-1 pr-3 text-fg-lo">{i + 1}</td><td className="py-1 pr-3 font-mono text-accent-hi">{v.type === "attribute" ? "@" : ""}{v.name}</td><td className="break-all py-1 font-mono text-fg-mid">{v.value}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </div>
        )}
        <Findings items={hints(xml, expr, r).map((t) => ({ level: "warn" as const, text: t }))} />
      </Panel>
      {r && <CodeTabs tabs={[
        { label: "Python (lxml)", lang: "python", code: pythonCode(xml, expr, r), file: "test_xpath.py", run: "pytest -v", needs: "pytest and lxml" },
        { label: "Java", lang: "java", code: javaCode(xml, expr, r), file: "XmlXPathTest.java", needs: "JUnit 5 (XPath is built into the JDK)" },
      ]} />}
    </div>
  );
}

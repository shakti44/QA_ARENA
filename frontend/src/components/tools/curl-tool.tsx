"use client";
import { useMemo, useState } from "react";
import { javaHttpClient, parseCurl, playwrightPython, pythonRequests, type ParsedRequest } from "@/lib/tools/curl";
import { CodeTabs, ErrorNote, Findings, Panel, TextArea } from "./ui";

const SAMPLE = `curl 'https://api.example.com/v1/orders?expand=items' \\
  -X POST \\
  -H 'Authorization: Bearer YOUR_TOKEN_HERE' \\
  -H 'Content-Type: application/json' \\
  --data-raw '{"productId": "A100", "quantity": 2, "giftWrap": false}'`;

export function CurlTool() {
  const [text, setText] = useState(SAMPLE);
  const res = useMemo((): { r?: ParsedRequest; error?: string } => {
    try { return { r: parseCurl(text) }; } catch (e) { return { error: (e as Error).message }; }
  }, [text]);
  const r = res.r;
  return (
    <div className="space-y-5">
      <Panel title="cURL command" actions={<span className="text-[12px] text-fg-lo">Tip: in Chrome or Firefox DevTools, right-click a request → Copy → Copy as cURL (bash)</span>}>
        <TextArea aria-label="cURL command" value={text} onChange={(e) => setText(e.target.value)} rows={7} />
      </Panel>
      {res.error && text.trim() && <ErrorNote>{res.error}</ErrorNote>}
      {r && (
        <>
          <Panel title="What the request does">
            <p className="break-all font-mono text-[13px]"><span className="mr-2 rounded bg-accent/15 px-1.5 py-0.5 text-accent-hi">{r.method}</span><span className="text-fg-hi">{r.url}</span></p>
            {(r.headers.length > 0 || r.basic) && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[12.5px]">
                {r.headers.map(([k, v], i) => <Row key={i} k={k} v={v} />)}
                {r.basic && <Row k="Basic auth" v={`${r.basic[0]} : ${"•".repeat(Math.min(r.basic[1].length, 12))}`} />}
              </dl>
            )}
            {r.body !== null && <pre className="max-h-48 overflow-auto rounded-md border border-line bg-bg-0 px-3 py-2 font-mono text-[12.5px] text-fg-mid">{r.json !== undefined ? JSON.stringify(r.json, null, 2) : r.body}</pre>}
            {r.form && <p className="text-[12.5px] text-fg-mid">Multipart form: {r.form.map((p) => p.file ? `${p.name} (file ${p.file})` : p.name).join(", ")}</p>}
            <Findings items={r.notes.map((t) => ({ level: "info" as const, text: t }))} />
            {r.headers.some(([k]) => /authorization|cookie|api-key|x-api-key/i.test(k)) && (
              <Findings items={[{ level: "warn", text: "This request carries credentials. Move them to an environment variable or config before you commit the test." }]} />
            )}
          </Panel>
          <CodeTabs tabs={[
            { label: "Python requests", lang: "python", code: pythonRequests(r), file: "test_api_request.py", run: "pytest -v", needs: "pytest and requests" },
            { label: "Playwright Python", lang: "python", code: playwrightPython(r), file: "test_api_request.py", run: "pytest -v", needs: "pytest and playwright" },
            { label: "Java HttpClient", lang: "java", code: javaHttpClient(r), file: "ApiRequestTest.java", needs: "Java 11+ and JUnit 5" },
          ]} />
        </>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <><dt className="font-mono text-fg-lo">{k}</dt><dd className="min-w-0 break-all font-mono text-fg-hi">{v}</dd></>;
}

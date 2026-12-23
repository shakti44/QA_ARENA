"use client";
import { Fragment, useMemo, useState } from "react";
import { CodeBlock } from "@/components/lesson/code-block";
import { JWT_TESTS, decodeJwt, type Decoded } from "@/lib/tools/jwt";
import { ErrorNote, Findings, Panel, TextArea, useMounted } from "./ui";

// A sample token made for this page: unsigned-looking test data, expired on purpose, with a risky claim.
const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
const SAMPLE = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: "user-1042", name: "Ana Silva", role: "customer", iss: "https://auth.example.com", iat: 1767225600, exp: 1767312000, password: "hunter2" })}.c2FtcGxlLXNpZ25hdHVyZS1ub3QtcmVhbA`;

export function JwtTool() {
  const [text, setText] = useState(SAMPLE);
  const mounted = useMounted(); // expiry is judged against the browser's clock
  const res = useMemo((): { d?: Decoded; error?: string } => {
    if (!mounted) return {};
    try { return { d: decodeJwt(text) }; } catch (e) { return { error: (e as Error).message }; }
  }, [mounted, text]);
  const d = res.d;
  return (
    <div className="space-y-5">
      <Panel title="Token" actions={<span className="text-[12px] text-fg-lo">Decoded in your browser. Still, don&apos;t paste live production tokens anywhere.</span>}>
        <TextArea aria-label="JWT" value={text} onChange={(e) => setText(e.target.value)} rows={4} className="break-all" />
      </Panel>
      {res.error && text.trim() && <ErrorNote>{res.error}</ErrorNote>}
      {d && (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Header"><CodeBlock code={JSON.stringify(d.header, null, 2)} lang="json" caption="header" /></Panel>
            <Panel title="Payload (claims)"><CodeBlock code={JSON.stringify(d.payload, null, 2)} lang="json" caption="payload" /></Panel>
          </div>
          {d.times.length > 0 && (
            <Panel title="Times">
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px]">
                {d.times.map((t) => <Fragment key={t.claim}><dt className="text-fg-lo">{t.label} <code className="font-mono">({t.claim})</code></dt><dd className="font-mono text-fg-hi">{t.date} <span className="text-fg-lo">· {t.relative}</span></dd></Fragment>)}
              </dl>
            </Panel>
          )}
          <Panel title="What a tester should notice">
            <Findings items={d.findings} />
            <p className="text-[12.5px] leading-5 text-fg-lo">This page decodes the token but can&apos;t verify its signature: that needs the issuer&apos;s secret or public key. Only the server can tell a genuine token from a forged one, which is exactly what the tests below check.</p>
          </Panel>
        </>
      )}
      <Panel title="Auth tests worth running">
        <ol className="list-decimal space-y-1 pl-5 text-[13px] leading-6 text-fg-mid">{JWT_TESTS.map((t) => <li key={t}>{t}</li>)}</ol>
      </Panel>
    </div>
  );
}

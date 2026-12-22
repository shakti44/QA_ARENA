"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Lock, Play, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/challenges/code-editor";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api";
import { labApi } from "@/lib/lab";

export const AUTOMATION_STARTER = `import requests


def test_list_books(base_url):
    r = requests.get(f"{base_url}/products", params={"category": "books"})
    assert r.status_code == 200
    assert r.json()["total"] == 2


def test_login_returns_a_token(base_url):
    r = requests.post(f"{base_url}/auth/login", json={"username": "ada", "password": "Correct-Horse-1"})
    assert r.status_code == 200
    assert r.json()["token_type"] == "Bearer"
`;

const KEY = "qa-arena:lab:automation";

type Result = { status: "passed" | "failed" | "error" | "timeout" | "invalid" | "memory" | "output_limit"; message: string | null; output: string; passed: number; failed: number; duration_ms: number };

const CHALLENGES = [
  { slug: "api-test-product-listing", title: "Test the product listing", level: "Beginner" },
  { slug: "api-test-auth", title: "Test login and permissions", level: "Intermediate" },
  { slug: "api-test-products-and-orders", title: "Test product creation and orders", level: "Advanced" },
];

export function AutomationPanel({ code, setCode, signedIn }: { code: string; setCode: (c: string) => void; signedIn: boolean }) {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    if (!signedIn || running) return;
    setRunning(true); setError(null);
    try {
      setResult(await labApi<Result>("/lab/api/automation/run", { method: "POST", body: { code } }));
    } catch (e) {
      setResult(null);
      setError(e instanceof ApiError && e.status === 503 ? "The code runner is offline right now. Your code is saved; try again shortly." : (e as Error).message);
    } finally { setRunning(false); }
  }

  const ok = result?.status === "passed";
  return (
    <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex h-[26rem] flex-col border-b border-line lg:h-auto lg:min-h-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2 border-b border-line px-3 py-1.5">
          <span className="font-mono text-[12px] text-fg-mid">test_shoplite.py</span>
          <span className="text-[11.5px] text-fg-lo">pytest + requests, against a fresh ShopLite</span>
          <button onClick={() => { setCode(AUTOMATION_STARTER); localStorage.removeItem(KEY); }} className="ml-auto rounded-md p-1.5 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="Reset code" title="Reset"><RotateCcw className="size-3.5" /></button>
          {signedIn
            ? <Button size="sm" onClick={run} disabled={running}>{running ? <Loader2 className="animate-spin" /> : <Play />} Run tests</Button>
            : <Button size="sm" variant="secondary" asChild><Link href="/login?next=/lab/api"><Lock /> Sign in to run</Link></Button>}
        </div>
        <div className="min-h-0 flex-1"><CodeEditor value={code} language="python" onChange={setCode} onRun={run} /></div>
      </div>
      <div className="flex min-h-72 flex-col lg:min-h-0">
        <div className="flex items-center gap-2 border-b border-line px-3 py-2 text-[13px]">
          <span className="text-fg-hi">Results</span>
          {result && <span className="ml-auto font-mono text-[11.5px] text-fg-lo">{result.duration_ms} ms in the sandbox</span>}
        </div>
        <div className="min-h-0 flex-1 overflow-auto p-3">
          {error && <p className="rounded-md border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}
          {!result && !error && (
            <div className="space-y-4 text-[13px] text-fg-mid">
              <p>Write <b className="text-fg-hi">pytest</b> tests with <b className="text-fg-hi">requests</b>. They run in an isolated sandbox against a freshly seeded copy of ShopLite at <code className="font-mono text-accent-hi">base_url</code>. The sandbox has no internet access, so only the practice API answers.</p>
              <p>Tip: in the request builder, open <b className="text-fg-hi">Code</b> to turn any request and its assertions into a test.</p>
              <div className="space-y-1.5">
                <p className="text-[12px] uppercase tracking-wider text-fg-lo">Scored challenges</p>
                {CHALLENGES.map((c) => (
                  <Link key={c.slug} href={`/challenges/${c.slug}`} className="flex items-center gap-2 rounded-lg border border-line bg-bg-1 px-3 py-2 hover:border-accent/50">
                    <span className="flex-1 text-fg-hi">{c.title}</span><span className="text-[11.5px] text-fg-lo">{c.level}</span><ArrowRight className="size-3.5 text-fg-lo" />
                  </Link>
                ))}
              </div>
            </div>
          )}
          {result && (
            <div className="space-y-3">
              <div className={cn("flex items-center gap-2 text-sm font-medium", ok ? "text-emerald-300" : "text-amber-300")}>
                {ok ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
                {result.status === "invalid" ? "Not run" : result.status === "timeout" ? "Timed out" : `${result.passed} passed, ${result.failed} failed`}
              </div>
              {result.message && <p className="text-[13px] text-amber-200">{result.message}</p>}
              {result.output && <pre className="whitespace-pre-wrap break-words rounded-md border border-line bg-bg-0 p-3 font-mono text-[12px] leading-5 text-fg-mid">{result.output}</pre>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export const AUTOMATION_KEY = KEY;

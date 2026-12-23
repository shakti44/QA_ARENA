"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Circle, Loader2, Lock, Play, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/challenges/code-editor";
import { ApiError } from "@/lib/api";
import { labApi } from "@/lib/lab";
import { cn } from "@/lib/utils";
import type { RunResult } from "@/lib/mobilelab";
import { XpGain } from "@/components/motion";

/** Appium Python in an editor, run against the simulated phone in the sandbox. */
export function AppiumPanel({ code, setCode, starter, task, signedIn, next, onDone, children }: {
  code: string; setCode: (c: string) => void; starter: string; task?: string; signedIn: boolean; next: string;
  onDone?: (r: RunResult) => void; children?: React.ReactNode;
}) {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    if (!signedIn || running) return;
    setRunning(true); setError(null);
    try {
      const r = await labApi<RunResult>("/lab/mobile/appium/run", { method: "POST", body: { code, task } });
      setResult(r); onDone?.(r);
    } catch (e) {
      setResult(null);
      setError(e instanceof ApiError && e.status === 503 ? "The code runner is offline right now. Your code is saved; try again shortly." : (e as Error).message);
    } finally { setRunning(false); }
  }

  const ok = result?.status === "passed";
  return (
    <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex h-[30rem] flex-col border-b border-line lg:h-auto lg:min-h-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2 border-b border-line px-3 py-1.5">
          <span className="font-mono text-[12px] text-fg-mid">test_mobile.py</span>
          <span className="hidden text-[11.5px] text-fg-lo sm:inline">pytest + Appium Python client, on the simulated phone</span>
          <button onClick={() => setCode(starter)} className="ml-auto rounded-md p-1.5 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="Reset code" title="Reset to the starter code"><RotateCcw className="size-3.5" /></button>
          {signedIn
            ? <Button size="sm" onClick={run} disabled={running}>{running ? <Loader2 className="animate-spin" /> : <Play />} Run tests</Button>
            : <Button size="sm" variant="secondary" asChild><Link href={`/login?next=${next}`}><Lock /> Sign in to run</Link></Button>}
        </div>
        <div className="min-h-0 flex-1"><CodeEditor value={code} language="python" onChange={setCode} onRun={run} /></div>
      </div>
      <div className="flex min-h-72 flex-col lg:min-h-0">
        <div className="flex items-center gap-2 border-b border-line px-3 py-2 text-[13px]">
          <span className="text-fg-hi">Results</span>
          {result && <span className="ml-auto font-mono text-[11.5px] text-fg-lo">{result.duration_ms} ms in the sandbox</span>}
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-auto p-3">
          {error && <p className="rounded-md border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}
          {result?.task && (
            <div className={cn("rounded-lg border p-3 text-[13px]", result.task.done ? "border-accent/30 bg-accent/10" : "border-line bg-bg-1")} data-testid="task-status">
              <p className={cn("flex items-center gap-2 font-medium", result.task.done ? "text-accent-hi" : "text-fg-hi")}>
                {result.task.done ? <Sparkles className="size-4" /> : <Circle className="size-4 text-fg-lo" />}
                {result.task.done ? "Task complete" : "Not done yet"}
                {result.task.xp_awarded > 0 && <XpGain amount={result.task.xp_awarded} className="ml-1" />}
              </p>
              {result.task.missing && <p className="mt-1 text-fg-mid">{result.task.missing}</p>}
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
          {children}
        </div>
      </div>
    </div>
  );
}

export function AppiumReference() {
  const rows: [string, string][] = [
    ["Find", 'driver.find_element(AppiumBy.ID, "email_input")'],
    ["", 'driver.find_elements(AppiumBy.XPATH, "//*[@text=\'Add\']")'],
    ["Act", 'el.click()   el.send_keys("text")   el.clear()'],
    ["Read", 'el.text   el.get_attribute("content-desc")   el.is_displayed()'],
    ["Wait", "WebDriverWait(driver, 5).until(EC.element_to_be_clickable((AppiumBy.ID, \"x\")))"],
    ["Device", 'driver.back()   driver.orientation = "LANDSCAPE"'],
    ["", "driver.set_network_connection(0)  # Android: 0 offline, 6 online"],
    ["", "driver.background_app(2)   driver.page_source"],
  ];
  return (
    <div className="rounded-lg border border-line bg-bg-1 p-3 text-[12px]">
      <p className="mb-2 font-medium text-fg-hi">Appium commands on the simulated phone</p>
      <table className="w-full font-mono text-[11px] leading-5"><tbody>
        {rows.map(([k, v], i) => <tr key={i}><td className="w-14 pr-2 align-top text-fg-lo">{k}</td><td className="break-all text-fg-mid">{v}</td></tr>)}
      </tbody></table>
      <p className="mt-2 text-fg-lo">Locators: id, accessibility id, xpath, class name, -android uiautomator, -ios predicate string. Screenshots aren&apos;t available on the simulated phone; assert on elements or page_source.</p>
    </div>
  );
}

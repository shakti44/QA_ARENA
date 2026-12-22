"use client";
import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Loader2, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { labApi } from "@/lib/lab";
import { cn } from "@/lib/utils";
import { STRATEGY_HINT, type LocateResult, type Platform } from "@/lib/mobilelab";

const SHOW = ["resource-id", "content-desc", "text", "class", "name", "label", "value", "type", "enabled", "displayed", "visible", "bounds"];

export const STRATEGIES = Object.keys(STRATEGY_HINT);

export function strategiesFor(platform: Platform) {
  return STRATEGIES.filter((s) => !(platform === "ios" && s === "-android uiautomator") && !(platform === "android" && s === "-ios predicate string"));
}

/** Page source plus a locator tester, like Appium Inspector. `path` is a device (/lab/mobile/device/<token>) or a scene. */
export function Inspector({ path, platform, refreshKey, compact }: { path: string; platform: Platform; refreshKey?: unknown; compact?: boolean }) {
  const [xml, setXml] = useState<string | null>(null);
  const [strategy, setStrategy] = useState("id");
  const [value, setValue] = useState("");
  const [result, setResult] = useState<LocateResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    labApi<{ xml: string }>(`${path}/source`).then((r) => setXml(r.xml)).catch(() => setXml(null));
  }, [path]);
  useEffect(() => { load(); }, [load, refreshKey]);
  const options = strategiesFor(platform);
  const chosen = options.includes(strategy) ? strategy : "id";

  async function find(e?: React.FormEvent) {
    e?.preventDefault();
    if (!value.trim()) return;
    setBusy(true);
    try {
      setResult(await labApi<LocateResult>(`${path}/locate`, { method: "POST", body: { strategy: chosen, value } }));
      load();
    } catch (err) {
      setResult({ count: 0, matches: [], error: (err as Error).message });
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-3 text-[12.5px]">
      <form onSubmit={find} className="space-y-2">
        <div className="flex gap-2">
          <select aria-label="Locator strategy" value={chosen} onChange={(e) => { setStrategy(e.target.value); setResult(null); }}
            className="rounded-md border border-line bg-bg-0 px-2 py-1.5 font-mono text-[12px] text-fg-hi">
            {options.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <Button size="sm" type="submit" disabled={busy || !value.trim()}>{busy ? <Loader2 className="animate-spin" /> : <Search />} Find</Button>
        </div>
        <input aria-label="Locator value" value={value} onChange={(e) => setValue(e.target.value)} placeholder={STRATEGY_HINT[chosen]}
          className="w-full rounded-md border border-line bg-bg-0 px-2.5 py-1.5 font-mono text-[12px] text-fg-hi placeholder:text-fg-lo" />
      </form>
      {result && (
        <div className={cn("rounded-lg border p-2.5", result.error ? "border-rose-400/30 bg-rose-400/10" : result.count === 1 ? "border-emerald-400/30 bg-emerald-400/10" : "border-amber-400/30 bg-amber-400/10")}>
          <p className={cn("font-medium", result.error ? "text-rose-200" : result.count === 1 ? "text-emerald-300" : "text-amber-200")} data-testid="locate-count">
            {result.error ?? (result.count === 0 ? "No elements match" : result.count === 1 ? "1 element matches" : `${result.count} elements match: a locator should identify one`)}
          </p>
          {result.matches.slice(0, compact ? 2 : 5).map((m) => (
            <div key={m.xpath} className="mt-2 rounded-md border border-line bg-bg-0 p-2 font-mono text-[11px] leading-4">
              <p className="mb-1 break-all text-accent-hi">{m.tag}</p>
              {SHOW.filter((k) => m.attrs[k]).map((k) => <p key={k} className="break-all"><span className="text-fg-lo">{k}=</span><span className="text-fg-hi">{m.attrs[k]}</span></p>)}
            </div>
          ))}
        </div>
      )}
      <div>
        <div className="mb-1.5 flex items-center gap-2">
          <p className="text-[11.5px] uppercase tracking-wider text-fg-lo">Page source</p>
          <span className="text-[11px] text-fg-lo">{platform === "android" ? "UiAutomator2" : "XCUITest"}</span>
          <button onClick={load} className="ml-auto rounded p-1 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="Refresh page source" title="Refresh"><RefreshCw className="size-3.5" /></button>
          <button onClick={() => { if (xml) { navigator.clipboard.writeText(xml); setCopied(true); setTimeout(() => setCopied(false), 1500); } }}
            className="rounded p-1 text-fg-lo hover:bg-bg-2 hover:text-fg-hi" aria-label="Copy page source" title="Copy">{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}</button>
        </div>
        <pre className={cn("overflow-auto rounded-lg border border-line bg-bg-0 p-2.5 font-mono text-[10.5px] leading-4 text-fg-mid", compact ? "max-h-64" : "max-h-[26rem]")}>
          {xml ?? "Loading…"}
        </pre>
      </div>
    </div>
  );
}

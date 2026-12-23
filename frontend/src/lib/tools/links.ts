/** Link checker helpers that run in the browser: pulling links out of pasted HTML or text, and exports. */
import { quote } from "./registry";

export type Found = { url: string; tag: string; text: string };
export type Result = { url: string; status: number | null; reason?: string; ok: boolean; redirects: { status: number; to: string }[]; final_url: string | null; ms: number | null; error: string | null };

const SKIP = /^(#|javascript:|mailto:|tel:|data:|about:|blob:)/i;

/** Links in pasted HTML (resolved against `base`), or one URL per line when the paste isn't HTML. */
export function extract(input: string, base: string): { links: Found[]; skipped: number; error?: string } {
  const text = input.trim();
  if (!text) return { links: [], skipped: 0 };
  let baseUrl: URL | null = null;
  try { if (base.trim()) baseUrl = new URL(base.trim()); } catch { return { links: [], skipped: 0, error: "The base URL isn't a valid URL (it needs http:// or https://)." }; }
  const found: Found[] = [];
  let skipped = 0;
  const add = (raw: string, tag: string, label: string, b: URL | null) => {
    const href = raw.trim();
    if (!href || SKIP.test(href)) { skipped++; return; }
    let u: URL;
    try { u = b ? new URL(href, b) : new URL(href); } catch { skipped++; return; }
    if (u.protocol !== "http:" && u.protocol !== "https:") { skipped++; return; }
    u.hash = "";
    found.push({ url: u.href, tag, text: label });
  };
  if (/<[a-z!][\s\S]*>/i.test(text)) {
    const doc = new DOMParser().parseFromString(text, "text/html");
    const docBase = doc.querySelector("base[href]")?.getAttribute("href");
    let b = baseUrl;
    if (docBase) { try { b = new URL(docBase, baseUrl ?? undefined); } catch {} }
    const sel: [string, string][] = [["a[href]", "href"], ["area[href]", "href"], ["link[href]", "href"], ["img[src]", "src"], ["script[src]", "src"], ["iframe[src]", "src"], ["source[src]", "src"]];
    const relative: string[] = [];
    for (const [s, attr] of sel) for (const el of doc.querySelectorAll(s)) {
      const v = el.getAttribute(attr) ?? "";
      if (!b && !/^[a-z]+:/i.test(v.trim()) && !SKIP.test(v.trim())) { relative.push(v); continue; }
      add(v, el.tagName.toLowerCase(), (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120), b);
    }
    if (relative.length) return { links: dedupe(found), skipped, error: `${relative.length} relative link${relative.length === 1 ? "" : "s"} (like ${relative[0]}) need a base URL: enter the page's address above.` };
  } else {
    for (const line of text.split(/\s+/)) add(line, "url", "", baseUrl);
  }
  return { links: dedupe(found), skipped };
}
const dedupe = (xs: Found[]) => { const seen = new Set<string>(); return xs.filter((x) => (seen.has(x.url) ? false : (seen.add(x.url), true))); };

export type Verdict = "ok" | "redirect" | "broken" | "error";
export const verdict = (r: Result): Verdict => (r.error ? "error" : !r.ok ? "broken" : r.redirects.length ? "redirect" : "ok");

const csvCell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
export function toCsv(rs: Result[], found: Map<string, Found>) {
  const rows = [["URL", "Link text", "Result", "Status", "Final URL", "Redirects", "Time (ms)", "Error"]];
  for (const r of rs) rows.push([r.url, found.get(r.url)?.text ?? "", verdict(r), r.status === null ? "" : String(r.status), r.final_url ?? "", String(r.redirects.length), r.ms === null ? "" : String(r.ms), r.error ?? ""]);
  return rows.map((r) => r.map(csvCell).join(",")).join("\n") + "\n";
}

/** A pytest file that re-checks these links on every run, e.g. in CI. */
export function pytestCode(urls: string[]) {
  return `import pytest
import requests

LINKS = [
${urls.map((u) => `    ${quote(u)},`).join("\n")}
]


@pytest.mark.parametrize("url", LINKS)
def test_link_is_not_broken(url):
    # HEAD is cheap; some servers refuse it, so fall back to GET.
    response = requests.head(url, allow_redirects=True, timeout=10)
    if response.status_code in (403, 405, 501):
        response = requests.get(url, allow_redirects=True, timeout=10, stream=True)
    assert response.status_code < 400, f"{url} returned {response.status_code}"
`;
}

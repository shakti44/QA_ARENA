"use client";
import { API_BASE, ApiError } from "./api";
import { supabase } from "./supabase";

export const BASE_URL = "https://api.qa-arena.test";
export const V2_URL = "https://v2.api.qa-arena.test"; // ShopLite v2, the bug-hunt API
export const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"] as const;
export type Method = (typeof METHODS)[number];

export type Row = { id: string; on: boolean; key: string; value: string };
export type Auth =
  | { type: "none" }
  | { type: "bearer"; token: string }
  | { type: "basic"; username: string; password: string }
  | { type: "apikey"; key: string; value: string };

export type AssertionKind = "status" | "time_below" | "header_exists" | "header_equals" | "json_equals" | "json_exists" | "body_contains";
export type Assertion = { id: string; on: boolean; kind: AssertionKind; target: string; expected: string };

export type LabRequest = {
  method: Method; url: string; params: Row[]; headers: Row[]; auth: Auth; bodyMode: "none" | "json"; body: string;
  assertions: Assertion[];
};

export type LabResponse = {
  status: number; reason: string; headers: Record<string, string>; body: string; json_body: unknown;
  size: number; time_ms: number; sent_at: string;
};

export type Endpoint = { method: string; path: string; auth: string; summary: string; body?: unknown };
export type LabInfo = { base_url: string; public_apis: { host: string; about: string }[]; endpoints: Endpoint[]; accounts: { username: string; password: string; role: string }[]; api_key: string; categories: string[] };
export type LabTask = { slug: string; title: string; level: string; xp: number; goal: string; hint: string; done: boolean };

export const uid = () => Math.random().toString(36).slice(2, 10);
export const row = (key = "", value = ""): Row => ({ id: uid(), on: true, key, value });

export const ASSERTION_LABELS: Record<AssertionKind, { label: string; target?: string; expected: string }> = {
  status: { label: "Status code is", expected: "200" },
  time_below: { label: "Response time below (ms)", expected: "500" },
  header_exists: { label: "Header exists", target: "Location", expected: "" },
  header_equals: { label: "Header equals", target: "Content-Type", expected: "application/json" },
  json_equals: { label: "JSON value equals", target: "items[0].name", expected: '"Testing Without Tears"' },
  json_exists: { label: "JSON path exists", target: "token", expected: "" },
  body_contains: { label: "Body contains", expected: "" },
};

function workspaceId(): string {
  const key = "qa-arena:lab-workspace";
  let id = localStorage.getItem(key);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(key, id); }
  return id;
}

/** Calls the lab API: signed-in users get their own workspace, visitors a per-browser one. */
export async function labApi<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { "X-Lab-Workspace": workspaceId() };
  const sb = supabase();
  const token = sb ? (await sb.auth.getSession()).data.session?.access_token : null;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(`${API_BASE}${path}`, { method: init.method ?? "GET", headers, body: init.body === undefined ? undefined : JSON.stringify(init.body) });
  if (!res.ok) {
    let detail = res.statusText;
    try { const j = await res.json(); detail = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail); } catch {}
    throw new ApiError(res.status, detail);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export function substitute(text: string, vars: Record<string, string>): string {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, name) => (name in vars ? vars[name] : m));
}

/** The URL with enabled params appended, variables filled in. */
export function resolveUrl(req: LabRequest, vars: Record<string, string>): string {
  const base = substitute(req.url.trim(), vars);
  const qs = req.params.filter((p) => p.on && p.key.trim())
    .map((p) => `${encodeURIComponent(substitute(p.key.trim(), vars))}=${encodeURIComponent(substitute(p.value, vars))}`).join("&");
  if (!qs) return base;
  return base + (base.includes("?") ? "&" : "?") + qs;
}

export function finalHeaders(req: LabRequest, vars: Record<string, string>): { key: string; value: string }[] {
  const out = req.headers.filter((h) => h.on && h.key.trim()).map((h) => ({ key: h.key.trim(), value: substitute(h.value, vars) }));
  const has = (k: string) => out.some((h) => h.key.toLowerCase() === k.toLowerCase());
  const a = req.auth;
  if (a.type === "bearer" && !has("Authorization")) out.push({ key: "Authorization", value: `Bearer ${substitute(a.token, vars).trim()}` });
  if (a.type === "basic" && !has("Authorization")) out.push({ key: "Authorization", value: `Basic ${btoa(`${substitute(a.username, vars)}:${substitute(a.password, vars)}`)}` });
  if (a.type === "apikey" && a.key.trim() && !has(a.key)) out.push({ key: a.key.trim(), value: substitute(a.value, vars) });
  if (req.bodyMode === "json" && !has("Content-Type")) out.push({ key: "Content-Type", value: "application/json" });
  return out;
}

/** Reads `items[0].name` style paths. */
export function jsonPath(data: unknown, path: string): { found: boolean; value?: unknown } {
  const parts = path.trim().replace(/^\$\.?/, "").match(/[^.[\]]+/g) ?? [];
  let cur: unknown = data;
  for (const p of parts) {
    if (cur === null || typeof cur !== "object") return { found: false };
    const next = Array.isArray(cur) ? cur[Number(p)] : (cur as Record<string, unknown>)[p];
    if (next === undefined) return { found: false };
    cur = next;
  }
  return { found: true, value: cur };
}

export type AssertionResult = { id: string; label: string; passed: boolean; detail: string };

/** Checks assertions against the real response the lab received. */
export function runAssertions(list: Assertion[], res: LabResponse): AssertionResult[] {
  const header = (name: string) => Object.entries(res.headers).find(([k]) => k.toLowerCase() === name.trim().toLowerCase())?.[1];
  return list.filter((a) => a.on).map((a) => {
    const meta = ASSERTION_LABELS[a.kind];
    const label = `${meta.label}${a.target ? ` ${a.target}` : ""}${a.expected && a.kind !== "header_exists" && a.kind !== "json_exists" ? ` ${a.expected}` : ""}`;
    switch (a.kind) {
      case "status": return { id: a.id, label, passed: res.status === Number(a.expected), detail: `got ${res.status}` };
      case "time_below": return { id: a.id, label, passed: res.time_ms < Number(a.expected), detail: `took ${res.time_ms.toFixed(1)} ms` };
      case "header_exists": { const v = header(a.target); return { id: a.id, label, passed: v !== undefined, detail: v === undefined ? "missing" : `= ${v}` }; }
      case "header_equals": { const v = header(a.target); return { id: a.id, label, passed: v === a.expected, detail: v === undefined ? "missing" : `got ${v}` }; }
      case "json_exists": { const r = jsonPath(res.json_body, a.target); return { id: a.id, label, passed: r.found, detail: r.found ? `= ${JSON.stringify(r.value)}` : "not found" }; }
      case "json_equals": {
        const r = jsonPath(res.json_body, a.target);
        let want: unknown = a.expected;
        try { want = JSON.parse(a.expected); } catch {}
        const passed = r.found && JSON.stringify(r.value) === JSON.stringify(want);
        return { id: a.id, label, passed, detail: r.found ? `got ${JSON.stringify(r.value)}` : "not found" };
      }
      case "body_contains": return { id: a.id, label, passed: res.body.includes(a.expected), detail: res.body.includes(a.expected) ? "found" : "not found" };
    }
  });
}

/** The current request as a pytest + requests test. */
export function toPython(req: LabRequest, vars: Record<string, string>): string {
  const url = resolveUrl(req, vars);
  const practice = url.startsWith(BASE_URL) || url.startsWith("/");
  const path = url.startsWith(BASE_URL) ? url.slice(BASE_URL.length) : url;
  const headers = finalHeaders(req, vars).filter((h) => !(req.bodyMode === "json" && h.key.toLowerCase() === "content-type"));
  // Public APIs keep their full URL (the sandbox can't reach them; this code is for running on your own machine).
  const lines = ["import requests", "", "", practice ? "def test_request(base_url):" : "def test_request():"];
  const args = [practice ? `f"{base_url}${path.replace(/[{}]/g, (c) => c + c)}"` : JSON.stringify(url)];
  if (headers.length) {
    lines.push(`    headers = {${headers.map((h) => `${JSON.stringify(h.key)}: ${JSON.stringify(h.value)}`).join(", ")}}`);
    args.push("headers=headers");
  }
  if (req.bodyMode === "json" && req.body.trim()) {
    let py = substitute(req.body, vars);
    try { py = pyLiteral(JSON.parse(py)); } catch { py = JSON.stringify(py); }
    lines.push(`    payload = ${py}`);
    args.push("json=payload");
  }
  lines.push(`    r = requests.${req.method.toLowerCase()}(${args.join(", ")})`);
  const asserts = req.assertions.filter((a) => a.on);
  if (!asserts.length) lines.push("    assert r.status_code == 200");
  for (const a of asserts) {
    const expr = pyPath(a.target);
    if (a.kind === "status") lines.push(`    assert r.status_code == ${Number(a.expected) || 200}`);
    if (a.kind === "time_below") lines.push(`    assert r.elapsed.total_seconds() * 1000 < ${Number(a.expected) || 500}`);
    if (a.kind === "header_exists") lines.push(`    assert ${JSON.stringify(a.target)} in r.headers`);
    if (a.kind === "header_equals") lines.push(`    assert r.headers[${JSON.stringify(a.target)}] == ${JSON.stringify(a.expected)}`);
    if (a.kind === "json_exists") lines.push(`    assert r.json()${expr} is not None`);
    if (a.kind === "json_equals") { let v: unknown = a.expected; try { v = JSON.parse(a.expected); } catch {} lines.push(`    assert r.json()${expr} == ${pyLiteral(v)}`); }
    if (a.kind === "body_contains") lines.push(`    assert ${JSON.stringify(a.expected)} in r.text`);
  }
  return lines.join("\n") + "\n";
}

function pyPath(path: string): string {
  return (path.trim().replace(/^\$\.?/, "").match(/[^.[\]]+/g) ?? []).map((p) => (/^\d+$/.test(p) ? `[${p}]` : `[${JSON.stringify(p)}]`)).join("");
}

function pyLiteral(v: unknown): string {
  if (v === null) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (Array.isArray(v)) return `[${v.map(pyLiteral).join(", ")}]`;
  if (typeof v === "object") return `{${Object.entries(v as Record<string, unknown>).map(([k, x]) => `${JSON.stringify(k)}: ${pyLiteral(x)}`).join(", ")}}`;
  return JSON.stringify(v);
}

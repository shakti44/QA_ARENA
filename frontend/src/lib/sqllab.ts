"use client";
import { api } from "./api";
import type { NewBadge } from "./progress";

export type Cell = string | number | null;
export type SqlTask = {
  slug: string; title: string; level: "Beginner" | "Intermediate" | "Advanced"; xp: number; brief: string;
  columns: string[]; mode: "query" | "change"; hint: string;
};
export type SqlInfo = { schema: string; practice_sql: string; tasks: SqlTask[] };
export type ResultSet = { columns: string[]; rows: Cell[][]; total: number };
export type RunOutcome = { ok: true; results: ResultSet[]; changes: number; ms: number } | { ok: false; error: string };
export type Verdict = { passed: boolean; message: string; columns?: string[]; rows?: Cell[][]; expected_rows?: number };
export type SubmitResult = {
  status: "passed" | "failed" | "error"; score: number; practice: Verdict; hidden: Verdict;
  xp_awarded: number; best_score: number; new_achievements: NewBadge[]; why: string | null;
};
export type Mine = { best: Record<string, number>; why: Record<string, string> };

export const getInfo = () => api<SqlInfo>("/lab/sql/info", { auth: false });
export const getMine = () => api<Mine>("/lab/sql/tasks/mine");
export const submitTask = (slug: string, sql: string) =>
  api<SubmitResult>(`/lab/sql/tasks/${encodeURIComponent(slug)}/submit`, { method: "POST", body: { sql } });

const TIMEOUT_MS = 5000;

/** Runs SQL against a fresh copy of the practice database in a Web Worker (SQLite compiled to WebAssembly).
 *  A query that runs longer than five seconds is stopped by terminating the worker. */
export class SqlRunner {
  private worker: Worker | null = null;
  private seq = 0;
  private pending = new Map<number, (v: RunOutcome | { ok: true }) => void>();
  constructor(private base: string) {}

  private start() {
    const w = new Worker("/sql-worker.js");
    w.onmessage = (e) => { const cb = this.pending.get(e.data.id); this.pending.delete(e.data.id); cb?.(e.data); };
    this.worker = w;
    return this.call(w, "load", this.base);
  }

  private call(w: Worker, type: string, sql: string) {
    const id = ++this.seq;
    return new Promise<RunOutcome | { ok: true }>((resolve) => { this.pending.set(id, resolve); w.postMessage({ id, type, sql }); });
  }

  async run(sql: string): Promise<RunOutcome> {
    if (!this.worker) await this.start();
    const w = this.worker!;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<RunOutcome>((resolve) => {
      timer = setTimeout(() => {
        w.terminate();
        this.worker = null;
        this.pending.clear();
        resolve({ ok: false, error: "Your SQL ran for more than 5 seconds and was stopped." });
      }, TIMEOUT_MS);
    });
    const out = await Promise.race([this.call(w, "exec", sql) as Promise<RunOutcome>, timeout]);
    clearTimeout(timer);
    return out;
  }

  dispose() { this.worker?.terminate(); this.worker = null; }
}

/** Table name → column definitions, read from the schema's CREATE TABLE statements. */
export function parseSchema(schema: string): { table: string; columns: { name: string; type: string }[] }[] {
  return [...schema.matchAll(/CREATE TABLE (\w+) \(([\s\S]*?)\);/g)].map(([, table, body]) => ({
    table,
    columns: body.split(",\n").map((l) => l.trim().split(/\s+/)).map(([name, ...rest]) => ({ name, type: rest.join(" ") })),
  }));
}

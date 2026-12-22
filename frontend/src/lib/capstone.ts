"use client";
import { labApi } from "./lab";
import type { NewBadge } from "./progress";

export type Layer = "ui" | "api" | "db";
export type RecordKind = "product" | "order";
export const LAYER_LABEL: Record<Layer, string> = { ui: "Store (UI)", api: "API", db: "Database" };
export type CapstoneInfo = {
  slug: string; title: string; difficulty: string; xp: number; technique: string; summary: string; brief: string;
  requirements: string[]; planted: number; fields: Record<RecordKind, string[]>; layers: Layer[]; max_findings: number;
  best_score: number | null;
};
export type Finding = { key: string; record: RecordKind; id: string; field: string; layer: Layer };
export type FindingResult = { index: number; verdict: "correct" | "partial" | "wrong" | "duplicate"; note: string };
export type CapstoneResult = {
  score: number; found: number; total: number; false_findings: number; penalty: number; findings: FindingResult[];
  xp_awarded: number; best_score: number; new_achievements: NewBadge[];
};

export const getCapstone = () => labApi<CapstoneInfo>("/lab/capstone");
export const startCapstone = () => labApi<{ base: string; app: string; token: string }>("/lab/capstone/session", { method: "POST" });
export const callShopApi = (path: string) =>
  labApi<{ status: number; body: unknown; time_ms: number }>(`/lab/capstone/api/${path.replace(/^\/+/, "")}`);
export const getShopDb = () => labApi<{ sql: string }>("/lab/capstone/db");
export const resetShop = () => labApi<void>("/lab/capstone/reset", { method: "POST" });
export const submitFindings = (findings: Finding[]) =>
  labApi<CapstoneResult>("/lab/capstone/submit", {
    method: "POST", body: { findings: findings.map(({ record, id, field, layer }) => ({ record, id: Number(id), field, layer })) },
  });

"use client";
import { supabase } from "./supabase";

export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function token(): Promise<string | null> {
  const sb = supabase();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const form = init.body instanceof FormData;
  if (init.body !== undefined && !form) headers["Content-Type"] = "application/json";
  if (init.auth !== false) {
    const t = await token();
    if (!t) throw new ApiError(401, "Not signed in");
    headers.Authorization = `Bearer ${t}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method: init.method ?? "GET", headers, body: init.body === undefined ? undefined : form ? (init.body as FormData) : JSON.stringify(init.body),
  });
  if (!res.ok) {
    let detail = res.statusText;
    try { const j = await res.json(); detail = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail); } catch {}
    throw new ApiError(res.status, detail);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export type Experience = "0-2" | "3-5" | "6-9" | "10+";
export type Me = {
  email: string | null; plan: string; username: string; display_name: string; headline: string | null; bio: string | null;
  location: string | null; experience: Experience | null; skills: string[]; is_public: boolean; is_admin?: boolean;
};
export type SyncedState = { completed: string[]; answers: Record<string, number>; bookmarks: string[] };
export type PublicProfile = Omit<Me, "email" | "plan"> & {
  member_since: string; lessons_completed: number; questions_answered: number; questions_correct: number;
  mock_interviews: number; categories: { category: string; name: string; answered: number; correct: number; total: number }[];
};

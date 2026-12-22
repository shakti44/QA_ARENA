"use client";
import { api } from "./api";

export type ContestItem = { key: string; title: string; kind: string; difficulty: "Beginner" | "Intermediate" | "Advanced"; points: number; href: string };
export type BoardRow = { rank: number; username: string | null; display_name: string; points: number; seconds: number | null; is_me: boolean };
export type MyEntry = {
  started_at: string; ends_at: string; running: boolean; points: number; seconds: number | null; rank: number | null;
  scores: Record<string, { best_score: number; points: number }>;
};
export type ContestDetail = {
  slug: string; title: string; starts_at: string; ends_at: string; duration_minutes: number; open: boolean; entrants: number;
  max_points: number; items: ContestItem[]; leaderboard: BoardRow[]; me: MyEntry | null;
};
export type PastContest = { slug: string; title: string; starts_at: string; ends_at: string; entrants: number; podium: BoardRow[] };

/** Signed-in callers also get their own entry and "(you)" on the board. */
export const getContest = (signedIn: boolean, slug = "current") => api<ContestDetail>(`/contests/${slug}`, { auth: signedIn });
export const listContests = () => api<{ current: Omit<ContestDetail, "leaderboard" | "me">; past: PastContest[] }>("/contests", { auth: false });
export const enterContest = (slug: string) => api<MyEntry>(`/contests/${slug}/enter`, { method: "POST" });
export const myEntry = (slug = "current") => api<MyEntry | null>(`/contests/${slug}/mine`);

export function clock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
}
export const minutes = (s: number | null) => (s === null ? "–" : clock(s * 1000));

"use client";
import { api } from "./api";
import type { NewBadge } from "./progress";

export type TrackCert = {
  track: string; title: string; level: string; lessons_done: number; lessons_total: number; questions: number; available: boolean;
  certificate: { code: string; score: number; issued_at: string } | null; attempt_id: number | null; retry_at: string | null; last_score: number | null;
};
export type Rules = { questions: number; minutes: number; pass_mark: number; cooldown_hours: number };
export type AttemptQuestion = { id: string; topic: string; difficulty: string; prompt: string; code: string | null; options: string[] };
export type Attempt = { id: number; track: string; started_at: string; deadline: string; pass_mark: number; questions: AttemptQuestion[] };
export type AttemptResult = {
  score: number; correct: number; total: number; passed: boolean; late: boolean; pass_mark: number;
  results: { id: string; topic: string; answered: boolean; correct: boolean }[]; certificate: string | null; retry_at: string | null;
  new_achievements: NewBadge[];
};
export type PublicCertificate = {
  code: string; holder_name: string; username: string | null; track: string; track_title: string; level: string; score: number;
  issued_at: string; lessons: number; assessment: { questions: number; minutes: number; pass_mark: number };
};

export const getCertificates = () => api<{ tracks: TrackCert[]; rules: Rules }>("/me/certificates");
export const startAttempt = (track: string) => api<Attempt>(`/me/certificates/${track}/attempts`, { method: "POST" });
export const getAttempt = (id: number) => api<Attempt>(`/me/certificates/attempts/${id}`);
export const submitAttempt = (id: number, answers: Record<string, number>) =>
  api<AttemptResult>(`/me/certificates/attempts/${id}/submit`, { method: "POST", body: { answers } });

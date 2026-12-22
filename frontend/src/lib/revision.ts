"use client";
import { api } from "./api";

// Same schedule as backend/app/revision.py (tests/test_revision.py checks they match). Days to wait after a review
// leaves a card in each box; box 0 means "got it wrong: again today".
export const INTERVALS_DAYS = [0, 1, 3, 7, 16, 35, 90];
export const MAX_BOX = INTERVALS_DAYS.length - 1;
export const MASTERED_BOX = 5;
const DAY = 86_400_000;

export type Card = { box: number; due: number; reviews: number; lapses: number };
export type Summary = {
  due: string[]; due_count: number; total: number; mastered: number; boxes: number[];
  upcoming: { date: string; count: number }[]; reviewed_today: number;
};
export type ReviewOutcome = { correct: boolean; correct_option: number; box: number };

export function afterReview(card: Card, correct: boolean, now = Date.now()): Card {
  const due = card.due <= now;
  if (correct && !due) return { ...card, reviews: card.reviews + 1 }; // early right answers don't move it up
  const box = correct ? Math.min(card.box + 1, MAX_BOX) : 0;
  return { box, due: now + INTERVALS_DAYS[box] * DAY, reviews: card.reviews + 1, lapses: card.lapses + (correct ? 0 : 1) };
}

export function firstSeen(correct: boolean, now = Date.now()): Card {
  return correct ? { box: 1, due: now + INTERVALS_DAYS[1] * DAY, reviews: 0, lapses: 0 } : { box: 0, due: now, reviews: 0, lapses: 0 };
}

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** The same summary the API gives, worked out from this browser's cards (signed-out learners). */
export function summarize(cards: Record<string, Card>, reviewedToday: number, now = Date.now()): Summary {
  const entries = Object.entries(cards);
  const due = entries.filter(([, c]) => c.due <= now).sort(([, a], [, b]) => a.box - b.box || a.due - b.due).map(([id]) => id);
  const boxes = INTERVALS_DAYS.map((_, b) => entries.filter(([, c]) => c.box === b).length);
  const today = new Date(iso(now)).getTime();
  const upcoming = Array.from({ length: 8 }, (_, i) => {
    const date = iso(today + i * DAY);
    return { date, count: entries.filter(([, c]) => c.due > now && iso(c.due) === date).length };
  });
  return { due: due.slice(0, 50), due_count: due.length, total: entries.length, mastered: boxes.slice(MASTERED_BOX).reduce((a, b) => a + b, 0),
    boxes, upcoming, reviewed_today: reviewedToday };
}

export const getRevision = () => api<Summary>("/me/revision");
export const sendReview = (id: string, choice: number) =>
  api<ReviewOutcome>(`/me/revision/${encodeURIComponent(id)}`, { method: "POST", body: { choice } });
export const markKnown = (id: string) => api<{ box: number }>(`/me/revision/${encodeURIComponent(id)}/known`, { method: "POST" });

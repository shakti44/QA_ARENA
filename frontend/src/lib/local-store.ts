"use client";
import { useCallback, useSyncExternalStore } from "react";

// Progress store. The page always reads and writes this device copy, so the UI updates instantly.
// When a learner is signed in, `setRemote` is given an object that also saves each change to their account
// (see lib/account.tsx), and `replaceSynced` loads the account's state after sign-in.
const KEY = "qa-arena:v1";
type Store = {
  bookmarks: string[];
  assessed: Record<string, "knew" | "partial" | "missed">;
  completed: string[];
  /** Interview practice: chosen option index per question id. */
  answers: Record<string, number>;
};
const EMPTY: Store = { bookmarks: [], assessed: {}, completed: [], answers: {} };

let cache: Store | null = null;
const listeners = new Set<() => void>();

function read(): Store {
  if (cache) return cache;
  try { cache = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { cache = EMPTY; }
  return cache!;
}
function write(next: Store) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}
type AnswerMode = "practice" | "quick" | "mock" | "single";
export type Remote = {
  answer(id: string, choice: number, mode: AnswerMode): void;
  clear(id: string): void;
  bookmark(id: string, on: boolean): void;
  complete(key: string, on: boolean): void;
  mock(category: string, picks: Record<string, number>, seconds: number): void;
};
let remote: Remote | null = null;
export function setRemote(r: Remote | null) { remote = r; }
export function readStore(): Store { return read(); }
export function replaceSynced(next: Pick<Store, "completed" | "answers" | "bookmarks">) { write({ ...read(), ...next }); }
export function resetStore() { write(EMPTY); }

const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

export function useLocalStore() {
  const store = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggleBookmark = useCallback((id: string) => {
    const s = read();
    const on = !s.bookmarks.includes(id);
    write({ ...s, bookmarks: on ? [...s.bookmarks, id] : s.bookmarks.filter((b) => b !== id) });
    remote?.bookmark(id, on);
  }, []);
  const assess = useCallback((id: string, v: Store["assessed"][string]) => {
    const s = read();
    write({ ...s, assessed: { ...s.assessed, [id]: v } });
  }, []);
  /** key = "track/lesson" */
  const toggleComplete = useCallback((key: string) => {
    const s = read();
    const on = !s.completed.includes(key);
    write({ ...s, completed: on ? [...s.completed, key] : s.completed.filter((k) => k !== key) });
    remote?.complete(key, on);
  }, []);
  const answerMcq = useCallback((id: string, choice: number, mode: AnswerMode = "single") => {
    const s = read();
    write({ ...s, answers: { ...s.answers, [id]: choice } });
    if (mode !== "mock") remote?.answer(id, choice, mode); // mock answers are sent together when it ends
  }, []);
  const recordMock = useCallback((category: string, picks: Record<string, number>, seconds: number) => {
    if (Object.keys(picks).length) remote?.mock(category, picks, seconds);
  }, []);
  const clearAnswers = useCallback((ids: string[]) => {
    const s = read();
    const answers = { ...s.answers };
    for (const id of ids) { delete answers[id]; remote?.clear(id); }
    write({ ...s, answers });
  }, []);
  return { ...store, toggleBookmark, assess, toggleComplete, answerMcq, clearAnswers, recordMock };
}

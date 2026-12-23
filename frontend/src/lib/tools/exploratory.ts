/** Session-based exploratory testing: charter, timed notes and a session report. */
export type NoteType = "bug" | "question" | "idea" | "risk" | "note";
export type Note = { id: number; type: NoteType; text: string; at: number /* ms into the session */ };
export type Session = {
  target: string; resources: string; information: string; tester: string; timeboxMin: number;
  startedAt: number | null; elapsedBefore: number; endedAt: number | null; notes: Note[]; areas: string;
};
export const NOTE_TYPES: { type: NoteType; label: string }[] = [
  { type: "bug", label: "Bug" }, { type: "question", label: "Question" }, { type: "idea", label: "Test idea" }, { type: "risk", label: "Risk" }, { type: "note", label: "Note" },
];
export const BLANK: Session = { target: "", resources: "", information: "", tester: "", timeboxMin: 45, startedAt: null, elapsedBefore: 0, endedAt: null, notes: [], areas: "" };

export const elapsed = (s: Session, now: number) => s.elapsedBefore + (s.startedAt !== null ? Math.max(0, now - s.startedAt) : 0);
export const clock = (ms: number) => { const t = Math.floor(ms / 1000); const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = t % 60; return `${h ? h + ":" : ""}${String(m).padStart(h ? 2 : 1, "0")}:${String(sec).padStart(2, "0")}`; };
export const charter = (s: Session) => `Explore ${s.target.trim() || "…"}${s.resources.trim() ? ` with ${s.resources.trim()}` : ""} to discover ${s.information.trim() || "…"}`;

export const start = (s: Session, now: number): Session => (s.startedAt !== null ? s : { ...s, startedAt: now, endedAt: null });
export const pause = (s: Session, now: number): Session => (s.startedAt === null ? s : { ...s, elapsedBefore: elapsed(s, now), startedAt: null });
export const end = (s: Session, now: number): Session => ({ ...pause(s, now), endedAt: now });
export const addNote = (s: Session, type: NoteType, text: string, now: number): Session =>
  text.trim() ? { ...s, notes: [...s.notes, { id: (s.notes.at(-1)?.id ?? 0) + 1, type, text: text.trim(), at: elapsed(s, now) }] } : s;

/** Prompts to vary what you try, grouped by the kind of thing they stress. */
export const HEURISTICS: { name: string; tips: string[] }[] = [
  { name: "Inputs", tips: ["Empty, one character, the longest allowed, one more", "Leading and trailing spaces, emoji, accents, right-to-left text", "Paste instead of typing; autofill; numbers with commas or spaces", "Values at, just inside and just outside every limit"] },
  { name: "Interruptions", tips: ["Refresh or go Back halfway through a flow", "Double-click the submit button; submit twice in two tabs", "Lose the network, then get it back", "Let the session expire, then continue"] },
  { name: "Data and state", tips: ["Create, read, update, delete: then do it again on the same record", "A brand-new account vs one with lots of history", "Two users editing the same thing", "Undo, cancel and go back: is anything half-saved?"] },
  { name: "Environment", tips: ["Small screen, zoom to 200%, landscape", "A different browser, language or time zone", "Slow network, old device, low battery mode", "Keyboard only; a screen reader"] },
  { name: "Claims", tips: ["Compare the page with the help text, emails and marketing", "Check what an error message promises really happens", "Do totals, counts and dates agree across screens?", "Is what the UI shows what the API returned?"] },
];

export function report(s: Session, now: number) {
  const ms = elapsed(s, now);
  const by = (t: NoteType) => s.notes.filter((n) => n.type === t);
  const section = (title: string, t: NoteType) => { const ns = by(t); return ns.length ? [`### ${title} (${ns.length})`, "", ...ns.map((n) => `- [${clock(n.at)}] ${n.text}`), ""] : []; };
  const started = s.notes.length || ms ? "" : "";
  return [
    "## Exploratory session report", started, "",
    `**Charter:** ${charter(s)}`, "",
    `**Tester:** ${s.tester.trim() || "-"} · **Time-box:** ${s.timeboxMin} min · **Time spent:** ${clock(ms)}${ms > s.timeboxMin * 60000 ? " (over the time-box)" : ""}`, "",
    ...(s.areas.trim() ? ["### Areas covered", "", ...s.areas.split(/\r?\n/).filter((l) => l.trim()).map((l) => `- ${l.trim()}`), ""] : []),
    `**Summary:** ${by("bug").length} bugs, ${by("question").length} questions, ${by("risk").length} risks, ${by("idea").length} test ideas, ${by("note").length} notes.`, "",
    ...section("Bugs", "bug"), ...section("Questions", "question"), ...section("Risks", "risk"), ...section("Test ideas", "idea"), ...section("Notes", "note"),
  ].filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}

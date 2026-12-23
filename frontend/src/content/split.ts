import type { Lesson, LessonBlock, Practice, QuizQuestion } from "./types";

/**
 * Splits a bundled lesson into one-concept lessons without retyping its content.
 *
 * A lesson body is a list of blocks; "h" blocks start sections. Each part names the sections it
 * takes ("" = the blocks before the first heading), in the order they should appear. Every
 * section of the source must be used exactly once (or listed in `drop`), so nothing is lost by
 * accident. Quiz questions and practice exercises are picked by index from the source, and
 * parts can add their own.
 */
export type Part = {
  title: string;
  minutes: number;
  objectives: string[];
  sections: string[];
  /** Blocks placed before the first section (an opening paragraph for the new lesson). */
  lead?: LessonBlock[];
  /** Blocks placed after the last section. */
  extra?: LessonBlock[];
  keyPoints: string[];
  quiz: (number | QuizQuestion)[];
  practice?: (number | Practice)[];
};

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function sectionsOf(src: Lesson) {
  const map = new Map<string, LessonBlock[]>();
  let current = "";
  map.set("", []);
  for (const b of src.blocks) {
    if (b.type === "h") {
      current = b.text;
      if (map.has(current)) throw new Error(`${src.slug}: duplicate heading "${current}"`);
      map.set(current, [b]);
    } else map.get(current)!.push(b);
  }
  return map;
}

export function split(src: Lesson, parts: Part[], drop: string[] = []): Lesson[] {
  const sections = sectionsOf(src);
  const used = new Set<string>(drop);
  const pick = <T,>(list: T[] | undefined, items: (number | T)[] | undefined, what: string) =>
    (items ?? []).map((it) => {
      if (typeof it !== "number") return it;
      const v = list?.[it];
      if (v === undefined) throw new Error(`${src.slug}: no ${what} ${it}`);
      return v;
    });

  const out = parts.map((p) => {
    const blocks: LessonBlock[] = [...(p.lead ?? [])];
    for (const name of p.sections) {
      const s = sections.get(name);
      if (!s) throw new Error(`${src.slug}: no section "${name}"`);
      if (used.has(name)) throw new Error(`${src.slug}: section "${name}" used twice`);
      used.add(name);
      // A part made of one headed section doesn't need that heading: the lesson title says it.
      const body = p.sections.length === 1 && name && !p.lead?.length ? s.slice(1) : s;
      blocks.push(...body);
    }
    blocks.push(...(p.extra ?? []));
    const practice = pick(src.practice, p.practice, "practice");
    return {
      slug: slugify(p.title),
      title: p.title,
      minutes: p.minutes,
      objectives: p.objectives,
      blocks,
      keyPoints: p.keyPoints,
      ...(practice.length ? { practice } : {}),
      quiz: pick(src.quiz, p.quiz, "quiz question"),
    } satisfies Lesson;
  });

  for (const [name, blocks] of sections) {
    if (!used.has(name) && !(name === "" && blocks.length === 0))
      throw new Error(`${src.slug}: section "${name || "(intro)"}" not placed in any part`);
  }
  return out;
}

/** Replaces each lesson that has a split spec with its parts, keeping the order. */
export function applySplits(lessons: Lesson[], specs: Record<string, Part[] | { parts: Part[]; drop: string[] }>): Lesson[] {
  return lessons.flatMap((l) => {
    const s = specs[l.slug];
    if (!s) return [l];
    return Array.isArray(s) ? split(l, s) : split(l, s.parts, s.drop);
  });
}

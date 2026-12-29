// Skill check: a short placement quiz.
// Each chosen course is cut into equal sections in teaching order; the quiz asks one question from each section.
// The learner starts at the first section they miss, so the result points at a real lesson, not a vague level.
// Nothing here is scored or sent anywhere: the result lives on this device only.

export type PoolQ = {
  id: string; q: string; code?: string; codeLang?: string;
  options: string[]; answer: number; why: string;
  lesson: { slug: string; title: string };
};
export type PoolSection = { start: { slug: string; title: string }; qs: PoolQ[] };
export type PoolTrack = {
  slug: string; title: string; icon: string; audience: string; lessons: number;
  practice?: string; sections: PoolSection[];
};

export const SECTIONS = 6;
export const MAX_COURSES = 3;
export const SECONDS_PER_QUESTION = 40;

export type Asked = { track: string; section: number; q: PoolQ };

/** One random question per section, courses in the order chosen. `rand` returns [0, 1). */
export function buildQuiz(pool: PoolTrack[], chosen: string[], rand: () => number = Math.random): Asked[] {
  return chosen.flatMap((slug) => {
    const t = pool.find((p) => p.slug === slug);
    if (!t) return [];
    return t.sections.map((s, section) => ({ track: slug, section, q: s.qs[Math.floor(rand() * s.qs.length)] }));
  });
}

export type Level = "New to this" | "Know the basics" | "Experienced" | "Strong";
export type CourseResult = {
  track: string; title: string; icon: string; practice?: string;
  correct: number; total: number;
  /** Sections passed in a row from the start. */
  cleared: number;
  level: Level;
  /** Lesson to start at; missing when every section was passed. */
  start?: { slug: string; title: string };
  /** Other lessons behind wrong answers after the starting point. */
  review: { slug: string; title: string }[];
};
export type SkillResult = { at: number; courses: CourseResult[] };

export function levelFor(cleared: number, total: number): Level {
  if (total > 0 && cleared >= total) return "Strong";
  if (cleared === 0) return "New to this";
  return cleared / total < 0.5 ? "Know the basics" : "Experienced";
}

/** `picks[i]` is the chosen option for asked[i]; undefined means skipped or out of time (counted as wrong). */
export function grade(pool: PoolTrack[], asked: Asked[], picks: (number | undefined)[]): CourseResult[] {
  const order: string[] = [];
  for (const a of asked) if (!order.includes(a.track)) order.push(a.track);
  return order.map((slug) => {
    const t = pool.find((p) => p.slug === slug)!;
    const mine = asked.map((a, i) => ({ a, ok: picks[i] === a.q.answer })).filter((x) => x.a.track === slug).sort((x, y) => x.a.section - y.a.section);
    const firstMiss = mine.findIndex((x) => !x.ok);
    const cleared = firstMiss < 0 ? mine.length : firstMiss;
    const review: { slug: string; title: string }[] = [];
    if (firstMiss >= 0) for (const x of mine.slice(firstMiss + 1)) if (!x.ok && !review.some((r) => r.slug === x.a.q.lesson.slug)) review.push(x.a.q.lesson);
    return {
      track: slug, title: t.title, icon: t.icon, practice: t.practice,
      correct: mine.filter((x) => x.ok).length, total: mine.length, cleared,
      level: levelFor(cleared, mine.length),
      start: firstMiss >= 0 ? t.sections[mine[firstMiss].a.section].start : undefined,
      review,
    };
  });
}

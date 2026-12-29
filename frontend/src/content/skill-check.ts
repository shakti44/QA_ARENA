// Builds the skill-check question pool at build time (server only), so the page ships a few hundred
// candidate questions instead of the whole bank. See lib/skill-check.ts for how they are used.
import { flatLessons, tracks } from "./curriculum";
import { mcqs } from "./question-bank";
import { SECTIONS, type PoolQ, type PoolTrack } from "@/lib/skill-check";

const PER_SECTION = 3;

/** Evenly spaced picks so candidates are stable between builds but not all from one lesson. */
function spread<T>(xs: T[], n: number): T[] {
  if (xs.length <= n) return xs;
  return Array.from({ length: n }, (_, i) => xs[Math.floor((i * xs.length) / n)]);
}

export function skillPool(): PoolTrack[] {
  return tracks.map((t) => {
    const lessons = flatLessons(t).filter((l) => l.lesson);
    const size = Math.ceil(lessons.length / SECTIONS);
    const sections = Array.from({ length: SECTIONS }, (_, i) => lessons.slice(i * size, (i + 1) * size))
      .filter((part) => part.length)
      .map((part) => {
        const slugs = new Set(part.map((l) => l.slug));
        const title = new Map(part.map((l) => [l.slug, l.title]));
        // questions with code longer than a screen are poor for a timed quiz
        const linked = mcqs.filter((q) => {
          if (!q.learn) return false;
          const [track, lesson] = q.learn.split("/");
          return track === t.slug && slugs.has(lesson) && (q.code ?? "").split("\n").length <= 14;
        }).sort((a, b) => part.findIndex((l) => `${t.slug}/${l.slug}` === a.learn) - part.findIndex((l) => `${t.slug}/${l.slug}` === b.learn));
        const qs: PoolQ[] = spread(linked, PER_SECTION).map((q) => {
          const slug = q.learn!.split("/")[1];
          return {
            id: q.id, q: q.q, code: q.code, codeLang: q.codeLang, options: q.options, answer: q.answer, why: q.why,
            lesson: { slug, title: title.get(slug) ?? slug },
          };
        });
        return { start: { slug: part[0].slug, title: part[0].title }, qs };
      })
      .filter((s) => s.qs.length);
    return { slug: t.slug, title: t.title, icon: t.icon, audience: t.audience, lessons: lessons.length, practice: t.practiceCategory, sections };
  });
}

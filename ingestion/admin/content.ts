// Reference-PDF extraction viewer, kept for the Phase 4 admin review area. Not part of the learner site.
// Read-only access to content extracted from the reference PDFs.
// Temporary static source until the FastAPI content API exists (Phase 3/4).
import raw from "../data/content.json";

export type Block = { type: "prose" | "code" | "bullet" | "break"; text: string };
export type Difficulty = "Beginner" | "Intermediate" | "Advanced" | "Expert";
export type Item = {
  id: string;
  category: string;
  topic: string;
  question: string;
  blocks: Block[];
  difficulty: Difficulty | null;
  contentType: "qa" | "qa_with_code" | "coding_problem" | "reference_topic";
  source: { type: "pdf"; file: string; page: number };
  review: "pending" | "approved";
  flags: string[];
};
export type Category = {
  slug: string;
  name: string;
  blurb: string;
  icon: string;
  count: number;
  topics: { name: string; count: number }[];
};

const data = raw as unknown as { files: { name: string; pages: number }[]; categories: Category[]; items: Item[] };

export const sourceFiles = data.files;
export const categories = data.categories;
export const items = data.items;

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getItem = (id: string) => items.find((i) => i.id === id);
export const itemsIn = (slug: string) => items.filter((i) => i.category === slug);

export const stats = {
  pdfs: data.files.length,
  pages: data.files.reduce((n, f) => n + f.pages, 0),
  items: data.items.length,
  questions: data.items.filter((i) => i.contentType !== "reference_topic").length,
  codingProblems: data.items.filter((i) => i.contentType === "coding_problem").length,
  topics: new Set(data.items.map((i) => i.topic)).size,
  populatedCategories: data.categories.filter((c) => c.count > 0).length,
  totalCategories: data.categories.length,
};

/** Items whose neighbours share a topic: a simple "related questions" until search exists. */
export function related(item: Item, n = 5) {
  return items.filter((i) => i.topic === item.topic && i.id !== item.id).slice(0, n);
}

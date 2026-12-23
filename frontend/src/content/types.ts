// Learning-hub content model. Mirrors the future `tracks / modules / lessons` tables (Phase 3).

/** Inline text supports **bold** and `code`. */
export type LessonBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "code"; lang: "java" | "python" | "javascript" | "typescript" | "sql" | "gherkin" | "text" | "bash" | "json" | "xml" | "yaml" | "groovy"; code: string; caption?: string; stdin?: string;
      /** Project file (e.g. "test_cart.py"): shown read-only, saved under this name and run on the learner's machine. */
      file?: string;
      /** Command run after saving this file (or, on a bash block with no file, the command it shows), e.g. "pytest -v test_cart.py". Checked by scripts/check-lessons.mjs. */
      command?: string;
      /** Code that needs libraries or tools learners install themselves (e.g. "Selenium 4 · Java"). Shown read-only with that note; not run by the checker. */
      needs?: string }
  | { type: "callout"; tone: "tip" | "warn" | "interview"; title: string; text: string }
  | { type: "table"; head: string[]; rows: string[][] };

/** Hands-on exercise: learners try it themselves, then reveal a hint and the solution. */
export type Practice = {
  task: string;
  lang: "python" | "java" | "sql" | "text" | "javascript" | "typescript" | "gherkin" | "bash" | "json";
  starter?: string;
  /** For pytest exercises: the solution is saved under this name and run with pytest locally. */
  file?: string;
  /** For pytest exercises: the summary pytest should print, e.g. "4 passed". */
  pytestResult?: string;
  /** Pre-filled Input box for exercises that call input(). */
  stdin?: string;
  /** Exercise that needs libraries or tools learners install themselves; no in-page runner. */
  needs?: string;
  hint?: string;
  solution: string;
  output?: string;
};

export type QuizQuestion = { q: string; options: string[]; answer: number; why: string };

export type Lesson = {
  slug: string;
  title: string;
  minutes: number;
  objectives: string[];
  blocks: LessonBlock[];
  keyPoints: string[];
  practice?: Practice[];
  quiz: QuizQuestion[];
};

export type Level = "Beginner" | "Intermediate" | "Advanced" | "Expert";

/** A lesson is "planned" until its body is written; planned lessons show in the outline but aren't clickable. */
export type LessonRef = { slug: string; title: string; lesson?: Lesson };
export type Module = { slug: string; title: string; summary: string; lessons: LessonRef[] };
/** Career roadmap level a track belongs to (1 = start here). */
export type Stage = { n: number; title: string; summary: string };

export type Track = {
  slug: string;
  stage: number;
  title: string;
  icon: string;
  level: Level;
  audience: "Manual" | "Automation" | "SDET" | "Foundations";
  summary: string;
  /** Interview-practice category to link to at the end of the track. */
  practiceCategory?: string;
  /** Course home introduction: who it's for, what to know first (track slugs or plain text), what you'll be able to do. */
  intro?: { forWho: string; before: { text: string; track?: string }[]; outcomes: string[] };
  modules: Module[];
};

/** Interview-practice multiple-choice question (written in our own words; never copied from the reference files). */
export type Mcq = {
  id: string;
  category: string;
  topic: string;
  difficulty: Level;
  q: string;
  /** Optional code shown with the question. */
  code?: string;
  codeLang?: "java" | "python" | "sql" | "text" | "javascript" | "typescript" | "gherkin" | "json" | "bash" | "xml";
  /** "What does this print?" questions: the checker runs `code` and requires the output to equal options[answer]. */
  checkOutput?: boolean;
  options: string[];
  answer: number;
  why: string;
  /** Lesson that teaches this, as "track/lesson-slug". */
  learn?: string;
};

export type McqCategory = { slug: string; name: string; blurb: string; icon: string };

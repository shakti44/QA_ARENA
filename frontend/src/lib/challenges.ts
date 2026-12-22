export type Language = "python" | "java";

export type ChallengeSummary = {
  slug: string; title: string; category: string; category_name: string; difficulty: string;
  kind: "function" | "pytest" | "reference"; summary: string; languages: Language[]; executable: boolean; xp: number;
};

export type ChallengeDetail = ChallengeSummary & {
  statement: string; starter: Partial<Record<Language, string>>; signatures: Partial<Record<Language, string>>;
  examples: { input: unknown[]; expected: unknown; note: string | null }[];
  hidden_cases: number; not_executable_reason: string | null; reference_solution: Partial<Record<Language, string>> | null;
  module: string | null; test_file: string | null;
};

export type CaseResult = {
  ordinal: number; hidden: boolean; passed: boolean; status: "passed" | "wrong_answer" | "error" | "timeout" | "not_run";
  note: string | null; input: unknown[] | null; expected: unknown; actual: unknown; output: string | null; error: string | null;
};

export type RunResult = {
  mode: "run" | "submit"; status: "passed" | "failed" | "error" | "compile_error" | "timeout" | "invalid";
  message: string | null; passed: number; total: number; score: number; duration_ms: number; log: string;
  cases: CaseResult[]; xp_awarded: number; best_score: number | null; submission_id: number | null;
  daily_bonus?: number; new_achievements?: import("./progress").NewBadge[];
};

export type Completion = { kind: "challenge" | "mission"; slug: string; best_score: number; xp_earned: number; completed: boolean };

export const DIFFICULTY_TONE: Record<string, "accent" | "info" | "warn" | "danger"> = {
  Beginner: "accent", Intermediate: "info", Advanced: "warn", Expert: "danger",
};

/** Python-style literal for showing inputs and outputs. */
export function show(value: unknown): string {
  if (value === null || value === undefined) return "None";
  if (typeof value === "boolean") return value ? "True" : "False";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : String(value);
  if (Array.isArray(value)) return `[${value.map(show).join(", ")}]`;
  return `{${Object.entries(value as Record<string, unknown>).map(([k, v]) => `${JSON.stringify(k)}: ${show(v)}`).join(", ")}}`;
}

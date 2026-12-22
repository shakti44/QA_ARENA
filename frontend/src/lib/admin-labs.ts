export type LabMission = {
  slug: string; title: string; lab: "web" | "mobile"; kind: "bug_hunt" | "test_design" | "locators"; difficulty: string; xp: number;
  technique: string; active: boolean; seeded: boolean; attempts: number; learners: number; avg_score: number | null; perfect: number;
};
export type LabTask = { lab: "api" | "mobile"; slug: string; title: string; level: string; xp: number; learners_done: number };
export type LabOverview = { missions: LabMission[]; tasks: LabTask[] };

export type AdminReport = {
  title: string; area: string | null; category: string | null; severity: string; priority: string; steps: string; expected: string;
  actual: string; matched_bug: string | null; quality: number | null;
};
export type MissionAdminDetail = Omit<LabMission, "technique" | "seeded"> & {
  summary: string; requirements: string[];
  bugs?: { key: string; title: string; areas: string[]; categories: string[]; severity: string; found_by: number }[];
  unmatched_reports?: number;
  targets?: { key: string; label: string; scene: string; element: string; points: number; correct_in_recent: number }[];
  coverage?: { key: string; label: string; points: number }[];
  submissions: { id: number; user: string; score: number; xp_awarded: number; created_at: string; reports: AdminReport[]; rows: Record<string, unknown>[] }[];
};

export type AdminChallenge = {
  slug: string; title: string; category: string; difficulty: string; kind: string; languages: string[]; executable: boolean; xp: number;
  origin: "builtin" | "custom"; active: boolean; updated_at: string | null; submissions: number; learners: number; solved: number;
};

export type Param = { name: string; type: string };
export type DraftCase = { args: string; hidden: boolean; note: string; expected?: unknown; error?: string | null };
export type Draft = {
  slug: string; title: string; difficulty: string; xp: number; summary: string; statement: string; function: string; java_method: string;
  params: Param[]; returns: string; unordered: boolean; cases: DraftCase[]; solution_py: string; solution_java: string;
};
export type Preview = { ok: boolean; problems: string[]; cases: { expected: unknown; error: string | null }[]; java: { ok: boolean; message: string | null } | null };

export const LAB_NAME: Record<string, string> = { web: "Web Testing Lab", mobile: "Mobile Testing Lab", api: "API Testing Lab" };
export const KIND_NAME: Record<string, string> = { bug_hunt: "Bug hunt", test_design: "Test design", locators: "Locators" };

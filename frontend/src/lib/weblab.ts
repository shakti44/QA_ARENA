export type MissionSummary = {
  slug: string; title: string; kind: "bug_hunt" | "test_design"; app: string; difficulty: string; summary: string;
  technique: string; xp: number; bug_count?: number; best_score: number | null;
};

export type MissionDetail = Omit<MissionSummary, "best_score"> & {
  brief: string; requirements: string[];
  areas?: string[]; categories?: string[]; severities?: string[]; priorities?: string[]; max_reports?: number;
  field_label?: string; max_rows?: number; exact_values?: boolean;
};

export type Report = {
  id: string; title: string; area: string; category: string; steps: string; expected: string; actual: string;
  severity: "Low" | "Medium" | "High" | "Critical"; priority: "P1" | "P2" | "P3" | "P4";
};

export type Row = { id: string; value: string; expected: "accept" | "reject" };

export type HuntResult = {
  score: number; found: number; total: number; false_reports: number; penalty: number; xp_awarded: number; best_score: number;
  reports: { index: number; matched: boolean; bug: string | null; quality: number | null; notes: string[] }[];
  new_achievements?: import("./progress").NewBadge[];
};

export type DesignResult = {
  score: number; correct: number; total_rows: number; covered: string[]; missed: string[]; xp_awarded: number; best_score: number;
  rows: { index: number; correct: boolean; should: "accept" | "reject" }[];
  new_achievements?: import("./progress").NewBadge[];
};

export const APP_HOSTS: Record<string, string> = { signup: "codecamp.qa-arena.test", shop: "shop.qa-arena.test", bank: "payeasy.qa-arena.test", agree: "ledgerlane.qa-arena.test" };

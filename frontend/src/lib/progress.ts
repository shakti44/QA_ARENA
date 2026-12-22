export type Tier = "bronze" | "silver" | "gold";
export type NewBadge = { slug: string; title: string; tier: Tier; icon: string };
export type BadgeItem = NewBadge & { description: string; earned_at: string | null; progress?: number; target?: number };
export type CategoryXp = { slug: string; name: string; xp: number };
export type DayCount = { date: string; count: number };
export type Summary = {
  xp: number; rank: number | null; streak: { current: number; longest: number }; categories: CategoryXp[];
  counts: { challenges_solved: number; bugs_found: number; missions_perfect: number; lessons: number; correct_answers: number; mocks: number; daily_solved: number; lab_tasks: number };
  activity: DayCount[];
};
export type MyStats = Summary & {
  weekly_xp: { week: string; xp: number }[];
  recent: { amount: number; source: string; slug: string; category: string; created_at: string; title: string }[];
  new_achievements: NewBadge[];
};
export type PublicProgress = Summary & {
  achievements: BadgeItem[]; achievements_total: number;
  solved: { slug: string; title: string; difficulty: string; completed_at: string | null }[];
  certificates: { code: string; title: string; score: number; issued_at: string }[];
};
export type LeaderEntry = { rank: number; xp: number; username: string | null; display_name: string; is_me: boolean };
export type Leaderboard = {
  period: "all" | "month" | "week"; category: string | null; since: string | null; participants: number;
  entries: LeaderEntry[]; me: { xp: number; rank: number | null } | null; categories: Record<string, string>;
};
export type Daily = {
  date: string; bonus?: number; solvers?: number; solved_by_me?: boolean | null;
  challenge: { slug: string; title: string; difficulty: string; xp: number; summary: string; category: string; languages: string[] } | null;
};

export const SOURCE_LABEL: Record<string, string> = { challenge: "Challenge", mission: "Lab mission", lab_task: "Lab task", daily: "Daily bonus" };
export const fmt = (n: number) => n.toLocaleString("en-US");

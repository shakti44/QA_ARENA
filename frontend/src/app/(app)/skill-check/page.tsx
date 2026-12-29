import type { Metadata } from "next";
import { SkillCheck } from "@/components/skill-check/skill-check";
import { skillPool } from "@/content/skill-check";

export const metadata: Metadata = { title: "Skill check", description: "A short placement quiz that finds the right lesson to start each QA course from." };

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Skill check</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi">Find your starting point</h1>
      <div className="mt-4"><SkillCheck pool={skillPool()} /></div>
    </div>
  );
}

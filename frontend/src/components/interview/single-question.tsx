"use client";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocalStore } from "@/lib/local-store";
import { McqCard, type McqView } from "./mcq-card";

/** A question on its own page: the learner's earlier answer is remembered on this device. */
export function SingleQuestion({ q }: { q: McqView }) {
  const { answers, answerMcq, clearAnswers } = useLocalStore();
  const choice = answers[q.id];
  return (
    <div>
      <McqCard q={q} choice={choice} onChoose={(i) => answerMcq(q.id, i)} />
      {choice !== undefined && (
        <Button variant="secondary" className="mt-4" onClick={() => clearAnswers([q.id])}><RotateCcw /> Try again</Button>
      )}
    </div>
  );
}

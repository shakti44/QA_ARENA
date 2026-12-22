"use client";
import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocalStore } from "@/lib/local-store";

export function CompleteButton({ id }: { id: string }) {
  const { completed, toggleComplete } = useLocalStore();
  const done = completed.includes(id);
  return (
    <Button variant={done ? "secondary" : "primary"} onClick={() => toggleComplete(id)} aria-pressed={done}>
      {done ? <><CheckCircle2 className="text-accent" /> Completed</> : <><Circle /> Mark lesson complete</>}
    </Button>
  );
}

"use client";
import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocalStore } from "@/lib/local-store";
import { PopIn } from "@/components/motion";

export function CompleteButton({ id }: { id: string }) {
  const { completed, toggleComplete } = useLocalStore();
  const done = completed.includes(id);
  return (
    <Button variant={done ? "secondary" : "primary"} onClick={() => toggleComplete(id)} aria-pressed={done}>
      {done ? <><PopIn><CheckCircle2 className="size-4 text-accent" /></PopIn> Completed</> : <><Circle /> Mark lesson complete</>}
    </Button>
  );
}

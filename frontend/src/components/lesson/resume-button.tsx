"use client";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocalStore } from "@/lib/local-store";

/** Start, continue or review a course, from the lessons this browser has marked complete. */
export function ResumeButton({ track, lessons }: { track: string; lessons: { slug: string; title: string; n: number }[] }) {
  const { completed } = useLocalStore();
  if (!lessons.length) return null;
  const done = lessons.filter((l) => completed.includes(`${track}/${l.slug}`)).length;
  const nextUp = lessons.find((l) => !completed.includes(`${track}/${l.slug}`));
  if (!nextUp) {
    return <Button asChild variant="secondary"><Link href={`/learn/${track}/${lessons[0].slug}`}><RotateCcw /> Course complete · review from lesson 1</Link></Button>;
  }
  return (
    <Button asChild>
      <Link href={`/learn/${track}/${nextUp.slug}`}>
        {done === 0 ? "Start with lesson 1" : `Continue: lesson ${nextUp.n}, ${nextUp.title}`} <ArrowRight />
      </Link>
    </Button>
  );
}

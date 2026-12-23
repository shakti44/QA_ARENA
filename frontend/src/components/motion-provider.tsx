"use client";
import { MotionConfig } from "motion/react";

/** Motion animations follow the visitor's "reduce motion" setting (transforms off, fades kept). */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

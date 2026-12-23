"use client";
import { useRef } from "react";
import { useInView } from "motion/react";

/** Runs the CSS loops inside it only while it's on screen (they're paused otherwise, to spare slow phones). */
export function PlayInView({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "40px" });
  return <div ref={ref} aria-hidden data-play={inView ? "on" : "off"} className={className}>{children}</div>;
}

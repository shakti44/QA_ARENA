"use client";
import { useEffect, useState } from "react";
import type { McqView } from "@/components/interview/mcq-card";
import type { Mcq } from "@/content/types";
import { api } from "./api";

export type LessonLinks = Record<string, { href: string; title: string; track: string }>;

let cache: Promise<Mcq[]> | null = null;
/** Questions admins published from reviewed reference items. Fetched once per page load; [] if the API is down. */
export function fetchPublished(): Promise<Mcq[]> {
  cache ??= api<Mcq[]>("/questions/published", { auth: false }).catch(() => { cache = null; return []; });
  return cache;
}

export function usePublished(lessons: LessonLinks, category?: string): McqView[] {
  const [list, setList] = useState<McqView[]>([]);
  useEffect(() => {
    let live = true;
    fetchPublished().then((qs) => {
      if (live) setList(qs.filter((q) => !category || q.category === category).map((q) => ({ ...q, lesson: q.learn ? lessons[q.learn] : undefined })));
    });
    return () => { live = false; };
  }, [lessons, category]);
  return list;
}

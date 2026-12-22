import { NextResponse } from "next/server";
import { getMcq, toView } from "@/content/question-bank";

/** Full questions (with answers and explanations) for the ids asked for: the revision page loads only what's due. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const ids = Array.isArray(body?.ids) ? body.ids.filter((x: unknown) => typeof x === "string").slice(0, 800) : [];
  const out = ids.map((id: string) => getMcq(id)).filter(Boolean).map((q: NonNullable<ReturnType<typeof getMcq>>) => toView(q));
  return NextResponse.json(out);
}

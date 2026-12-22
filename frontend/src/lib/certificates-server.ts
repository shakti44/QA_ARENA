import "server-only";
import type { PublicCertificate } from "./certificates";

const API = (process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000").replace(/\/$/, "");

/** Server-side read for the public certificate page (null if there's no such certificate). */
export async function fetchCertificate(code: string): Promise<PublicCertificate | null> {
  if (!/^[0-9A-Za-z]{1,16}$/.test(code)) return null;
  const res = await fetch(`${API}/certificates/${code}`, { cache: "no-store" }).catch(() => null);
  return res?.ok ? res.json() : null;
}

/** Decode a JWT (without verifying it) and point out what a tester should look at. */
export type Finding = { level: "bad" | "warn" | "info" | "ok"; text: string };
export type Decoded = {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  times: { claim: string; label: string; date: string; relative: string }[];
  findings: Finding[];
};

function b64urlDecode(part: string, what: string): string {
  if (!/^[A-Za-z0-9_-]*$/.test(part)) throw new Error(`The ${what} has characters that aren't allowed in base64url.`);
  const b64 = part.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((part.length + 3) % 4);
  let bin: string;
  try { bin = atob(b64); } catch { throw new Error(`The ${what} isn't valid base64url.`); }
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function rel(seconds: number) {
  const a = Math.abs(seconds), sign = seconds < 0 ? "ago" : "from now";
  const [n, u] = a < 90 ? [Math.round(a), "second"] : a < 5400 ? [Math.round(a / 60), "minute"] : a < 129600 ? [Math.round(a / 3600), "hour"] : [Math.round(a / 86400), "day"];
  return `${n} ${u}${n === 1 ? "" : "s"} ${sign}`;
}

const SENSITIVE = /pass(word)?|pwd|secret|ssn|social.?security|card.?number|cvv|cvc|pin$|private.?key|api.?key/i;

export function decodeJwt(raw: string, nowMs = Date.now()): Decoded {
  const token = raw.trim().replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("Paste a token.");
  const parts = token.split(".");
  if (parts.length === 5) throw new Error("This has 5 parts, so it's an encrypted token (JWE). Its claims can't be read without the key.");
  if (parts.length !== 3) throw new Error(`A JWT has 3 parts separated by dots; this has ${parts.length}.`);
  const parse = (p: string, what: string) => {
    const text = b64urlDecode(p, what);
    try { const v = JSON.parse(text); if (!v || typeof v !== "object" || Array.isArray(v)) throw 0; return v as Record<string, unknown>; }
    catch { throw new Error(`The ${what} decodes, but it isn't a JSON object.`); }
  };
  const header = parse(parts[0], "header"), payload = parse(parts[1], "payload");
  const now = nowMs / 1000, f: Finding[] = [];
  const times: Decoded["times"] = [];
  for (const [claim, label] of [["iat", "Issued"], ["nbf", "Not valid before"], ["exp", "Expires"]] as const) {
    const v = payload[claim];
    if (v === undefined) continue;
    if (typeof v !== "number") { f.push({ level: "bad", text: `"${claim}" should be a number of seconds since 1970, but it's ${JSON.stringify(v)}.` }); continue; }
    if (v > 1e11) f.push({ level: "warn", text: `"${claim}" looks like milliseconds. JWT times are in seconds, so servers will read this as a date far in the future.` });
    times.push({ claim, label, date: new Date(v * 1000).toISOString().replace(".000Z", "Z"), relative: rel(v - now) });
  }
  const alg = String(header.alg ?? "");
  if (!alg) f.push({ level: "bad", text: "The header has no \"alg\"." });
  else if (alg.toLowerCase() === "none") f.push({ level: "bad", text: "alg is \"none\": the token is unsigned. A server must reject it; test that it does." });
  else if (/^HS/.test(alg)) f.push({ level: "info", text: `${alg} uses a shared secret. Test that the server rejects a token signed with a different or empty secret.` });
  else f.push({ level: "info", text: `${alg} uses a public/private key pair. Test that changing the header to HS256 or "none" gets rejected.` });
  if (!parts[2] && alg.toLowerCase() !== "none") f.push({ level: "bad", text: "The signature part is empty." });
  const exp = payload.exp, nbf = payload.nbf, iat = payload.iat;
  if (typeof exp !== "number") f.push({ level: "warn", text: "No \"exp\" claim: this token never expires." });
  else if (exp < now) f.push({ level: "warn", text: `Expired ${rel(exp - now)}.` });
  else f.push({ level: "ok", text: `Valid until ${new Date(exp * 1000).toISOString().replace(".000Z", "Z")} (${rel(exp - now)}).` });
  if (typeof nbf === "number" && nbf > now) f.push({ level: "warn", text: `Not valid yet: "nbf" is ${rel(nbf - now)}.` });
  if (typeof exp === "number" && typeof iat === "number") {
    const life = exp - iat;
    if (life <= 0) f.push({ level: "bad", text: "\"exp\" is not after \"iat\"." });
    else if (life > 86400) f.push({ level: "warn", text: `Lifetime is ${rel(life).replace(" from now", "")}. Access tokens usually last minutes to an hour.` });
  }
  if (typeof iat === "number" && iat > now + 300) f.push({ level: "warn", text: "\"iat\" is in the future. Check the issuer's clock." });
  if (!("aud" in payload)) f.push({ level: "info", text: "No \"aud\" (audience): the token isn't tied to one API, so it might be accepted by others." });
  if (!("iss" in payload)) f.push({ level: "info", text: "No \"iss\" (issuer)." });
  const risky = Object.keys(payload).filter((k) => SENSITIVE.test(k));
  if (risky.length) f.push({ level: "bad", text: `Claims that look sensitive: ${risky.join(", ")}. Anyone holding the token can read the payload; it is only encoded, not encrypted.` });
  if (header.jku || header.x5u) f.push({ level: "warn", text: "The header names a key URL (jku/x5u). Test that the server ignores keys from URLs it doesn't trust." });
  if (header.kid !== undefined) f.push({ level: "info", text: `"kid" is ${JSON.stringify(header.kid)}. Try an unknown kid, and a path or SQL-like value, and expect a clean rejection.` });
  return { header, payload, signature: parts[2], times, findings: f };
}

/** Auth tests worth running against any API that takes this kind of token. */
export const JWT_TESTS = [
  "No Authorization header at all → 401",
  "\"Bearer\" with an empty or garbage token → 401",
  "An expired token (wait for exp, or ask for a short-lived one) → 401",
  "Change one character of the payload but keep the signature → 401",
  "Set alg to \"none\" and drop the signature → 401",
  "A token for another user: can you read or change their data? → 403 or 404",
  "A valid token for a different audience or environment → 401",
  "A token after logout or password change → 401 if the API promises revocation",
  "The token in a query string or log line: it should never appear there",
];

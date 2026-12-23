/** Bug report builder: fields, quality checks, and Markdown / Jira / plain-text output. */
export type Severity = "Critical" | "Major" | "Minor" | "Trivial";
export type Bug = {
  title: string; environment: string; build: string; severity: Severity; priority: "P1" | "P2" | "P3" | "P4";
  reproducibility: string; preconditions: string; steps: string; expected: string; actual: string; evidence: string; logs: string;
};
export const SEVERITY_HELP: Record<Severity, string> = {
  Critical: "Crash, data loss, security hole, or a core flow (pay, sign in) is blocked with no workaround",
  Major: "An important feature is wrong or blocked, but there is a workaround or it affects some users",
  Minor: "Something is wrong but the feature still does its job",
  Trivial: "Cosmetic: typos, alignment, colours",
};
export const BLANK: Bug = { title: "", environment: "", build: "", severity: "Major", priority: "P2", reproducibility: "Always (3/3)", preconditions: "", steps: "", expected: "", actual: "", evidence: "", logs: "" };
export const SAMPLE: Bug = {
  title: "Checkout total ignores a valid discount code on Safari (iOS 18)",
  environment: "iPhone 15, iOS 18.2, Safari 18\nStaging: https://staging.shop.example.com",
  build: "web 4.12.0 (build 2291)", severity: "Major", priority: "P2", reproducibility: "Always (3/3)",
  preconditions: "Signed in as ana.silva@example.com with one item (Desk lamp, $24.00) in the cart",
  steps: "1. Open the cart\n2. Enter the code SAVE10 in \"Discount code\" and tap Apply\n3. Tap Checkout",
  expected: "The order summary shows Discount −$2.40 and Total $21.60",
  actual: "The message \"Code applied\" appears, but the summary still shows Total $24.00 and no discount line. On Chrome (desktop) the same steps give $21.60.",
  evidence: "checkout-safari.png, screen-recording.mov", logs: "POST /api/cart/discount 200 {\"discount\":2.4}\nGET /api/cart 200 {\"total\":24.0}",
};

const VAGUE_TITLE = /^(bug|issue|error|problem|not working|broken|doesn'?t work|fix (this|it))\b|^[^a-z]*$/i;
const VAGUE_TEXT = /\b(doesn'?t work|not working|is broken|weird|wrong|bad|some ?times?|etc\.?)\b/i;
export type Check = { level: "bad" | "warn" | "ok"; text: string };

export function review(b: Bug): { checks: Check[]; score: number; total: number } {
  const c: Check[] = [];
  const pass = (ok: boolean, good: string, bad: Check) => c.push(ok ? { level: "ok", text: good } : bad);
  const t = b.title.trim();
  pass(t.length >= 20 && t.length <= 120 && !VAGUE_TITLE.test(t) && !/!{2,}/.test(t), "The title says what goes wrong and where.",
    { level: "bad", text: !t ? "Add a title." : (t.length < 20 || VAGUE_TITLE.test(t) ? "Make the title specific: what goes wrong, where, and under which condition." : t.length > 120 ? "Shorten the title; put details in the description." : "") + (/!{2,}/.test(t) ? " Drop the exclamation marks: severity says how bad it is." : "") });
  pass(/\S/.test(b.environment) && /\d/.test(b.environment + b.build), "The environment includes versions.",
    { level: "warn", text: "Say where it happened, with versions: OS, browser or device, and the app build or URL." });
  const steps = b.steps.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  pass(steps.length >= 2, "The steps can be followed one by one.",
    { level: steps.length ? "warn" : "bad", text: steps.length ? "Split the steps into one action per line, numbered." : "Add numbered steps to reproduce." });
  pass(!!b.expected.trim() && !!b.actual.trim() && b.expected.trim().toLowerCase() !== b.actual.trim().toLowerCase(), "Expected and actual results are both stated.",
    { level: "bad", text: "State both the expected and the actual result, separately." });
  const vague = b.actual.match(VAGUE_TEXT);
  pass(!vague && b.actual.trim().length >= 15, "The actual result is specific.",
    { level: "warn", text: vague ? `"${vague[0]}" doesn't say what you saw. Describe it: the message, value, status code or screen.` : "Describe the actual result in more detail." });
  pass(/\d|always|once|every time/i.test(b.reproducibility), "Reproducibility is stated.",
    { level: "warn", text: "Say how often it happens, e.g. Always (3/3) or Sometimes (2/5)." });
  pass(!!b.evidence.trim() || !!b.logs.trim(), "Evidence is attached.", { level: "warn", text: "Attach a screenshot, recording, log or request/response. It saves a round trip." });
  const mismatch = (b.severity === "Trivial" && (b.priority === "P1")) || (b.severity === "Critical" && b.priority === "P4");
  pass(!mismatch, "Severity and priority are consistent.",
    { level: "warn", text: `${b.severity} severity with ${b.priority} priority is unusual. It can be right (a typo in the logo is trivial but urgent), so add a sentence on why.` });
  if (/\b(crash|500|exception|stack ?trace|error code)\b/i.test(b.actual) && !b.logs.trim()) c.push({ level: "warn", text: "The actual result mentions an error. Paste the log, error message or failing request." });
  if (/password|token|secret|api[_-]?key|authorization:/i.test(b.logs + b.steps + b.preconditions)) c.push({ level: "warn", text: "Something looks like a password or token. Remove secrets before you file the bug." });
  const scored = c.slice(0, 8);
  return { checks: c, score: scored.filter((x) => x.level === "ok").length, total: scored.length };
}

const numbered = (s: string) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => l.replace(/^(\d+[.)]|[-*•])\s*/, ""));

export function toMarkdown(b: Bug) {
  return [
    `## ${b.title || "(untitled bug)"}`, "",
    `**Severity:** ${b.severity} · **Priority:** ${b.priority} · **Reproducible:** ${b.reproducibility || "-"}`, "",
    "### Environment", "", ...b.environment.split(/\r?\n/).filter((l) => l.trim()).map((l) => `- ${l.trim()}`), ...(b.build.trim() ? [`- Build: ${b.build.trim()}`] : []), "",
    ...(b.preconditions.trim() ? ["### Preconditions", "", b.preconditions.trim(), ""] : []),
    "### Steps to reproduce", "", ...numbered(b.steps).map((s, i) => `${i + 1}. ${s}`), "",
    "### Expected result", "", b.expected.trim(), "",
    "### Actual result", "", b.actual.trim(), "",
    ...(b.evidence.trim() ? ["### Evidence", "", b.evidence.trim(), ""] : []),
    ...(b.logs.trim() ? ["### Logs", "", "```", b.logs.replace(/```/g, "ˋˋˋ").trimEnd(), "```", ""] : []),
  ].join("\n");
}

/** Jira wiki markup (Jira Server/Data Center, and the classic editor in Cloud). */
export function toJira(b: Bug) {
  const esc = (s: string) => s.replace(/([{}[\]|*_+^~-])/g, "\\$1");
  return [
    `h2. ${esc(b.title || "(untitled bug)")}`, "",
    `*Severity:* ${b.severity} | *Priority:* ${b.priority} | *Reproducible:* ${esc(b.reproducibility || "-")}`, "",
    "h3. Environment", ...b.environment.split(/\r?\n/).filter((l) => l.trim()).map((l) => `* ${esc(l.trim())}`), ...(b.build.trim() ? [`* Build: ${esc(b.build.trim())}`] : []), "",
    ...(b.preconditions.trim() ? ["h3. Preconditions", esc(b.preconditions.trim()), ""] : []),
    "h3. Steps to reproduce", ...numbered(b.steps).map((s) => `# ${esc(s)}`), "",
    "h3. Expected result", esc(b.expected.trim()), "",
    "h3. Actual result", esc(b.actual.trim()), "",
    ...(b.evidence.trim() ? ["h3. Evidence", esc(b.evidence.trim()), ""] : []),
    ...(b.logs.trim() ? ["h3. Logs", "{noformat}", b.logs.replace(/\{noformat\}/g, "{ noformat }").trimEnd(), "{noformat}", ""] : []),
  ].join("\n");
}

export function toText(b: Bug) {
  return [
    `TITLE: ${b.title}`, `SEVERITY: ${b.severity}   PRIORITY: ${b.priority}   REPRODUCIBLE: ${b.reproducibility}`,
    `ENVIRONMENT: ${b.environment.replace(/\s*\n\s*/g, "; ")}${b.build ? `; build ${b.build}` : ""}`,
    ...(b.preconditions.trim() ? [`PRECONDITIONS: ${b.preconditions.trim()}`] : []),
    "STEPS:", ...numbered(b.steps).map((s, i) => `  ${i + 1}. ${s}`),
    `EXPECTED: ${b.expected.trim()}`, `ACTUAL: ${b.actual.trim()}`,
    ...(b.evidence.trim() ? [`EVIDENCE: ${b.evidence.trim()}`] : []), ...(b.logs.trim() ? ["LOGS:", b.logs.trimEnd()] : []),
  ].join("\n") + "\n";
}

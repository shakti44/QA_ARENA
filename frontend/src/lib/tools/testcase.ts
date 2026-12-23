/** Test case writer: structure, review checks and exports (CSV for spreadsheets and test-management imports, Markdown, Gherkin). */
export type Step = { action: string; expected: string };
export type TestCase = {
  id: string; title: string; feature: string; priority: "P1" | "P2" | "P3" | "P4"; type: string;
  preconditions: string; data: string; steps: Step[];
};
export const TYPES = ["Functional", "Negative", "Boundary", "UI", "API", "Security", "Performance", "Accessibility", "Regression"];

export const blankCase = (n: number): TestCase => ({ id: `TC-${String(n).padStart(3, "0")}`, title: "", feature: "", priority: "P2", type: "Functional", preconditions: "", data: "", steps: [{ action: "", expected: "" }] });

export const SAMPLE: TestCase[] = [{
  id: "TC-001", title: "Verify a registered user can sign in with a valid email and password", feature: "Sign in", priority: "P1", type: "Functional",
  preconditions: "A registered account exists for ana.silva@example.com\nThe user is signed out",
  data: "Email: ana.silva@example.com\nPassword: Valid#Pass123",
  steps: [
    { action: "Open the sign-in page", expected: "The page shows Email and Password fields and a disabled Sign in button" },
    { action: "Enter the email and password from the test data", expected: "The Sign in button becomes enabled" },
    { action: "Click Sign in", expected: "The dashboard opens and the header shows \"Ana Silva\"" },
  ],
}, {
  id: "TC-002", title: "Verify sign-in is refused with a wrong password", feature: "Sign in", priority: "P1", type: "Negative",
  preconditions: "A registered account exists for ana.silva@example.com", data: "Password: Wrong#Pass1",
  steps: [
    { action: "Sign in with the registered email and the wrong password", expected: "The message \"Email or password is incorrect\" appears and the user stays on the sign-in page" },
    { action: "Check the password field", expected: "The password field is cleared; the email is kept" },
  ],
}];

const VAGUE = /\b(works?|working|properly|correctly|as expected|fine|ok(ay)?|should work|etc\.?|and so on|appropriate(ly)?|successfully)\b/i;
export type Check = { level: "bad" | "warn" | "ok"; text: string };

export function review(tc: TestCase, all: TestCase[]): Check[] {
  const c: Check[] = [];
  const steps = tc.steps.filter((s) => s.action.trim() || s.expected.trim());
  if (!tc.title.trim()) c.push({ level: "bad", text: "Add a title that says what is being checked." });
  else {
    if (tc.title.length > 120) c.push({ level: "warn", text: "The title is long. Keep it to one idea; details belong in the steps." });
    if (tc.title.trim().split(/\s+/).length < 4) c.push({ level: "warn", text: "The title is very short. Say what is checked and under which condition, e.g. \"Verify sign-in is refused with a wrong password\"." });
    if (all.some((o) => o !== tc && o.title.trim().toLowerCase() === tc.title.trim().toLowerCase())) c.push({ level: "warn", text: "Another test case has the same title." });
  }
  if (all.some((o) => o !== tc && o.id.trim() === tc.id.trim())) c.push({ level: "bad", text: `The ID ${tc.id} is used twice.` });
  if (!steps.length) c.push({ level: "bad", text: "Add at least one step." });
  steps.forEach((s, i) => {
    if (!s.action.trim()) c.push({ level: "bad", text: `Step ${i + 1} has an expected result but no action.` });
    if (s.action.split(/\b(?:and then|then)\b/i).length > 2) c.push({ level: "warn", text: `Step ${i + 1} contains several actions. One action per step makes failures easy to pinpoint.` });
    const vague = s.expected.match(VAGUE);
    if (vague) c.push({ level: "warn", text: `Step ${i + 1}: "${vague[0]}" is vague. Say what the tester will see: a message, a value, a page, a state.` });
  });
  if (steps.length && !steps[steps.length - 1].expected.trim()) c.push({ level: "bad", text: "The last step needs an expected result: that's what decides pass or fail." });
  else if (steps.length && steps.filter((s) => s.expected.trim()).length < Math.ceil(steps.length / 2)) c.push({ level: "warn", text: "Most steps have no expected result. Add one wherever something visible should happen." });
  if (steps.length > 15) c.push({ level: "warn", text: `${steps.length} steps is a lot. Consider splitting it into smaller test cases.` });
  const text = steps.map((s) => s.action).join(" ").toLowerCase();
  if (/\b(log(ged)? ?in|signed in|sign in)\b/.test(text) && !tc.preconditions.trim() && tc.type !== "Negative") c.push({ level: "warn", text: "The steps assume an account. List it (and its state) under preconditions." });
  if (/\b(valid|invalid|test data|the data)\b/.test(text) && !tc.data.trim()) c.push({ level: "warn", text: "The steps refer to data, but no test data is given. Write the exact values." });
  if (!c.some((x) => x.level !== "ok")) c.push({ level: "ok", text: "Clear, checkable and ready to run." });
  return c;
}

// ---------- exports ----------
const csvCell = (s: string) => (/[",\n\r]|^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
export const CSV_HEADER = ["ID", "Title", "Feature", "Priority", "Type", "Preconditions", "Test data", "Step", "Action", "Expected result"];
/** One row per step; the case's own fields are repeated on its first row only, as most importers expect. */
export function toCsv(cases: TestCase[]) {
  const rows = [CSV_HEADER];
  for (const tc of cases) {
    const steps = tc.steps.filter((s) => s.action.trim() || s.expected.trim());
    (steps.length ? steps : [{ action: "", expected: "" }]).forEach((s, i) => rows.push(i === 0
      ? [tc.id, tc.title, tc.feature, tc.priority, tc.type, tc.preconditions, tc.data, "1", s.action, s.expected]
      : ["", "", "", "", "", "", "", String(i + 1), s.action, s.expected]));
  }
  return rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

const mdCell = (s: string) => s.replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>");
const lines = (s: string) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
export function toMarkdown(cases: TestCase[]) {
  return cases.map((tc) => {
    const steps = tc.steps.filter((s) => s.action.trim() || s.expected.trim());
    return [
      `## ${tc.id}: ${tc.title || "(untitled)"}`, "",
      `**Feature:** ${tc.feature || "-"} · **Priority:** ${tc.priority} · **Type:** ${tc.type}`, "",
      ...(lines(tc.preconditions).length ? ["**Preconditions**", "", ...lines(tc.preconditions).map((l) => `- ${l}`), ""] : []),
      ...(lines(tc.data).length ? ["**Test data**", "", ...lines(tc.data).map((l) => `- ${l}`), ""] : []),
      "| # | Action | Expected result |", "|---|---|---|",
      ...steps.map((s, i) => `| ${i + 1} | ${mdCell(s.action)} | ${mdCell(s.expected)} |`), "",
    ].join("\n");
  }).join("\n");
}

/** Gherkin: preconditions become Given, each action When/And and each expected result Then/And. */
export function toGherkin(cases: TestCase[], featureName?: string) {
  const one = (s: string) => s.replace(/\s*\r?\n\s*/g, " ").trim();
  const name = featureName || cases.find((c) => c.feature.trim())?.feature || "Feature under test";
  const out = [`Feature: ${one(name)}`, ""];
  for (const tc of cases) {
    const steps = tc.steps.filter((s) => s.action.trim());
    out.push(`  @${tc.id.replace(/\s+/g, "-")} @${tc.priority.toLowerCase()} @${tc.type.toLowerCase()}`);
    out.push(`  Scenario: ${one(tc.title) || tc.id}`);
    lines(tc.preconditions).forEach((p, i) => out.push(`    ${i === 0 ? "Given" : "And"} ${p}`));
    let first = true;
    for (const s of steps) {
      out.push(`    ${first ? "When" : "And"} ${one(s.action)}`);
      if (s.expected.trim()) { out.push(`    Then ${one(s.expected)}`); first = true; } else first = false;
    }
    out.push("");
  }
  return out.join("\n");
}

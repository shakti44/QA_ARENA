/** The QA tools: free utilities. Everything runs in the browser and nothing typed is sent to a server, except the link
 * checker, which sends only the link addresses (it has to visit them). */
export type ToolLesson = { track: string; lesson: string; title: string };
export type ToolInfo = {
  slug: string;
  title: string;
  group: "Test design" | "Manual testing" | "API testing" | "UI automation" | "Test data";
  /** True when the tool needs our server (and so an account). */
  server?: boolean;
  summary: string;
  exports: string[];
  lessons: ToolLesson[];
};

export const TOOLS: ToolInfo[] = [
  {
    slug: "test-case-writer", title: "Test case writer", group: "Manual testing",
    summary: "Write test cases with steps, data and expected results, get a review of vague or missing parts, and export them for a spreadsheet or test-management import.",
    exports: ["CSV", "Markdown", "Gherkin"],
    lessons: [
      { track: "manual-testing", lesson: "writing-effective-test-cases", title: "Writing effective test cases" },
      { track: "manual-testing", lesson: "writing-test-scenarios", title: "Writing test scenarios" },
      { track: "bdd-cucumber", lesson: "gherkin-feature-scenario-given-when-then", title: "Gherkin: Given–When–Then" },
    ],
  },
  {
    slug: "bug-report", title: "Bug report builder", group: "Manual testing",
    summary: "Fill in a bug report step by step, see what a developer would still ask you, and copy it out ready for Jira, GitHub or email.",
    exports: ["Markdown", "Jira", "Plain text"],
    lessons: [
      { track: "manual-testing", lesson: "writing-a-bug-report-developers-act-on", title: "Writing a bug report developers act on" },
      { track: "manual-testing", lesson: "severity-vs-priority", title: "Severity vs priority" },
      { track: "manual-testing", lesson: "the-defect-life-cycle", title: "The defect life cycle" },
    ],
  },
  {
    slug: "exploratory-session", title: "Exploratory session notes", group: "Manual testing",
    summary: "Set a charter and a time-box, log bugs, questions and ideas as you test, and finish with a session report. Prompts help when you run out of ideas.",
    exports: ["Markdown report"],
    lessons: [
      { track: "manual-testing", lesson: "exploratory-and-ad-hoc-testing", title: "Exploratory and ad-hoc testing" },
    ],
  },
  {
    slug: "link-checker", title: "Link checker", group: "Manual testing", server: true,
    summary: "Find every link on a page, or in HTML you paste, and check which are broken, redirect or time out. Keep them checked in CI with the pytest export.",
    exports: ["CSV", "pytest"],
    lessons: [
      { track: "api-testing", lesson: "status-codes-that-matter", title: "Status codes that matter" },
      { track: "manual-testing", lesson: "smoke-sanity-regression-and-retesting", title: "Smoke, sanity and regression" },
    ],
  },
  {
    slug: "boundary-values", title: "Boundary value calculator", group: "Test design",
    summary: "Enter a field's valid range and get the boundary values, the equivalence partitions and the expected result for each.",
    exports: ["pytest", "JUnit 5"],
    lessons: [
      { track: "manual-testing", lesson: "boundary-value-analysis", title: "Boundary value analysis" },
      { track: "manual-testing", lesson: "equivalence-partitioning", title: "Equivalence partitioning" },
    ],
  },
  {
    slug: "pairwise", title: "Pairwise combination generator", group: "Test design",
    summary: "List your factors (browser, OS, payment…) and get the smallest set of runs that still tries every pair of options together.",
    exports: ["CSV", "pytest"],
    lessons: [
      { track: "manual-testing", lesson: "pairwise-testing", title: "Pairwise testing" },
      { track: "manual-testing", lesson: "decision-table-testing", title: "Decision table testing" },
    ],
  },
  {
    slug: "locator-tester", title: "Locator tester", group: "UI automation",
    summary: "Paste HTML or XML, try a CSS selector or XPath, see exactly what it matches and how fragile it is, and get a sturdier suggestion. XML mode handles namespaces (SOAP, RSS).",
    exports: ["Selenium Python", "Selenium Java", "Playwright Python", "Playwright TS", "lxml", "Java XPath"],
    lessons: [
      { track: "selenium-webdriver", lesson: "css-selectors", title: "CSS selectors" },
      { track: "selenium-webdriver", lesson: "xpath-from-basic-to-axes", title: "XPath from basic to axes" },
      { track: "selenium-webdriver", lesson: "choosing-stable-locators", title: "Choosing stable locators" },
    ],
  },
  {
    slug: "curl-converter", title: "cURL to test code", group: "API testing",
    summary: "Paste a cURL command (for example from your browser's network tab) and get the same request as a ready-to-run API test.",
    exports: ["Python requests", "Playwright Python", "Java HttpClient"],
    lessons: [
      { track: "api-testing", lesson: "http-methods-and-idempotency", title: "HTTP methods and idempotency" },
      { track: "api-testing", lesson: "headers-query-params-and-path-params", title: "Headers, query params and path params" },
      { track: "playwright", lesson: "api-testing-with-request-context", title: "API testing with request context" },
    ],
  },
  {
    slug: "json", title: "JSON toolkit", group: "API testing",
    summary: "Format and validate JSON with exact error positions, compare two responses field by field, and check a response against a JSON Schema.",
    exports: ["pytest + jsonschema"],
    lessons: [
      { track: "api-testing", lesson: "json-and-schema-basics", title: "JSON and schema basics" },
      { track: "api-testing", lesson: "validating-json-jsonpath-and-schema", title: "Validating JSON: JsonPath and schema" },
    ],
  },
  {
    slug: "jwt", title: "JWT decoder", group: "API testing",
    summary: "Decode a token's header and claims, see when it expires, spot risky settings, and get a list of auth tests worth running.",
    exports: [],
    lessons: [
      { track: "api-testing", lesson: "api-keys-basic-auth-and-bearer-tokens", title: "API keys, Basic auth and bearer tokens" },
      { track: "api-testing", lesson: "oauth-2-0-and-testing-authentication", title: "OAuth 2.0 and testing authentication" },
    ],
  },
  {
    slug: "regex", title: "Regex tester", group: "Test data",
    summary: "Try a regular expression on sample text and see every match and group live, then take it to Python or Java with the differences explained.",
    exports: ["pytest", "JUnit 5"],
    lessons: [{ track: "python-for-testers", lesson: "regular-expressions-for-testers", title: "Regular expressions for testers" }],
  },
  {
    slug: "test-data", title: "Test data generator", group: "Test data",
    summary: "Realistic fake people, addresses, dates and published test card numbers, plus tricky edge-case strings. Same seed, same data, every time.",
    exports: ["CSV", "JSON", "SQL"],
    lessons: [
      { track: "manual-testing", lesson: "test-data-management", title: "Test data management" },
      { track: "python-for-testers", lesson: "json-and-csv-test-data", title: "JSON and CSV test data" },
      { track: "sdet-engineering", lesson: "test-data-strategy-at-scale", title: "Test data strategy at scale" },
    ],
  },
];

export const findTool = (slug: string) => TOOLS.find((t) => t.slug === slug);

/** "date of birth" → "date_of_birth" / "dateOfBirth" / "DateOfBirth": names for generated code. */
export function snake(s: string) {
  const w = s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return !w ? "value" : /^[0-9]/.test(w) ? `v_${w}` : w;
}
export function pascal(s: string) {
  return snake(s).split("_").filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join("");
}

/** A double-quoted string literal that is valid in Python, Java, JavaScript and TypeScript. */
export function quote(s: string) {
  let out = '"';
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (ch === "\\") out += "\\\\";
    else if (ch === '"') out += '\\"';
    else if (ch === "\n") out += "\\n";
    else if (ch === "\r") out += "\\r";
    else if (ch === "\t") out += "\\t";
    else if (c < 0x20 || c === 0x7f) out += "\\u" + c.toString(16).padStart(4, "0");
    else out += ch; // other characters, emoji included, are valid as-is in all four languages
  }
  return out + '"';
}

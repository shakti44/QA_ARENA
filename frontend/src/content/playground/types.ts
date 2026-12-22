/** Element playground: one live practice page per kind of web element, with snippets in four flavours.
 * Every snippet is run against the real page by `e2e/check_playground.py` (see e2e/README.md). */
export type Snippets = {
  /** Playwright for Python, pytest-playwright style (`page` fixture, run with --base-url) */
  pw_py: string;
  /** Playwright Test (TypeScript), baseURL set in playwright.config.ts */
  pw_ts: string;
  /** Selenium for Python with pytest and the `driver` fixture from the setup page */
  sel_py: string;
  /** Selenium for Java, JUnit 5, extending the PlaygroundTest base class from the setup page */
  sel_java: string;
};

export type PlaygroundElement = {
  slug: string;
  title: string;
  group: string;
  summary: string;
  /** what to try, in order of difficulty */
  tasks: string[];
  /** short, practical notes about automating this element */
  tips: string[];
  snippets: Snippets;
};

export const SNIPPET_TABS: { key: keyof Snippets; label: string; lang: string }[] = [
  { key: "pw_py", label: "Playwright · Python", lang: "python" },
  { key: "pw_ts", label: "Playwright · TypeScript", lang: "typescript" },
  { key: "sel_py", label: "Selenium · Python", lang: "python" },
  { key: "sel_java", label: "Selenium · Java", lang: "java" },
];

export const GROUPS = ["Form controls", "Forms & tables", "Frames, windows & DOM", "Mouse & keyboard", "Waits & dynamic content", "Files & links"];

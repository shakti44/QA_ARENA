import type { Lesson } from "../types";

const ts = String.raw;
const NODE = "Node.js 18+";
const PW = "@playwright/test (Node 18+), after npm init playwright@latest";

/** Playwright from zero: what it is, setup, a first test, and the JavaScript/TypeScript it needs. */
export const playwrightStart: Lesson[] = [
  {
    slug: "what-is-playwright-and-how-to-install-it",
    title: "What is Playwright and how to install it",
    minutes: 9,
    objectives: [
      "Explain what Playwright is and how it differs from Selenium",
      "Create a Playwright project with npm init playwright",
      "Run the example tests and open the HTML report",
    ],
    blocks: [
      { type: "p", text: "**Playwright** is an open-source browser automation framework from Microsoft, released in 2020. One API drives **Chromium** (Chrome, Edge), **Firefox** and **WebKit** (Safari's engine), and it ships with its own test runner, **Playwright Test**, so assertions, parallel runs, retries, reports and traces come built in." },
      { type: "h", text: "Playwright vs Selenium" },
      { type: "table", head: ["", "Playwright", "Selenium WebDriver"], rows: [
        ["Waiting", "Auto-waits before actions and in assertions", "You add explicit waits"],
        ["Test runner", "Built in (Playwright Test)", "Bring your own: TestNG, JUnit, pytest"],
        ["Languages", "TypeScript/JavaScript, Python, Java, .NET", "Java, Python, C#, JavaScript, Ruby"],
        ["Browsers", "Bundled Chromium, Firefox, WebKit builds", "Real installed browsers via drivers"],
        ["Extras", "Network mocking, API testing, traces, codegen", "Grid for scale; extras via CDP/BiDi"],
        ["Maturity", "Newer, fast-growing", "Industry standard since 2011"],
      ] },
      { type: "p", text: "Neither is “better” for every team: Selenium dominates existing Java frameworks; Playwright is the common choice for new TypeScript projects. This course uses **TypeScript**, the most popular way to write Playwright tests. The next-but-one lesson covers the JavaScript and TypeScript you need." },
      { type: "h", text: "Install" },
      { type: "p", text: "You need **Node.js 18 or newer** (check with `node -v`). Then, in an empty folder:" },
      { type: "code", lang: "bash", needs: NODE, code: ts`npm init playwright@latest` },
      { type: "p", text: "The installer asks a few questions: choose **TypeScript**, keep `tests` as the folder, add a GitHub Actions workflow if you like, and let it install the browsers. It creates:" },
      { type: "code", lang: "text", code: ts`playwright.config.ts      # browsers, timeouts, reporters, base URL
package.json              # dependencies and scripts
tests/
  example.spec.ts         # a sample test
tests-examples/           # a longer demo you can delete` },
      { type: "h", text: "Run and report" },
      { type: "code", lang: "bash", needs: PW, code: ts`npx playwright test                 # all tests, all browsers, headless
npx playwright test --headed        # watch the browser
npx playwright test --project=chromium
npx playwright show-report          # open the HTML report
npx playwright test --ui            # interactive UI mode
npx playwright codegen https://example.com   # record actions into code` },
      { type: "callout", tone: "tip", title: "Install the VS Code extension", text: "“Playwright Test for VS Code” adds run/debug buttons next to each test, a locator picker and codegen inside the editor." },
    ],
    keyPoints: [
      "Playwright drives Chromium, Firefox and WebKit with one API and has its own test runner.",
      "It auto-waits, mocks the network, tests APIs and records traces out of the box.",
      "npm init playwright@latest creates a project; npx playwright test runs it; show-report opens results.",
    ],
    quiz: [
      { q: "Which engine does Playwright use to test Safari-like behaviour?", options: ["Gecko", "WebKit", "Blink", "Trident"], answer: 1, why: "WebKit is Safari's engine; Playwright ships a WebKit build." },
      { q: "Which command opens the last HTML report?", options: ["npx playwright report", "npx playwright show-report", "npm test --report", "npx playwright open"], answer: 1, why: "show-report serves the generated HTML report." },
    ],
  },
  {
    slug: "your-first-playwright-test",
    title: "Your first Playwright test",
    minutes: 9,
    objectives: [
      "Read every line of a Playwright test",
      "Navigate, find, act and assert",
      "Run one test file and one test by name",
    ],
    blocks: [
      { type: "p", text: "Every UI test follows the same four steps: **open** a page, **find** an element, **act** on it, **assert** the result. Here is a login test against a demo site:" },
      { type: "code", lang: "typescript", needs: PW, caption: "tests/login.spec.ts", code: ts`import { test, expect } from '@playwright/test';

test('user can log in with valid details', async ({ page }) => {
  await page.goto('https://demo.example.com/login');

  await page.getByLabel('Email').fill('qa@example.com');
  await page.getByLabel('Password').fill('Secret123!');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});` },
      { type: "h", text: "Line by line" },
      { type: "table", head: ["Code", "What it does"], rows: [
        ["`import { test, expect }`", "Brings in the test function and assertions from Playwright Test"],
        ["`test('name', async ({ page }) => { … })`", "Declares a test. `page` is a fresh browser tab supplied by the runner (a **fixture**)"],
        ["`await`", "Waits for each browser step to finish before the next line. Forgetting it is the #1 beginner bug"],
        ["`page.goto(url)`", "Opens the URL and waits for the page to load"],
        ["`getByLabel` / `getByRole`", "Locators that find elements the way a user would: by label text or role and name"],
        ["`fill` / `click`", "Actions. Each one auto-waits until the element is ready"],
        ["`expect(...).toHaveURL` / `toBeVisible`", "Web-first assertions: they retry until true or until the timeout"],
      ] },
      { type: "h", text: "Running just this test" },
      { type: "code", lang: "bash", needs: PW, code: ts`npx playwright test tests/login.spec.ts
npx playwright test -g "valid details"        # by test title
npx playwright test --project=chromium --headed` },
      { type: "callout", tone: "tip", title: "Let codegen write the first draft", text: "`npx playwright codegen <url>` opens a browser and writes code as you click. Use it to discover good locators, then clean the code up: codegen never writes meaningful assertions for you." },
      { type: "callout", tone: "warn", title: "One test, one browser context", text: "Each test gets its own isolated context (cookies, storage), so tests can't leak login state into each other. That's why tests can run in parallel safely." },
    ],
    keyPoints: [
      "A test is open → find → act → assert.",
      "page is a fixture: a fresh, isolated tab for each test.",
      "await every Playwright call; actions and expect() auto-wait.",
      "Run one file, or filter by title with -g.",
    ],
    quiz: [
      { q: "Which command runs only the tests whose title contains “valid details”?", options: ["npx playwright test valid details", "npx playwright test -g \"valid details\"", "npx playwright show-report valid", "npx playwright codegen valid"], answer: 1, why: "-g (grep) filters tests by title." },
      { q: "Where does the `page` object in a test come from?", options: ["You create it with new Page()", "It's a fixture the test runner supplies", "A global variable", "playwright.config.ts exports it"], answer: 1, why: "Tests ask for fixtures by name in the callback's argument." },
    ],
  },
  {
    slug: "javascript-and-typescript-essentials-for-playwright",
    title: "JavaScript and TypeScript essentials for Playwright",
    minutes: 13,
    objectives: [
      "Use variables, template literals, objects and arrays",
      "Write arrow functions and use filter, map and destructuring",
      "Understand promises and async/await",
      "Add TypeScript types and interfaces",
    ],
    blocks: [
      { type: "p", text: "Playwright tests are written in JavaScript or TypeScript. If you know Java or Python, the ideas are familiar; the syntax is what's new. This lesson covers just enough to read and write tests comfortably. Run the examples with `node file.mjs`." },
      { type: "h", text: "Variables, strings, objects and arrays" },
      { type: "code", lang: "javascript", needs: NODE, code: ts`const baseUrl = "https://shop.example.com";   // can't be reassigned
let retries = 0;                               // can change
retries += 1;
const user = { name: "Asha", role: "admin" };   // object: key → value
const browsers = ["chromium", "firefox", "webkit"];
console.log(` + "`${baseUrl}/login as ${user.name}`" + ts`);
console.log(retries, browsers.length, browsers[0]);` },
      { type: "code", lang: "text", caption: "Output", code: `https://shop.example.com/login as Asha
1 3 chromium` },
      { type: "p", text: "Use `const` by default and `let` only when the value changes; avoid the old `var`. Backtick strings are **template literals**: `${...}` inserts a value, like Python's f-strings." },
      { type: "h", text: "Arrow functions, filter, map and destructuring" },
      { type: "code", lang: "javascript", needs: NODE, code: ts`const double = (n) => n * 2;
const results = [
  { name: "login", status: "passed", ms: 820 },
  { name: "checkout", status: "failed", ms: 2400 },
  { name: "search", status: "passed", ms: 610 },
];
const failed = results.filter((r) => r.status === "failed").map((r) => r.name);
const { name, ms } = results[0];        // destructuring: pull out properties
console.log(double(21));
console.log(failed);
console.log(name, ms);
console.log(results.some((r) => r.ms > 2000));` },
      { type: "code", lang: "text", caption: "Output", code: `42
[ 'checkout' ]
login 820
true` },
      { type: "p", text: "You've already seen destructuring in every test: `async ({ page }) => …` pulls `page` out of the fixtures object." },
      { type: "h", text: "Promises and async/await" },
      { type: "p", text: "Browser actions take time, so Playwright methods return a **Promise**: a value that will arrive later. Inside an `async` function, `await` pauses until the promise settles. Forget `await` and you get the promise itself, not the result:" },
      { type: "code", lang: "javascript", needs: NODE, code: ts`const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function fetchStatus() {
  await wait(50);
  return 200;
}
async function main() {
  console.log("before");
  const status = await fetchStatus();
  console.log("status", status);
  const missingAwait = fetchStatus();
  console.log(missingAwait instanceof Promise);
}
main();` },
      { type: "code", lang: "text", caption: "Output", code: `before
status 200
true` },
      { type: "callout", tone: "warn", title: "Let the linter catch it", text: "Enable the `@typescript-eslint/no-floating-promises` rule: it flags every Playwright call you forgot to await." },
      { type: "h", text: "Modules" },
      { type: "code", lang: "typescript", needs: PW, code: ts`// pages/login-page.ts
export class LoginPage { /* … */ }

// tests/login.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';` },
      { type: "h", text: "TypeScript: JavaScript with types" },
      { type: "p", text: "TypeScript adds **type annotations** that the editor and compiler check, so typos and wrong arguments show up before the test runs, similar to Java." },
      { type: "code", lang: "typescript", needs: PW, code: ts`interface TestUser {
  email: string;
  password: string;
  role?: 'admin' | 'buyer';      // optional, and only these two values
}

const buyer: TestUser = { email: 'buyer@example.com', password: 'Secret123!' };

async function login(page: Page, user: TestUser): Promise<void> {
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Password').fill(user.password);
}` },
      { type: "table", head: ["Java / Python", "TypeScript"], rows: [
        ["`String name = \"x\";` / `name = \"x\"`", "`const name: string = 'x';` (often just `const name = 'x'`, inferred)"],
        ["`List<String>` / `list[str]`", "`string[]`"],
        ["`Map<String, Integer>` / `dict`", "`Record<string, number>` or an object"],
        ["`null` / `None`", "`null` and `undefined`"],
        ["interface / class", "`interface`, `type`, `class`"],
      ] },
    ],
    keyPoints: [
      "const by default, let when it changes; template literals use backticks and ${…}.",
      "Arrow functions plus filter/map/some replace most loops over test data.",
      "Playwright calls return promises: always await them inside async functions.",
      "TypeScript interfaces describe test data and catch mistakes before running.",
    ],
    quiz: [
      { q: "What does `const { page } = fixtures` do?", options: ["Copies the whole object", "Pulls the page property into a variable named page", "Creates a new page", "Freezes the object"], answer: 1, why: "That's object destructuring." },
      { q: "`const s = page.title();` without await gives you…", options: ["The title text", "A Promise", "undefined", "An error"], answer: 1, why: "Async methods return promises; await unwraps the value." },
      { q: "In TypeScript, `role?: 'admin' | 'buyer'` means…", options: ["role is required", "role is optional and can only be 'admin' or 'buyer'", "role can be any string", "role is a function"], answer: 1, why: "? makes it optional; the union restricts the values." },
    ],
  },
];

/** Playwright extras: visual comparisons, global setup, annotations and reporters. */
export const playwrightMore: Lesson[] = [
  {
    slug: "visual-comparisons-and-screenshots",
    title: "Visual comparisons and screenshots",
    minutes: 9,
    objectives: [
      "Take page and element screenshots",
      "Catch visual regressions with toHaveScreenshot",
      "Keep visual tests stable with masks, thresholds and fixed environments",
    ],
    blocks: [
      { type: "p", text: "Functional assertions check what a page **does**. Visual comparisons check what it **looks like**: a broken stylesheet, an overlapping button or a missing icon can pass every functional test." },
      { type: "h", text: "Screenshots for evidence" },
      { type: "code", lang: "typescript", needs: PW, code: ts`await page.screenshot({ path: 'evidence/checkout.png', fullPage: true });
await page.getByTestId('order-summary').screenshot({ path: 'evidence/summary.png' });` },
      { type: "p", text: "In `playwright.config.ts`, `use: { screenshot: 'only-on-failure' }` attaches a screenshot to every failed test's report automatically." },
      { type: "h", text: "Visual regression with toHaveScreenshot" },
      { type: "code", lang: "typescript", needs: PW, code: ts`test('pricing page looks right', async ({ page }) => {
  await page.goto('/pricing');
  await expect(page).toHaveScreenshot('pricing.png', {
    mask: [page.getByTestId('today-date')],   // hide content that changes every run
    maxDiffPixelRatio: 0.01,                    // tolerate tiny anti-aliasing differences
  });
});` },
      { type: "p", text: "The first run has no baseline, so it fails and saves one. Review that image, commit it, and later runs compare against it pixel by pixel. When a change is intended, update the baseline:" },
      { type: "code", lang: "bash", needs: PW, code: ts`npx playwright test --update-snapshots` },
      { type: "h", text: "Keeping visual tests stable" },
      { type: "list", items: [
        "**Same environment:** fonts and rendering differ between operating systems, so baselines are stored per browser and platform. Generate and compare them in the same Docker image as CI.",
        "**Mask dynamic content:** dates, avatars, ads, carousels.",
        "**Disable animations:** `animations: 'disabled'` is the default for toHaveScreenshot.",
        "**Screenshot components, not whole pages** where you can: smaller images, fewer false failures.",
      ] },
      { type: "callout", tone: "interview", title: "When would you use visual testing?", text: "For layout-heavy pages (pricing, emails, design systems) and cross-browser rendering. Not as a replacement for functional assertions: a pixel diff says something changed, not whether the behaviour is right." },
    ],
    keyPoints: [
      "page.screenshot and locator.screenshot capture evidence; screenshot: 'only-on-failure' automates it.",
      "toHaveScreenshot compares against a committed baseline; --update-snapshots refreshes it.",
      "Mask dynamic content, set a small threshold and generate baselines in the CI environment.",
    ],
    quiz: [
      { q: "The first run of a new toHaveScreenshot test…", options: ["Passes automatically", "Fails and writes the baseline image", "Is skipped", "Compares against Google's servers"], answer: 1, why: "With no baseline there's nothing to compare, so Playwright creates one." },
      { q: "A visual test fails every run because of the current date in the header. Best fix?", options: ["Delete the test", "Mask the date element", "Raise the threshold to 50%", "Retry it three times"], answer: 1, why: "Masking hides changing content without weakening the rest of the comparison." },
    ],
  },
  {
    slug: "global-setup-annotations-and-reporters",
    title: "Global setup, annotations and reporters",
    minutes: 10,
    objectives: [
      "Run one-time setup with a setup project or globalSetup",
      "Tag, skip, mark and serialise tests with annotations",
      "Choose reporters for local runs and CI",
    ],
    blocks: [
      { type: "h", text: "One-time setup" },
      { type: "p", text: "Some work should happen once per run, not once per test: seeding a database, logging in and saving the session. The recommended way is a **setup project** that other projects depend on, so it appears in the report and can use fixtures:" },
      { type: "code", lang: "typescript", needs: PW, caption: "playwright.config.ts", code: ts`export default defineConfig({
  projects: [
    { name: 'setup', testMatch: /global\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
  ],
});` },
      { type: "p", text: "The older `globalSetup: './global-setup.ts'` option still works: a plain function that runs before everything, without fixtures or a report entry." },
      { type: "h", text: "Annotations and tags" },
      { type: "code", lang: "typescript", needs: PW, code: ts`test('checkout with saved card', { tag: '@smoke' }, async ({ page }) => { /* … */ });

test('refund flow', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'refund widget not supported on Safari yet');
  /* … */
});

test.fixme('loyalty points', async () => { /* known bug, don't run */ });
test.fail('legacy coupon', async () => { /* expected to fail until fixed */ });
test.slow();      // inside a test: triples its timeout

test.describe.configure({ mode: 'serial' });   // run this file's tests in order, stop after a failure` },
      { type: "code", lang: "bash", needs: PW, code: ts`npx playwright test --grep @smoke
npx playwright test --grep-invert @slow` },
      { type: "h", text: "Reporters" },
      { type: "table", head: ["Reporter", "Use it for"], rows: [
        ["`list` / `line` / `dot`", "Terminal output while developing"],
        ["`html`", "The interactive report with traces, screenshots and videos"],
        ["`junit`", "CI systems (Jenkins, Azure DevOps) that read JUnit XML"],
        ["`json`", "Custom dashboards and scripts"],
        ["`blob`", "Merging reports from sharded CI jobs with merge-reports"],
      ] },
      { type: "code", lang: "typescript", needs: PW, code: ts`reporter: process.env.CI
  ? [['dot'], ['junit', { outputFile: 'results/junit.xml' }], ['html', { open: 'never' }]]
  : [['list'], ['html']],` },
      { type: "callout", tone: "tip", title: "Soft assertions", text: "`expect.soft(locator).toHaveText('…')` records a failure but lets the test continue, so one run reports every wrong field on a page. Covered with examples in *Web-first assertions*." },
    ],
    keyPoints: [
      "Use a setup project with dependencies for one-time setup; globalSetup is the older option.",
      "Tag tests and filter with --grep; skip, fixme, fail and slow annotate them.",
      "describe.configure({ mode: 'serial' }) runs dependent tests in order.",
      "Combine reporters: concise output plus html and junit in CI.",
    ],
    quiz: [
      { q: "Which runs a file's tests in order and stops after the first failure?", options: ["test.slow()", "test.describe.configure({ mode: 'serial' })", "--workers=1 only", "test.fixme"], answer: 1, why: "Serial mode is for tests that depend on each other." },
      { q: "Which reporter do most CI servers read for test results?", options: ["dot", "html", "junit", "list"], answer: 2, why: "JUnit XML is the common format CI tools parse." },
    ],
  },
];

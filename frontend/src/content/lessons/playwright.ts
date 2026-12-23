import type { Lesson } from "../types";
import { applySplits } from "../split";
import { playwrightSplits } from "../splits/automation";

const ts = String.raw;
const PW = "@playwright/test (Node 18+), after npm init playwright@latest";

const playwrightLessonsRaw: Lesson[] = [
  /* ───────────── Core concepts ───────────── */
  {
    slug: "browsers-contexts-and-pages",
    title: "Browsers, contexts and pages",
    minutes: 13,
    objectives: ["Set up a Playwright Test project", "Explain browser, context and page", "Understand why contexts make tests isolated and fast"],
    blocks: [
      { type: "p", text: "**Playwright** (by Microsoft) automates Chromium, Firefox and WebKit through one API. It talks to browsers over a persistent connection (CDP and similar protocols) rather than WebDriver's HTTP round-trips, and its test runner, **Playwright Test**, includes parallelism, fixtures, reporting and tracing out of the box." },
      { type: "code", lang: "bash", needs: "Node.js 18+", code: "npm init playwright@latest        # creates playwright.config.ts, tests/, example test\nnpx playwright test               # run all tests (headless, all configured browsers)\nnpx playwright test --headed      # watch the browser\nnpx playwright show-report        # open the HTML report" },
      { type: "h", text: "Three levels" },
      { type: "table", head: ["Object", "Is", "Analogy"], rows: [
        ["`Browser`", "A launched browser process (Chromium, Firefox, WebKit)", "The browser application"],
        ["`BrowserContext`", "An isolated session: its own cookies, storage, cache, permissions", "A brand-new incognito profile"],
        ["`Page`", "One tab inside a context", "A tab"],
      ] },
      { type: "p", text: "Contexts take milliseconds to create, so Playwright Test gives **every test a fresh context**: there's no leftover login or cart from the previous test, without the cost of launching a new browser each time." },
      { type: "code", lang: "typescript", file: "tests/first.spec.ts", needs: PW, code: ts`import { test, expect } from '@playwright/test';

test('home page has the right title', async ({ page }) => {   // "page" fixture: a new tab in a fresh context
  await page.goto('https://playwright.dev/');
  await expect(page).toHaveTitle(/Playwright/);
  await page.getByRole('link', { name: 'Get started' }).click();
  await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
});` },
      { type: "h", text: "Two users in one test" },
      { type: "code", lang: "typescript", needs: PW, code: ts`test('agent sees the customer message', async ({ browser }) => {
  const customerCtx = await browser.newContext();
  const agentCtx = await browser.newContext();          // separate cookies = separate users
  const customer = await customerCtx.newPage();
  const agent = await agentCtx.newPage();

  await customer.goto('https://support.example.com/chat');
  await customer.getByPlaceholder('Type a message').fill('My order is late');
  await customer.keyboard.press('Enter');

  await agent.goto('https://support.example.com/agent');
  await expect(agent.getByText('My order is late')).toBeVisible();

  await customerCtx.close();
  await agentCtx.close();
});` },
      { type: "callout", tone: "tip", title: "async / await everywhere", text: "Every browser action returns a Promise. Forgetting `await` is the number one beginner bug: the test moves on before the click happens. The ESLint rule `@typescript-eslint/no-floating-promises` catches it." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Browser vs context vs page?” Process → isolated session → tab. And: “Why is Playwright fast and isolated?” A fresh context per test instead of a fresh browser, plus auto-waiting (next lesson)." },
    ],
    keyPoints: ["Browser = process, context = isolated session, page = tab.", "Each test gets a fresh context: isolation without the cost of relaunching.", "Multiple contexts in one test simulate multiple users.", "Always await Playwright calls."],
    quiz: [
      { q: "Which object holds cookies and local storage?", options: ["Browser", "BrowserContext", "Page", "Locator"], answer: 1, why: "Each context is an isolated profile." },
      { q: "Simulate two logged-in users at once:", options: ["Two pages in one context", "Two contexts", "Two test files", "Not possible"], answer: 1, why: "Pages in one context share cookies." },
    ],
  },
  {
    slug: "locators-and-auto-waiting",
    title: "Locators and auto-waiting",
    minutes: 15,
    objectives: ["Use user-facing locators: getByRole, getByLabel, getByText, getByTestId", "Chain and filter locators", "Explain actionability checks and auto-waiting"],
    blocks: [
      { type: "p", text: "A Playwright **locator** is a lazy description of how to find an element. It's resolved fresh every time you act on it, so there are no stale elements, and every action **auto-waits** until the element is ready." },
      { type: "h", text: "Recommended locators, in order" },
      { type: "table", head: ["Locator", "Example"], rows: [
        ["`getByRole(role, { name })`", "`page.getByRole('button', { name: 'Sign in' })`"],
        ["`getByLabel(text)`", "`page.getByLabel('Email')`"],
        ["`getByPlaceholder(text)`", "`page.getByPlaceholder('Search products')`"],
        ["`getByText(text)`", "`page.getByText('Order placed')`"],
        ["`getByAltText` / `getByTitle`", "`page.getByAltText('Company logo')`"],
        ["`getByTestId(id)`", "`page.getByTestId('cart-count')` (data-testid by default)"],
        ["`locator(css or xpath)`", "`page.locator('#legacy-widget .price')`, as a last resort"],
      ] },
      { type: "p", text: "Role and label locators mirror how users and assistive technology see the page. Tests become more readable and also nudge the product towards accessibility." },
      { type: "h", text: "Chaining and filtering" },
      { type: "code", lang: "typescript", needs: PW, code: ts`// The "Add to cart" button inside the card for "Wireless Mouse"
const card = page.getByTestId('product-card').filter({ hasText: 'Wireless Mouse' });
await card.getByRole('button', { name: 'Add to cart' }).click();

// Table row containing ORD-102, then its status cell
const row = page.getByRole('row', { name: /ORD-102/ });
await expect(row.getByRole('cell').nth(2)).toHaveText('Shipped');

// Lists
const results = page.getByTestId('result');
await expect(results).toHaveCount(20);
const titles = await results.allTextContents();
await results.first().click();` },
      { type: "h", text: "Auto-waiting (actionability)" },
      { type: "p", text: "Before `click()`, Playwright waits until the element is **attached, visible, stable** (not animating), **enabled**, and **receives events** (not covered by another element). Only then does it click, or it fails with a clear message after the timeout." },
      { type: "code", lang: "typescript", needs: PW, code: ts`await page.getByRole('button', { name: 'Pay now' }).click();   // waits automatically: no sleeps
await page.getByLabel('Card number').fill('4242424242424242');   // fill clears and types
await page.getByLabel('Country').selectOption('IN');
await page.getByLabel('I accept the terms').check();
await page.getByRole('button', { name: 'Account' }).hover();
await page.keyboard.press('Escape');` },
      { type: "callout", tone: "warn", title: "Strictness", text: "If a locator matches **more than one** element when you act on it, Playwright throws a strict-mode error instead of guessing. Make it more specific (filter, a role name, a parent) rather than reaching for `.first()` everywhere." },
      { type: "callout", tone: "tip", title: "Generate locators", text: "`npx playwright codegen https://your-app` records your clicks as code with recommended locators. Use it to discover good locators, then clean the code up." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How does Playwright avoid flaky waits?” Locators are lazy and re-resolved; actions run actionability checks (visible, stable, enabled, receiving events); assertions retry. And: “Playwright vs Selenium waits?” Selenium needs explicit waits written by you; Playwright waits by default." },
    ],
    keyPoints: ["Prefer getByRole / getByLabel / getByText / getByTestId.", "Locators are lazy, so there are no stale elements.", "Actions auto-wait for visible, stable, enabled and unobscured.", "Strict mode errors when a locator matches several elements."],
    quiz: [
      { q: "Which is the most recommended locator?", options: ["page.locator('div > div:nth-child(3)')", "page.getByRole('button', { name: 'Save' })", "XPath by index", "page.$('button')"], answer: 1, why: "User-facing and resilient." },
      { q: "A locator matches 3 buttons and you call click(). Result?", options: ["Clicks the first", "Strict-mode error", "Clicks all three", "Clicks the last"], answer: 1, why: "Playwright refuses to guess." },
    ],
  },
  {
    slug: "web-first-assertions",
    title: "Web-first assertions",
    minutes: 11,
    objectives: ["Use auto-retrying expect assertions", "Avoid non-retrying assertions on page state", "Use soft assertions and custom messages"],
    blocks: [
      { type: "p", text: "Playwright's `expect(locator)` assertions are **web-first**: they keep retrying until the condition is true or the timeout (5 s by default) runs out. That's what makes them reliable on dynamic pages." },
      { type: "code", lang: "typescript", needs: PW, code: ts`await expect(page.getByTestId('toast')).toHaveText('Saved');
await expect(page.getByRole('button', { name: 'Submit' })).toBeEnabled();
await expect(page.getByTestId('spinner')).toBeHidden();
await expect(page.getByTestId('result')).toHaveCount(3);
await expect(page.getByLabel('Email')).toHaveValue('asha@example.com');
await expect(page.getByTestId('tab-orders')).toHaveAttribute('aria-selected', 'true');
await expect(page.getByTestId('tab-orders')).toHaveClass(/active/);
await expect(page).toHaveURL(/\/orders\/\d+$/);
await expect(page).toHaveTitle('My orders');
await expect(page.getByText('Out of stock')).not.toBeVisible();` },
      { type: "callout", tone: "warn", title: "The non-retrying trap", text: "`expect(await locator.textContent()).toBe('Saved')` reads the text **once**, immediately, and then compares. If the toast appears 200 ms later, the test fails. Always pass the **locator** to `expect` for page state." },
      { type: "code", lang: "typescript", caption: "Wrong vs right", needs: PW, code: ts`// ✗ flaky: no retry
expect(await page.getByTestId('cart-count').innerText()).toBe('2');

// ✓ retries until it's "2" or times out
await expect(page.getByTestId('cart-count')).toHaveText('2');` },
      { type: "h", text: "Soft assertions, messages and polling" },
      { type: "code", lang: "typescript", needs: PW, code: ts`await expect.soft(page.getByTestId('name')).toHaveText('Asha');     // keep going on failure
await expect.soft(page.getByTestId('city')).toHaveText('Pune');

await expect(page.getByTestId('total'), 'cart total after coupon').toHaveText('₹540');

await expect.poll(async () => {                                     // retry any async value
  const res = await page.request.get('/api/orders/58213');
  return (await res.json()).status;
}, { timeout: 15_000 }).toBe('SHIPPED');` },
      { type: "callout", tone: "tip", title: "Visual comparisons", text: "`await expect(page).toHaveScreenshot()` compares against a stored baseline image, which is useful for catching CSS regressions. Run it in a consistent environment (same OS and fonts, usually Docker in CI)." },
    ],
    keyPoints: ["expect(locator).toHaveText / toBeVisible / toHaveCount… retry automatically.", "Never assert on a one-off read of page state.", "expect.soft continues after failure; expect.poll retries any async value.", "Add a message as the second argument for readable failures."],
    quiz: [
      { q: "Which assertion retries?", options: ["expect(await loc.textContent()).toBe('x')", "await expect(loc).toHaveText('x')", "assert(loc)", "console.assert"], answer: 1, why: "Web-first assertions take the locator." },
      { q: "Default expect timeout?", options: ["1 s", "5 s", "30 s", "None"], answer: 1, why: "Configurable via expect.timeout." },
    ],
  },

  /* ───────────── Test runner ───────────── */
  {
    slug: "fixtures-and-test-hooks",
    title: "Fixtures and test hooks",
    minutes: 13,
    objectives: ["Use built-in fixtures and hooks", "Write custom fixtures with setup and teardown", "Group tests with describe and annotations"],
    blocks: [
      { type: "p", text: "**Fixtures** are how Playwright Test supplies a test with what it needs: `page`, `context`, `browser`, `request`, or anything you define. A test simply asks for them by name, and Playwright sets them up before and tears them down after." },
      { type: "h", text: "Hooks and grouping" },
      { type: "code", lang: "typescript", needs: PW, code: ts`import { test, expect } from '@playwright/test';

test.describe('cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/shop');                       // baseURL comes from the config
  });

  test('add one item @smoke', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Wireless Mouse' }).click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });

  test('empty cart shows a message', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });

  test.skip('legacy coupons', async () => {});        // also: test.only, test.fixme, test.fail, test.slow()
});` },
      { type: "h", text: "Custom fixtures" },
      { type: "code", lang: "typescript", file: "tests/fixtures.ts", needs: PW, code: ts`import { test as base, expect } from '@playwright/test';
import { CartPage } from './pages/cart-page';

type Fixtures = {
  cartPage: CartPage;
  seededUser: { email: string; password: string };
};

export const test = base.extend<Fixtures>({
  seededUser: async ({ request }, use) => {
    const email = 'qa+' + Date.now() + '@example.com';
    const res = await request.post('/api/test-users', { data: { email, password: 'Valid#123' } });
    expect(res.ok()).toBeTruthy();
    await use({ email, password: 'Valid#123' });                    // the test runs here
    await request.delete('/api/test-users/' + encodeURIComponent(email));   // teardown
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
});

export { expect };` },
      { type: "code", lang: "typescript", file: "tests/checkout.spec.ts", needs: PW, code: ts`import { test, expect } from './fixtures';

test('new user can check out', async ({ page, seededUser, cartPage }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(seededUser.email);
  await page.getByLabel('Password').fill(seededUser.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await cartPage.addProduct('Wireless Mouse');
  await expect(cartPage.total).toHaveText('₹19.99');
});` },
      { type: "list", items: [
        "Code before `await use(value)` is **setup**; code after is **teardown**. It runs even if the test fails.",
        "Fixtures are **lazy**: only those a test asks for are created.",
        "Scopes: `test` (default) or `worker` (shared by all tests in one worker process, e.g. an expensive server).",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Fixtures vs beforeEach?” Fixtures are reusable, composable, typed, lazy and handle their own teardown; hooks are fine for simple per-file setup. Expect to be asked to write a fixture that creates test data via API and cleans it up." },
    ],
    keyPoints: ["Tests request fixtures by name: page, context, request, custom ones.", "test.extend defines fixtures; code around await use() is setup/teardown.", "Fixtures are lazy; scope is test or worker.", "describe, beforeEach, skip/only/fixme organise tests."],
    quiz: [
      { q: "In a fixture, code after `await use(x)` runs…", options: ["Never", "After the test, as teardown", "Before the test", "Only on failure"], answer: 1, why: "use() hands control to the test." },
    ],
  },
  {
    slug: "page-objects-in-playwright",
    title: "Page objects in Playwright",
    minutes: 11,
    objectives: ["Write page objects with Locator fields", "Expose locators for web-first assertions", "Inject page objects through fixtures"],
    blocks: [
      { type: "code", lang: "typescript", file: "tests/pages/login-page.ts", needs: PW, code: ts`import { type Page, type Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
    this.error = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async loginAs(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  async expectLoggedIn() {                          // optional: reusable domain-level check
    await expect(this.page).toHaveURL(/\/dashboard/);
  }
}` },
      { type: "code", lang: "typescript", file: "tests/login.spec.ts", needs: PW, code: ts`import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login-page';

test('wrong password shows an error', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.loginAs('asha@example.com', 'nope');
  await expect(login.error).toHaveText('Invalid email or password');
});` },
      { type: "list", items: [
        "Locators can be created in the constructor because they're lazy: nothing is searched until they're used.",
        "Exposing locators (`login.error`) lets tests use **web-first assertions** on them.",
        "Combine with fixtures (previous lesson) so tests receive ready-made page objects.",
        "Same principles as Selenium POM: intention-revealing methods, one place per locator.",
      ] },
      { type: "callout", tone: "tip", title: "Assertions in page objects?", text: "Playwright's docs allow helper checks like `expectLoggedIn()` in page objects. The rule of thumb: generic, reusable verifications can live there; test-specific expectations stay in tests." },
    ],
    keyPoints: ["Page classes hold Locator fields built in the constructor.", "Expose locators so tests can use web-first assertions.", "Methods express user intent; inject pages via fixtures."],
    quiz: [
      { q: "Why can locators be created in the constructor before the page loads?", options: ["They're cached", "They're lazy: resolved only when used", "Playwright preloads pages", "They can't"], answer: 1, why: "A Locator is a description, not an element handle." },
    ],
  },
  {
    slug: "configuration-projects-and-parallelism",
    title: "Configuration, projects and parallelism",
    minutes: 13,
    objectives: ["Read and edit playwright.config.ts", "Use projects for browsers, devices and environments", "Control workers, retries, sharding and reporters"],
    blocks: [
      { type: "code", lang: "typescript", file: "playwright.config.ts", needs: PW, code: ts`import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,                          // per test
  expect: { timeout: 5_000 },
  fullyParallel: true,                      // tests within a file run in parallel too
  forbidOnly: !!process.env.CI,             // a stray test.only fails the CI run
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 4 : undefined,  // default: half the CPU cores
  reporter: [['html', { open: 'never' }], ['junit', { outputFile: 'results/junit.xml' }]],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://staging.example.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
  ],
});` },
      { type: "h", text: "Running a subset" },
      { type: "code", lang: "bash", needs: PW, code: "npx playwright test --project=chromium        # one project\nnpx playwright test tests/cart.spec.ts:12     # one test by line number\nnpx playwright test --grep @smoke             # tests tagged @smoke in the title\nnpx playwright test --grep-invert @slow\nnpx playwright test --workers=2 --retries=0\nnpx playwright test --shard=1/4               # this machine runs a quarter of the suite" },
      { type: "list", items: [
        "**Workers** are separate processes; each test gets a fresh context, so parallel runs stay isolated.",
        "**Projects** run the same tests with different settings: browsers, mobile devices, or environments (`use: { baseURL }`).",
        "**Sharding** splits the suite across CI machines; merge the reports afterwards with `npx playwright merge-reports`.",
        "Tests in one file run in order unless `fullyParallel` or `test.describe.configure({ mode: 'parallel' })` is set.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you run cross-browser and mobile tests in Playwright?” Projects with `devices[...]`. “How do you parallelise across machines?” `--shard`. “Where do you set baseURL, traces and screenshots?” In `use` in the config." },
    ],
    keyPoints: ["playwright.config.ts: timeouts, retries, workers, reporters, use{}, projects.", "Projects = same tests, different browsers/devices/environments.", "--grep for tags, --project, --shard for multi-machine runs.", "forbidOnly and retries tuned for CI."],
    quiz: [
      { q: "Run the suite on Chrome, Firefox and Safari engines:", options: ["Three config files", "Three projects", "Three test files", "Not supported"], answer: 1, why: "Projects define per-browser settings." },
    ],
  },
  {
    slug: "authentication-state-reuse",
    title: "Authentication state reuse",
    minutes: 11,
    objectives: ["Log in once and reuse the session with storageState", "Use a setup project as a dependency", "Handle multiple roles"],
    blocks: [
      { type: "p", text: "Logging in through the UI before every test wastes time and makes the login page a single point of failure for the whole suite. Playwright can save a logged-in context's cookies and local storage to a file (**storage state**) and start other tests already signed in." },
      { type: "code", lang: "typescript", file: "tests/auth.setup.ts", needs: PW, code: ts`import { test as setup, expect } from '@playwright/test';

const adminFile = 'playwright/.auth/admin.json';

setup('authenticate as admin', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.ADMIN_EMAIL!);
  await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.context().storageState({ path: adminFile });     // save cookies + localStorage
});` },
      { type: "code", lang: "typescript", caption: "playwright.config.ts (projects section)", needs: PW, code: ts`projects: [
  { name: 'setup', testMatch: /.*\.setup\.ts/ },
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/admin.json' },
    dependencies: ['setup'],                 // runs auth.setup.ts first
  },
],` },
      { type: "list", items: [
        "Add `playwright/.auth/` to `.gitignore`, because the file contains live session tokens.",
        "Credentials come from environment variables or CI secrets, never from the code.",
        "Different roles: one setup test and file per role; per file, `test.use({ storageState: 'playwright/.auth/viewer.json' })`.",
        "Tests that check the login page itself: `test.use({ storageState: { cookies: [], origins: [] } })` to start logged out.",
        "Even faster: log in through the **API** in the setup and save that state.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you avoid logging in for every test?” A setup project saves `storageState`; other projects depend on it and load the file. Mention security (gitignore, secrets), multiple roles, and keeping a few real UI-login tests." },
    ],
    keyPoints: ["storageState saves and restores cookies + localStorage.", "A setup project with dependencies logs in once per run.", "One state file per role; keep them out of Git.", "Still test the login UI itself in a few dedicated tests."],
    quiz: [
      { q: "What does storageState capture?", options: ["Screenshots", "Cookies and localStorage", "Network traffic", "The DOM"], answer: 1, why: "Enough to restore a logged-in session." },
    ],
  },

  /* ───────────── Advanced ───────────── */
  {
    slug: "network-interception-and-mocking",
    title: "Network interception and mocking",
    minutes: 13,
    objectives: ["Mock API responses with page.route", "Modify, abort and delay requests", "Wait for and assert on network calls"],
    blocks: [
      { type: "p", text: "Playwright can intercept every request the page makes. That lets you test UI states that are hard to produce for real: empty lists, server errors, slow responses. It also lets you verify that the UI sent the right request." },
      { type: "code", lang: "typescript", needs: PW, code: ts`test('shows empty state when there are no orders', async ({ page }) => {
  await page.route('**/api/orders*', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) }));
  await page.goto('/orders');
  await expect(page.getByText('You have no orders yet')).toBeVisible();
});

test('shows a friendly error on 500', async ({ page }) => {
  await page.route('**/api/orders*', route => route.fulfill({ status: 500, body: 'boom' }));
  await page.goto('/orders');
  await expect(page.getByRole('alert')).toHaveText(/something went wrong/i);
});

test('modify a real response', async ({ page }) => {
  await page.route('**/api/products/1', async route => {
    const response = await route.fetch();                 // real call
    const json = await response.json();
    json.stock = 0;                                        // force "out of stock"
    await route.fulfill({ response, json });
  });
  await page.goto('/products/1');
  await expect(page.getByRole('button', { name: 'Add to cart' })).toBeDisabled();
});

test('block images and analytics for speed', async ({ page }) => {
  await page.route(/\.(png|jpg|webp)$/, route => route.abort());
  await page.route('**/analytics/**', route => route.abort());
  await page.goto('/');
});` },
      { type: "h", text: "Asserting on requests" },
      { type: "code", lang: "typescript", needs: PW, code: ts`const requestPromise = page.waitForRequest(req =>
  req.url().endsWith('/api/coupons/apply') && req.method() === 'POST');
await page.getByLabel('Coupon').fill('SAVE10');
await page.getByRole('button', { name: 'Apply' }).click();
const request = await requestPromise;
expect(request.postDataJSON()).toEqual({ code: 'SAVE10' });

const response = await page.waitForResponse('**/api/cart');
expect(response.status()).toBe(200);` },
      { type: "callout", tone: "tip", title: "Start waiting before you act", text: "Create the `waitForRequest` / `waitForResponse` promise **before** the click that triggers it, then await it afterwards. Otherwise a fast response can arrive before you started listening." },
      { type: "callout", tone: "warn", title: "Mocks can drift from reality", text: "A mocked test passes even if the real API changed shape. Keep some end-to-end tests against real services, and consider contract tests to keep mocks honest." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you test the UI when the backend returns 500?” `page.route` + `route.fulfill({ status: 500 })`. Also know `route.abort()`, `route.continue({ headers })`, `route.fetch()` to patch real responses, and HAR replay (`page.routeFromHAR`)." },
    ],
    keyPoints: ["page.route(url, handler): fulfill, abort, continue or fetch-and-modify.", "Mock rare states: empty, error, slow, out of stock.", "waitForRequest/Response: create the promise before the action.", "Balance mocks with real end-to-end and contract tests."],
    quiz: [
      { q: "Return a fake JSON body for /api/orders:", options: ["route.abort()", "route.fulfill({ json })", "page.goto()", "route.continue()"], answer: 1, why: "fulfill responds without hitting the server." },
    ],
  },
  {
    slug: "api-testing-with-request-context",
    title: "API testing with request context",
    minutes: 12,
    objectives: ["Send API requests with the request fixture", "Combine API setup with UI tests", "Configure baseURL and headers for API projects"],
    blocks: [
      { type: "p", text: "Playwright Test includes an HTTP client (`APIRequestContext`). You can write pure API tests in the same runner and reports, or mix API calls into UI tests for fast setup and verification." },
      { type: "code", lang: "typescript", file: "tests/api/orders.spec.ts", needs: PW, code: ts`import { test, expect } from '@playwright/test';

test.use({
  baseURL: 'https://api.staging.example.com',
  extraHTTPHeaders: { Authorization: 'Bearer ' + process.env.API_TOKEN },
});

test('create, read and delete an order', async ({ request }) => {
  const created = await request.post('/orders', {
    data: { customerId: 3, items: [{ sku: 'MOUSE-01', qty: 2 }] },
  });
  expect(created.status()).toBe(201);
  const order = await created.json();
  expect(order).toMatchObject({ customerId: 3, status: 'PENDING' });

  const fetched = await request.get('/orders/' + order.id);
  expect(fetched.ok()).toBeTruthy();
  expect((await fetched.json()).items).toHaveLength(1);

  const deleted = await request.delete('/orders/' + order.id);
  expect(deleted.status()).toBe(204);

  const gone = await request.get('/orders/' + order.id);
  expect(gone.status()).toBe(404);
});

test('rejects an order without items', async ({ request }) => {
  const res = await request.post('/orders', { data: { customerId: 3, items: [] } });
  expect(res.status()).toBe(400);
  expect(await res.json()).toMatchObject({ error: expect.stringContaining('items') });
});` },
      { type: "h", text: "Mixing API and UI" },
      { type: "code", lang: "typescript", needs: PW, code: ts`test('order created via API appears in the UI', async ({ page, request }) => {
  const res = await request.post('/api/orders', { data: { sku: 'DESK-01', qty: 1 } });   // fast setup
  const { id } = await res.json();

  await page.goto('/orders');
  await expect(page.getByRole('row', { name: new RegExp(id) })).toContainText('PENDING');
});` },
      { type: "list", items: [
        "`page.request` shares the page's cookies, so API calls are authenticated as the logged-in user.",
        "The standalone `request` fixture has its own context, configured with `baseURL` and `extraHTTPHeaders`.",
        "Put API tests in their own project with an API `baseURL` and no browser launch.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Can Playwright do API testing?” Yes: the `request` fixture or `request.newContext()`, with status, body and header assertions, plus API-based setup for UI tests. Mention that a dedicated tool (Rest Assured, Postman) may still suit large API-only suites." },
    ],
    keyPoints: ["request fixture: get/post/put/patch/delete with data and headers.", "Assert status(), ok(), json(), headers().", "Use API calls for fast setup inside UI tests.", "page.request shares the browser session's cookies."],
    quiz: [
      { q: "Which fixture sends HTTP calls without a browser page?", options: ["page", "request", "browser", "context"], answer: 1, why: "request is an APIRequestContext." },
    ],
  },
  {
    slug: "tracing-debugging-and-the-ui-mode",
    title: "Tracing, debugging and the UI mode",
    minutes: 11,
    objectives: ["Record and open traces", "Debug with the inspector, UI mode and VS Code", "Diagnose CI-only failures"],
    blocks: [
      { type: "p", text: "A **trace** is a complete recording of a test run: every action, DOM snapshots before and after, network requests, console logs and the source line. For CI failures it's the next best thing to watching the test run." },
      { type: "code", lang: "bash", needs: PW, code: "npx playwright test --trace on                   # record traces for every test\nnpx playwright show-trace test-results/.../trace.zip\nnpx playwright test --ui                         # UI mode: watch, time-travel, re-run\nnpx playwright test --debug                      # Inspector: step through line by line\nnpx playwright test --headed --slowmo=500        # see it, slowed down (slowMo via launchOptions)" },
      { type: "table", head: ["Tool", "Best for"], rows: [
        ["Trace viewer", "Post-mortem of CI failures: what the page looked like at each step"],
        ["UI mode (`--ui`)", "Developing tests: watch mode, pick locators, time-travel"],
        ["Inspector (`--debug`, `await page.pause()`)", "Pausing at a line and trying locators live"],
        ["VS Code extension", "Run/debug from the editor, breakpoints, locator picking"],
        ["HTML report", "Overview of failures with attached screenshots, videos and traces"],
      ] },
      { type: "callout", tone: "tip", title: "Trace settings", text: "`trace: 'on-first-retry'` (in the config) records traces only when a failed test is retried. You get evidence for failures without slowing every passing test. `retain-on-failure` keeps a trace for every failure." },
      { type: "h", text: "A CI-only failure: checklist" },
      { type: "list", ordered: true, items: [
        "Open the trace from the CI artefacts: compare the DOM snapshot at the failing step with your expectation.",
        "Check the network tab in the trace: slow or failed API calls, different data in CI.",
        "Check the viewport, locale and timezone differences (set them in `use`).",
        "Reproduce locally with the CI settings: `CI=1 npx playwright test --workers=4 --project=chromium`.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you debug a test that fails only in CI?” Traces (`on-first-retry`), screenshots and video in the HTML report, the trace viewer's DOM snapshots and network log, then reproduce with CI settings. This is one of the most valued Playwright skills." },
    ],
    keyPoints: ["Traces record actions, DOM snapshots, network and console.", "UI mode and Inspector for authoring and step-through debugging.", "trace: 'on-first-retry' balances evidence and speed.", "Debug CI failures from traces first, then reproduce with CI settings."],
    quiz: [
      { q: "Best artefact to diagnose a CI-only failure?", options: ["Console.log", "The Playwright trace", "The config file", "package.json"], answer: 1, why: "It shows DOM, network and actions at each step." },
    ],
  },
  {
    slug: "handling-iframes-popups-and-downloads",
    title: "Handling iframes, popups and downloads",
    minutes: 11,
    objectives: ["Work inside iframes with frameLocator", "Catch new tabs and popups", "Handle dialogs, downloads and uploads"],
    blocks: [
      { type: "h", text: "iframes" },
      { type: "code", lang: "typescript", needs: PW, code: ts`const card = page.frameLocator('iframe[title="Secure card payment"]');
await card.getByPlaceholder('Card number').fill('4242424242424242');     // provider test card
await card.getByPlaceholder('MM / YY').fill('12 / 30');
await page.getByRole('button', { name: 'Pay' }).click();                 // back on the main page: no switching` },
      { type: "p", text: "No `switchTo()` as in Selenium: a frame locator scopes the locators inside it, and the main page stays usable." },
      { type: "h", text: "New tabs and popups" },
      { type: "code", lang: "typescript", needs: PW, code: ts`const popupPromise = page.waitForEvent('popup');          // or context.waitForEvent('page')
await page.getByRole('link', { name: 'Terms and conditions' }).click();
const terms = await popupPromise;
await terms.waitForLoadState();
await expect(terms).toHaveTitle(/Terms/);
await terms.close();` },
      { type: "h", text: "Dialogs (alert, confirm, prompt)" },
      { type: "code", lang: "typescript", needs: PW, code: ts`page.once('dialog', async dialog => {
  expect(dialog.message()).toBe('Delete this address?');
  await dialog.accept();                                      // or dialog.dismiss()
});
await page.getByRole('button', { name: 'Delete' }).click();` },
      { type: "p", text: "By default Playwright **auto-dismisses** dialogs. Register a handler before the action if you need to accept or check them." },
      { type: "h", text: "Downloads and uploads" },
      { type: "code", lang: "typescript", needs: PW, code: ts`const downloadPromise = page.waitForEvent('download');
await page.getByRole('button', { name: 'Export CSV' }).click();
const download = await downloadPromise;
expect(download.suggestedFilename()).toBe('orders.csv');
await download.saveAs('test-results/orders.csv');

await page.getByLabel('Upload invoice').setInputFiles('tests/files/invoice.pdf');
await page.getByLabel('Upload invoice').setInputFiles([]);              // clear
await page.getByLabel('Upload invoice').setInputFiles({                 // in-memory file
  name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello'),
});` },
      { type: "callout", tone: "interview", title: "Interview angle", text: "Compare with Selenium: `frameLocator` instead of `switchTo().frame`; `waitForEvent('popup')` instead of window handles; dialog events instead of `switchTo().alert()`; `setInputFiles` instead of `sendKeys(path)`. The pattern is always: **start waiting, then act, then await**." },
    ],
    keyPoints: ["frameLocator scopes locators inside an iframe; no switching.", "waitForEvent('popup' | 'download') before the triggering click.", "Dialogs auto-dismiss; register page.once('dialog') to handle them.", "setInputFiles uploads (paths, arrays or in-memory buffers)."],
    quiz: [
      { q: "How do you type into an input inside an iframe?", options: ["page.switchTo().frame()", "page.frameLocator(sel).getBy…", "Not possible", "page.evaluate only"], answer: 1, why: "frameLocator scopes the search." },
    ],
  },
  {
    slug: "scenario-based-playwright-questions",
    title: "Scenario-based Playwright questions",
    minutes: 18,
    objectives: ["Answer the scenario questions interviewers ask about Playwright", "Justify choices with Playwright's features"],
    blocks: [
      { type: "p", text: "Senior interviews move from “what is X” to “what would you do if…”. Here are common scenarios with model answers to adapt to your own experience." },
      { type: "table", head: ["Scenario", "Strong answer"], rows: [
        ["A test passes locally but fails in CI 1 in 10 times", "Enable `trace: 'on-first-retry'`; inspect the trace's DOM and network at the failing step; replace any manual timeouts with web-first assertions; check test data isolation and parallel workers; reproduce with CI's worker count and viewport"],
        ["A button is covered by a cookie banner", "Handle the banner once in a fixture (accept via UI, or set the consent cookie in `storageState`/`context.addCookies`) instead of `force: true`, which could hide a real bug"],
        ["Login takes 6 seconds and runs before 400 tests", "Setup project + `storageState`, or log in via API; keep a handful of real UI-login tests"],
        ["Test the UI when the payments API is down", "`page.route('**/payments/**', r => r.fulfill({ status: 503 }))` and assert the user-facing error and retry option"],
        ["Same suite on Chrome, Safari and mobile", "Projects with `devices['Desktop Chrome']`, `devices['Desktop Safari']`, `devices['iPhone 14']`; full suite on Chromium, smoke on others"],
        ["Suite takes 50 minutes", "`fullyParallel`, more workers, `--shard` across CI machines, API-based setup, block third-party scripts, remove duplicate UI coverage"],
        ["Verify a PDF invoice download", "`waitForEvent('download')`, check `suggestedFilename`, save it, parse it with a PDF library and assert key fields"],
        ["Two users must interact (chat, approval flow)", "Two `browser.newContext()` instances in one test, each with its own storage state"],
        ["Choosing Playwright vs Selenium for a new project", "Playwright: auto-waiting, tracing, built-in runner, multi-context, fast; Selenium: huge ecosystem, more language bindings, Grid/cloud maturity, existing team skills. Decide by team language, browsers needed, and existing investment"],
      ] },
      { type: "h", text: "Write it live: a classic task" },
      { type: "p", text: "*“Search for a product, add the cheapest result to the cart, and verify the cart total.”*" },
      { type: "code", lang: "typescript", needs: PW, code: ts`test('adds the cheapest search result to the cart', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Search products').fill('mouse');
  await page.keyboard.press('Enter');

  const cards = page.getByTestId('product-card');
  await expect(cards.first()).toBeVisible();

  const prices = (await cards.getByTestId('price').allTextContents())
    .map(p => Number(p.replace(/[^0-9.]/g, '')));
  const cheapest = Math.min(...prices);
  const index = prices.indexOf(cheapest);

  await cards.nth(index).getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(page.getByTestId('cart-total')).toHaveText('₹' + cheapest.toFixed(2));
});` },
      { type: "callout", tone: "tip", title: "How to answer scenario questions", text: "State the root cause you suspect, the Playwright feature you'd use, and the trade-off. “I'd use `force: true`” with no caveat is a red flag; “I'd avoid `force` because it can hide a real overlay bug” is a green one." },
    ],
    keyPoints: ["Flaky in CI: traces, web-first assertions, data isolation.", "Slow login: storageState or API login.", "Backend failures: page.route mocks.", "Cross-browser/mobile: projects; speed: parallel + shard.", "Explain trade-offs, not just features."],
    quiz: [
      { q: "A cookie banner blocks clicks. Best fix?", options: ["click({ force: true }) everywhere", "Handle consent once in a fixture or preset the consent cookie", "Add waitForTimeout(5000)", "Disable the test"], answer: 1, why: "Deal with the cause once; force can hide real bugs." },
      { q: "Suite too slow across one machine. Next step?", options: ["Remove assertions", "Shard across CI machines with --shard", "Use only WebKit", "Add sleeps"], answer: 1, why: "Sharding distributes the suite." },
    ],
  },
];

export const playwrightLessons: Lesson[] = applySplits(playwrightLessonsRaw, playwrightSplits);

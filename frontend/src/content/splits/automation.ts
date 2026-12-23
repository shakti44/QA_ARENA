import type { Part } from "../split";

const p = (text: string) => ({ type: "p" as const, text });

/** Selenium WebDriver: bundled lessons divided into one concept each. */
export const seleniumSplits: Record<string, Part[]> = {
  "implicit-explicit-and-fluent-waits": [
    {
      title: "Why tests need waits: implicit waits", minutes: 6,
      objectives: ["Explain why tests need synchronisation", "Know what an implicit wait does and its limits", "Never use Thread.sleep in tests"],
      sections: ["", "Implicit wait"],
      keyPoints: ["Pages load in pieces; tests must wait for the right state.", "Never Thread.sleep: it's slow when the page is fast and flaky when it's slow.", "An implicit wait is a global wait for elements to be present, nothing more."],
      quiz: [{ q: "What does an implicit wait wait for?", options: ["An element to be clickable", "An element to be present in the DOM when finding it", "The page to finish all API calls", "A fixed number of seconds every time"], answer: 1, why: "Implicit waits only retry findElement until the element exists." }],
    },
    {
      title: "Explicit and fluent waits", minutes: 8,
      objectives: ["Wait for a specific condition with WebDriverWait", "Customise polling and ignored exceptions with FluentWait", "Avoid mixing implicit and explicit waits"],
      lead: [p("An **explicit wait** waits for one specific condition on one element (visible, clickable, text present) and only where you ask for it. That precision is why frameworks rely on it.")],
      sections: ["Explicit wait", "Fluent wait"],
      keyPoints: ["Explicit = one specific condition, where you need it.", "FluentWait adds custom polling and ignored exceptions.", "Don't mix implicit and explicit waits."],
      quiz: [0, 1],
    },
  ],

  "dropdowns-checkboxes-and-radio-buttons": [
    {
      title: "Dropdowns with the Select class", minutes: 7,
      objectives: ["Automate native <select> dropdowns with the Select class", "Handle custom (non-select) dropdowns"],
      sections: ["Native <select>: the Select class"],
      keyPoints: ["Select class: selectByVisibleText / Value / Index, getOptions, getFirstSelectedOption.", "Custom dropdowns: click to open, then click the option."],
      quiz: [0, { q: "Which Select method picks an option by the text the user sees?", options: ["selectByValue", "selectByVisibleText", "selectByIndex", "click"], answer: 1, why: "selectByVisibleText matches the option's displayed text." }],
    },
    {
      title: "Checkboxes and radio buttons", minutes: 5,
      objectives: ["Check, uncheck and verify checkboxes and radios"],
      sections: ["Checkboxes and radio buttons"],
      keyPoints: ["Check isSelected() before clicking checkboxes, so the test sets a state instead of toggling it.", "Radios in one group: selecting one unselects the others."],
      quiz: [{ q: "Why check `isSelected()` before clicking a checkbox you want ticked?", options: ["Clicking is slow", "Clicking toggles, so an already-ticked box would be unticked", "isSelected scrolls it into view", "It isn't needed"], answer: 1, why: "A click flips the state; tests should set the state they need." }],
    },
  ],

  "alerts-frames-and-multiple-windows": [
    {
      title: "JavaScript alerts", minutes: 5,
      objectives: ["Accept, dismiss and type into JavaScript alerts"],
      sections: ["", "JavaScript alerts"],
      keyPoints: ["WebDriver works in one browsing context at a time; alerts, frames and windows need a switch.", "Alerts: wait for alertIsPresent, then accept / dismiss / getText / sendKeys."],
      quiz: [{ q: "What must you do before reading a JavaScript alert's text?", options: ["Nothing", "Switch to it, ideally after waiting for alertIsPresent", "Switch to defaultContent", "Take a screenshot"], answer: 1, why: "driver.switchTo().alert() gives access to the alert." }],
    },
    {
      title: "Frames and iframes", minutes: 5,
      objectives: ["Switch into and out of iframes"],
      sections: ["Frames"],
      lead: [p("An **iframe** embeds another page inside the current one: payment forms, chat widgets, editors. Selenium can't see inside it until you switch in.")],
      keyPoints: ["Frames: switch in (prefer frameToBeAvailableAndSwitchToIt), then defaultContent().", "parentFrame() goes up one level; defaultContent() goes to the top."],
      quiz: [0, 1],
    },
    {
      title: "Multiple windows and tabs", minutes: 5,
      objectives: ["Work with new tabs and windows"],
      sections: ["Windows and tabs"],
      lead: [p("Links that open a new tab and “view invoice” pop-ups put the content in a second window. Each window has a **handle**, and you switch between them by handle.")],
      keyPoints: ["Store the original handle before the click.", "Switch to the new handle, work, close it and switch back.", "getWindowHandles() returns every open window."],
      quiz: [{ q: "After closing a second tab, your next command fails with NoSuchWindowException. Why?", options: ["The page didn't load", "You didn't switch back to the original window handle", "Tabs can't be closed", "The driver crashed"], answer: 1, why: "The driver still points at the closed window until you switch." }],
    },
  ],

  "annotations-and-execution-order": [
    {
      title: "TestNG annotations and execution order", minutes: 8,
      objectives: ["Use TestNG's configuration annotations", "Predict execution order", "Use @Test attributes"],
      sections: ["", "@Test attributes"],
      keyPoints: ["Suite → Test → Class → Method (and reverse for After).", "Methods run alphabetically unless priority/dependencies are set.", "@Test attributes: priority, groups, dependsOnMethods, enabled, timeOut, invocationCount."],
      quiz: [0, { q: "Without priority or dependencies, TestNG runs test methods in…", options: ["The order written", "Alphabetical order", "Random order", "Reverse order"], answer: 1, why: "TestNG sorts methods by name by default." }],
    },
    {
      title: "Hard and soft assertions", minutes: 5,
      objectives: ["Choose between hard and soft assertions", "Use SoftAssert correctly"],
      sections: ["Assertions: hard and soft"],
      keyPoints: ["A hard assert stops the test at the first failure.", "SoftAssert collects failures and reports them all at the end.", "SoftAssert needs assertAll(), or failures are silently lost."],
      quiz: [1],
    },
  ],
};

/** Playwright: bundled lessons divided into one concept each. */
export const playwrightSplits: Record<string, Part[]> = {
  "locators-and-auto-waiting": [
    {
      title: "Locators: getByRole, getByLabel and friends", minutes: 9,
      objectives: ["Use user-facing locators: getByRole, getByLabel, getByText, getByTestId", "Chain and filter locators", "Understand strict mode"],
      sections: ["", "Recommended locators, in order", "Chaining and filtering"],
      keyPoints: ["Prefer getByRole / getByLabel / getByText / getByTestId.", "Locators are lazy, so there are no stale elements.", "Strict mode errors when a locator matches several elements."],
      quiz: [0, 1],
    },
    {
      title: "Auto-waiting and actionability", minutes: 5,
      objectives: ["Explain actionability checks and auto-waiting", "Know when you still need an explicit wait"],
      sections: ["Auto-waiting (actionability)"],
      keyPoints: ["Actions auto-wait for visible, stable, enabled and unobscured.", "No sleeps: if a click fails, find out which check didn't pass.", "Assertions retry too, so wait with expect(...) rather than timeouts."],
      quiz: [{ q: "Before `click()`, Playwright waits for the element to be…", options: ["Only present in the DOM", "Visible, stable, enabled and able to receive events", "Focused", "Scrolled to the top"], answer: 1, why: "These actionability checks remove most manual waits." }],
    },
  ],

  "fixtures-and-test-hooks": [
    {
      title: "Built-in fixtures, hooks and grouping", minutes: 7,
      objectives: ["Use built-in fixtures such as page and request", "Organise tests with describe, hooks and annotations"],
      sections: ["", "Hooks and grouping"],
      keyPoints: ["Tests request fixtures by name: page, context, browser, request.", "beforeEach / afterEach / beforeAll / afterAll run around tests.", "describe, skip, only and fixme organise tests."],
      quiz: [{ q: "In `test('x', async ({ page }) => …)`, where does `page` come from?", options: ["A global variable", "A built-in fixture Playwright creates for each test", "You must create it first", "The config file"], answer: 1, why: "Tests ask for fixtures by name and Playwright supplies them." }],
    },
    {
      title: "Custom fixtures", minutes: 6,
      objectives: ["Write custom fixtures with setup and teardown", "Choose test or worker scope"],
      sections: ["Custom fixtures"],
      lead: [p("Custom fixtures package setup and teardown (a logged-in page, a page object, an API user) so any test can just ask for them by name.")],
      keyPoints: ["test.extend defines fixtures; code around await use() is setup/teardown.", "Fixtures are lazy: they run only for tests that use them.", "Scope is test (default) or worker."],
      quiz: [0],
    },
  ],

  "handling-iframes-popups-and-downloads": [
    {
      title: "Working with iframes", minutes: 4,
      objectives: ["Work inside iframes with frameLocator"],
      sections: ["iframes"],
      lead: [p("Payment forms, embedded editors and chat widgets often live in an **iframe**: a page inside the page. Playwright reaches into it without any switching.")],
      keyPoints: ["frameLocator scopes locators inside an iframe; no switching.", "Chain frameLocator calls for nested frames."],
      quiz: [0],
    },
    {
      title: "Popups, new tabs and dialogs", minutes: 6,
      objectives: ["Catch new tabs and popups", "Handle alert, confirm and prompt dialogs"],
      lead: [p("Some actions open a second page or a browser dialog. Both are **events**, so you start waiting for them before the click that triggers them.")],
      sections: ["New tabs and popups", "Dialogs (alert, confirm, prompt)"],
      keyPoints: ["waitForEvent('popup') before the triggering click.", "Dialogs auto-dismiss; register page.once('dialog') to handle them."],
      quiz: [{ q: "Why start `waitForEvent('popup')` before clicking the link?", options: ["It's faster", "So the event can't fire before you're listening", "Popups need permission", "It isn't needed"], answer: 1, why: "If you wait after the click, the popup event may already be gone." }],
    },
    {
      title: "Downloads and file uploads", minutes: 5,
      objectives: ["Save and check downloaded files", "Upload files with setInputFiles"],
      sections: ["Downloads and uploads"],
      keyPoints: ["waitForEvent('download') before the click, then saveAs or read the path.", "setInputFiles uploads (paths, arrays or in-memory buffers)."],
      quiz: [{ q: "Which method uploads a file to an `<input type=\"file\">`?", options: ["fill()", "setInputFiles()", "upload()", "type()"], answer: 1, why: "setInputFiles sets the files directly; no OS dialog is involved." }],
    },
  ],
};

/** API testing: bundled lessons divided into one concept each. */
export const apiSplits: Record<string, Part[]> = {
  "what-an-api-is-rest-vs-soap": [
    {
      title: "What an API is", minutes: 7,
      objectives: ["Explain what an API is with a real-world picture", "Describe the request/response cycle", "Explain why testers test APIs directly"],
      sections: ["", "One request, one response", "Why testers test APIs directly"],
      keyPoints: ["An API is a contract between programs: request in, response out.", "Requests have a method, URL, headers and body; responses have a status, headers and body.", "API tests are faster, earlier and reach cases the UI hides."],
      quiz: [1],
    },
    {
      title: "REST vs SOAP", minutes: 5,
      objectives: ["Compare REST and SOAP", "Know where you'll still meet SOAP"],
      sections: ["REST vs SOAP"],
      lead: [p("Two styles of web API dominate: **REST**, which most modern APIs use, and **SOAP**, still common in banking, insurance and older enterprise systems.")],
      keyPoints: ["REST = HTTP style, usually JSON, resources addressed by URL.", "SOAP = XML protocol with a WSDL contract and envelope.", "Testers verify both: status, body, schema and faults."],
      quiz: [0],
    },
  ],

  "authentication-api-keys-basic-bearer-oauth-2-0": [
    {
      title: "API keys, Basic auth and bearer tokens", minutes: 8,
      objectives: ["Recognise the common API authentication schemes", "Read a JWT and know what its signature protects"],
      sections: ["", "Basic auth is only encoded", "JWT in one minute"],
      keyPoints: ["Authentication = who are you; authorisation = what may you do.", "Basic auth is Base64 encoding, not encryption: HTTPS only.", "JWTs are readable; the signature prevents tampering."],
      quiz: [0],
    },
    {
      title: "OAuth 2.0 and testing authentication", minutes: 7,
      objectives: ["Explain OAuth 2.0 flows at a tester's level", "Test authentication and authorisation failures"],
      lead: [p("**OAuth 2.0** lets an app get an access token without ever seeing the user's password. It's what “Sign in with Google” uses, and what many APIs require.")],
      sections: ["OAuth 2.0 flows", "Auth test checklist"],
      keyPoints: ["Authorization code (+PKCE) for users; client credentials for machine-to-machine.", "Test missing, expired, tampered tokens, wrong roles and IDOR."],
      quiz: [1],
    },
  ],

  "negative-and-security-checks": [
    {
      title: "Negative API testing", minutes: 7,
      objectives: ["Design negative API tests systematically", "Know what a correct failure looks like"],
      sections: ["", "A negative-test checklist per field", "Expected behaviour"],
      keyPoints: ["For each field: missing, null, wrong type, boundaries, format, extras.", "Failures must be 4xx with a clear message, no stack trace, no side effects."],
      quiz: [1],
    },
    {
      title: "API security checks testers can run", minutes: 6,
      objectives: ["Run basic security checks every tester should know", "Recognise the OWASP API Top 10 themes"],
      sections: ["Security checks testers can run"],
      lead: [p("You don't need to be a penetration tester to catch the most common API security bugs. These checks fit into normal API testing.")],
      keyPoints: ["Check IDOR, auth, mass assignment, data exposure, rate limits, injection.", "Only test systems you're authorised to test."],
      quiz: [0],
    },
  ],
};

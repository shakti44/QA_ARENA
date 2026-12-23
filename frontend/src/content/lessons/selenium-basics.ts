import type { Lesson } from "../types";
import { applySplits } from "../split";
import { seleniumSplits } from "../splits/automation";

const java = String.raw;
const SEL = "Selenium 4 + Java 17 (Maven project)";
const SEL_TESTNG = "Selenium 4 + TestNG (Maven project)";

const seleniumBasicsRaw: Lesson[] = [
  /* ───────────── Getting started ───────────── */
  {
    slug: "how-webdriver-works",
    title: "How WebDriver works",
    minutes: 10,
    objectives: ["Describe the WebDriver architecture end to end", "Explain the role of browser drivers and Selenium Manager", "Know the parts of the Selenium suite"],
    blocks: [
      { type: "p", text: "Selenium automates **real browsers** the way a user would: opening pages, clicking, typing and reading what's on screen. Your test code never talks to the browser directly. It sends commands through a standard protocol to a **driver** that controls the browser." },
      { type: "code", lang: "text", caption: "The path of one command", code: "Your test (Java)            driver.findElement(By.id(\"login\")).click()\n      │  client library builds an HTTP request\n      ▼\nW3C WebDriver protocol       POST /session/{id}/element/{elementId}/click\n      ▼\nBrowser driver               chromedriver / geckodriver / msedgedriver / safaridriver\n      ▼\nBrowser                      Chrome performs the real click\n      ▲\nResponse (JSON) back up the chain: success, element data, or an error" },
      { type: "list", items: [
        "**Client library** (selenium-java, the Python `selenium` package…): the API you write against.",
        "**W3C WebDriver protocol:** an official web standard, so every browser vendor implements the same commands.",
        "**Browser driver:** a small executable from the browser vendor that translates commands into browser actions.",
        "**Selenium Manager** (built into Selenium 4.6+): finds or downloads the right driver automatically. No more manual chromedriver downloads.",
      ] },
      { type: "table", head: ["Part of the suite", "Purpose"], rows: [
        ["Selenium WebDriver", "Code-driven browser automation, which is what this track teaches"],
        ["Selenium Grid", "Run tests on many machines and browsers in parallel"],
        ["Selenium IDE", "Browser extension for record-and-playback prototypes"],
      ] },
      { type: "callout", tone: "tip", title: "Selenium 4 changes worth knowing", text: "Full W3C protocol (the old JSON Wire Protocol is gone), relative locators (`above`, `below`, `near`), new windows/tabs API, Chrome DevTools Protocol access, and Selenium Manager." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Explain Selenium architecture.” Walk down the chain: client library → W3C protocol over HTTP → browser-specific driver → browser, and back. Mention that `WebDriver` is an interface implemented by `ChromeDriver`, `FirefoxDriver` and others." },
    ],
    keyPoints: ["Test code → W3C WebDriver protocol → browser driver → browser.", "Selenium Manager handles drivers automatically (4.6+).", "WebDriver, Grid and IDE are the three parts of Selenium."],
    quiz: [
      { q: "Which component actually controls Chrome?", options: ["The TestNG runner", "chromedriver", "Maven", "Selenium IDE"], answer: 1, why: "The browser-specific driver executes the commands." },
      { q: "What protocol does Selenium 4 use?", options: ["JSON Wire", "W3C WebDriver", "SOAP", "FTP"], answer: 1, why: "Selenium 4 is fully W3C-compliant." },
    ],
  },
  {
    slug: "project-setup-with-maven",
    title: "Project setup with Maven",
    minutes: 12,
    objectives: ["Create a Maven project for Selenium and TestNG", "Understand the folder layout", "Run the first build"],
    blocks: [
      { type: "p", text: "You need: **JDK 17+**, an IDE (IntelliJ IDEA Community or Eclipse), **Maven** (bundled in IntelliJ) and a browser. Create a new Maven project in your IDE (groupId `com.acme`, artifactId `qa-framework`), then add the dependencies." },
      { type: "code", lang: "xml", file: "pom.xml", needs: "Maven 3.9+ and JDK 17+", code: `<dependencies>
  <dependency>
    <groupId>org.seleniumhq.selenium</groupId>
    <artifactId>selenium-java</artifactId>
    <version>4.27.0</version>
  </dependency>
  <dependency>
    <groupId>org.testng</groupId>
    <artifactId>testng</artifactId>
    <version>7.10.2</version>
    <scope>test</scope>
  </dependency>
</dependencies>` },
      { type: "callout", tone: "tip", title: "Versions", text: "Check Maven Central (search “selenium-java”) for the current version. Keep Selenium reasonably up to date, because browsers update every few weeks." },
      { type: "h", text: "Folder layout" },
      { type: "code", lang: "text", caption: "After setup", code: "qa-framework/\n├── pom.xml\n└── src/\n    ├── main/java/com/acme/\n    │   ├── pages/          page objects (later lessons)\n    │   └── utils/\n    └── test/\n        ├── java/com/acme/tests/\n        └── resources/      config.properties, test data" },
      { type: "h", text: "Smoke-check the setup" },
      { type: "code", lang: "java", file: "src/test/java/com/acme/tests/SetupCheck.java", needs: SEL, code: java`package com.acme.tests;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;

public class SetupCheck {
    public static void main(String[] args) {
        WebDriver driver = new ChromeDriver();   // Selenium Manager finds chromedriver for you
        driver.get("https://example.com");
        System.out.println("Title: " + driver.getTitle());
        driver.quit();
    }
}` },
      { type: "p", text: "Run it from the IDE. Chrome opens, loads the page, the title `Example Domain` prints, and the browser closes. If that works, your toolchain is ready." },
      { type: "table", head: ["Problem", "Fix"], rows: [
        ["`package org.openqa.selenium does not exist`", "Reload the Maven project so dependencies download"],
        ["Browser opens and closes instantly with an error", "Read the stack trace; update Selenium if the browser is newer"],
        ["Corporate network blocks driver download", "Set a proxy, or point `webdriver.chrome.driver` at a local driver"],
      ] },
    ],
    keyPoints: ["JDK + IDE + Maven + browser.", "Add selenium-java and testng to pom.xml.", "Pages in src/main, tests in src/test.", "A tiny main() run confirms the setup."],
    quiz: [
      { q: "Which dependency provides WebDriver classes?", options: ["testng", "selenium-java", "junit", "maven-surefire"], answer: 1, why: "selenium-java includes the client and drivers' bindings." },
    ],
  },
  {
    slug: "your-first-test-open-find-act-assert",
    title: "Your first test: open, find, act, assert",
    minutes: 14,
    objectives: ["Write a complete TestNG + Selenium test", "Use the core WebDriver and WebElement methods", "Always clean up the browser"],
    blocks: [
      { type: "p", text: "Every UI test follows four steps: **open** the page, **find** elements, **act** on them, **assert** the outcome. The examples use the public practice site *the-internet.herokuapp.com*, which is built for automation practice." },
      { type: "code", lang: "java", file: "src/test/java/com/acme/tests/LoginTest.java", needs: SEL_TESTNG, code: java`package com.acme.tests;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.testng.Assert;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.time.Duration;

public class LoginTest {
    private WebDriver driver;

    @BeforeMethod
    public void setUp() {
        driver = new ChromeDriver();
        driver.manage().window().maximize();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));
    }

    @Test
    public void validLoginShowsSecureArea() {
        driver.get("https://the-internet.herokuapp.com/login");                 // open
        driver.findElement(By.id("username")).sendKeys("tomsmith");            // find + act
        driver.findElement(By.id("password")).sendKeys("SuperSecretPassword!");
        driver.findElement(By.cssSelector("button[type='submit']")).click();

        String flash = driver.findElement(By.id("flash")).getText();           // assert
        Assert.assertTrue(flash.contains("You logged into a secure area!"), "Flash was: " + flash);
        Assert.assertTrue(driver.getCurrentUrl().endsWith("/secure"));
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown() {
        if (driver != null) driver.quit();                                     // always clean up
    }
}` },
      { type: "h", text: "The methods you'll use daily" },
      { type: "table", head: ["WebDriver", "Does"], rows: [
        ["`get(url)` / `navigate().to(url)`", "Open a page"],
        ["`navigate().back()` / `forward()` / `refresh()`", "Browser history"],
        ["`getTitle()`, `getCurrentUrl()`, `getPageSource()`", "Read page info"],
        ["`findElement(By)` / `findElements(By)`", "One element (throws if missing) / list (empty if none)"],
        ["`close()` / `quit()`", "Close current window / end the whole session"],
      ] },
      { type: "table", head: ["WebElement", "Does"], rows: [
        ["`click()`, `sendKeys(text)`, `clear()`, `submit()`", "Interact"],
        ["`getText()`, `getAttribute(name)` / `getDomProperty(name)`, `getCssValue(prop)`", "Read"],
        ["`isDisplayed()`, `isEnabled()`, `isSelected()`", "State checks"],
      ] },
      { type: "callout", tone: "warn", title: "close() vs quit()", text: "`close()` closes only the current window; the driver process keeps running. `quit()` closes all windows and ends the session. Always `quit()` in teardown with `alwaysRun = true`, or crashed tests leave dozens of zombie browsers." },
      { type: "callout", tone: "tip", title: "findElement vs findElements", text: "To check that something is **absent**, use `findElements(...).isEmpty()`. `findElement` would throw `NoSuchElementException` and wait out the implicit wait first." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you verify a login worked?” Assert on something meaningful and specific: the URL, a welcome message, a logout link being present. Not just “no exception was thrown”." },
    ],
    keyPoints: ["Open → find → act → assert.", "findElement throws if missing; findElements returns an empty list.", "Assert specific outcomes with helpful messages.", "quit() in @AfterMethod(alwaysRun = true)."],
    practice: [
      { task: "Write a test for the invalid-password case on the same login page: username `tomsmith`, password `wrong`. Assert the flash message contains “Your password is invalid!” and the URL still ends with `/login`.", lang: "java", needs: SEL_TESTNG,
        solution: java`@Test
public void invalidPasswordShowsError() {
    driver.get("https://the-internet.herokuapp.com/login");
    driver.findElement(By.id("username")).sendKeys("tomsmith");
    driver.findElement(By.id("password")).sendKeys("wrong");
    driver.findElement(By.cssSelector("button[type='submit']")).click();

    String flash = driver.findElement(By.id("flash")).getText();
    Assert.assertTrue(flash.contains("Your password is invalid!"), "Flash was: " + flash);
    Assert.assertTrue(driver.getCurrentUrl().endsWith("/login"));
}` },
    ],
    quiz: [
      { q: "findElements() when nothing matches returns…", options: ["null", "An empty list", "Throws NoSuchElementException", "The first element"], answer: 1, why: "Only findElement throws." },
      { q: "Which ends the browser session entirely?", options: ["close()", "quit()", "refresh()", "back()"], answer: 1, why: "quit() closes all windows and the driver session." },
    ],
  },

  /* ───────────── Locating elements ───────────── */
  {
    slug: "the-eight-locator-strategies",
    title: "The eight locator strategies",
    minutes: 12,
    objectives: ["Use all eight By strategies", "Know the strengths and traps of each", "Use Selenium 4 relative locators"],
    blocks: [
      { type: "p", text: "A **locator** tells Selenium how to find an element. Given this HTML:" },
      { type: "code", lang: "text", caption: "HTML", code: "<form id=\"login-form\">\n  <input id=\"email\" name=\"email\" class=\"input input-lg\" data-testid=\"login-email\">\n  <input id=\"pwd\" name=\"password\" type=\"password\" class=\"input\">\n  <button class=\"btn btn-primary\" type=\"submit\">Sign in</button>\n  <a href=\"/forgot\">Forgot your password?</a>\n</form>" },
      { type: "table", head: ["Strategy", "Example", "Notes"], rows: [
        ["`By.id`", "`By.id(\"email\")`", "Fastest and most stable when IDs are unique and static"],
        ["`By.name`", "`By.name(\"password\")`", "Good for form fields"],
        ["`By.className`", "`By.className(\"btn-primary\")`", "One class only; no spaces (compound classes fail)"],
        ["`By.tagName`", "`By.tagName(\"input\")`", "Mostly with findElements: all links, all rows"],
        ["`By.linkText`", "`By.linkText(\"Forgot your password?\")`", "Exact visible text of an `<a>`"],
        ["`By.partialLinkText`", "`By.partialLinkText(\"Forgot\")`", "Part of a link's text"],
        ["`By.cssSelector`", "`By.cssSelector(\"[data-testid='login-email']\")`", "Flexible and fast; preferred after id"],
        ["`By.xpath`", "`By.xpath(\"//button[text()='Sign in']\")`", "Most powerful: text, parents, axes"],
      ] },
      { type: "code", lang: "java", needs: SEL, code: java`driver.findElement(By.id("email")).sendKeys("asha@example.com");
driver.findElement(By.name("password")).sendKeys("Valid#1");
driver.findElement(By.cssSelector("button.btn-primary")).click();

int links = driver.findElements(By.tagName("a")).size();
System.out.println("Links on page: " + links);` },
      { type: "callout", tone: "warn", title: "className with spaces", text: "`By.className(\"btn btn-primary\")` throws an error, because compound class names aren't allowed. Use `By.cssSelector(\".btn.btn-primary\")` instead." },
      { type: "h", text: "Relative locators (Selenium 4)" },
      { type: "code", lang: "java", needs: SEL, code: java`import static org.openqa.selenium.support.locators.RelativeLocator.with;

WebElement email = driver.findElement(By.id("email"));
WebElement passwordField = driver.findElement(with(By.tagName("input")).below(email));
WebElement label = driver.findElement(with(By.tagName("label")).toLeftOf(email));` },
      { type: "p", text: "Relative locators (`above`, `below`, `toLeftOf`, `toRightOf`, `near`) use on-screen position. They're handy for poorly marked-up forms, but they're layout-dependent, so treat them as a last resort." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Which locator do you prefer and why?” id (or a dedicated `data-testid`) first, then CSS, then XPath when you need text or DOM traversal. Avoid absolute XPaths and auto-generated IDs." },
    ],
    keyPoints: ["Eight strategies: id, name, className, tagName, linkText, partialLinkText, cssSelector, xpath.", "Prefer id / data-testid → CSS → XPath.", "className can't take compound classes.", "Relative locators exist but depend on layout."],
    quiz: [
      { q: "Which locator works only on links?", options: ["By.name", "By.linkText", "By.id", "By.cssSelector"], answer: 1, why: "linkText and partialLinkText match <a> text." },
      { q: "`By.className(\"btn btn-primary\")` …", options: ["Works", "Throws: compound class names aren't supported", "Finds both classes separately", "Returns null"], answer: 1, why: "Use a CSS selector for multiple classes." },
    ],
  },
  {
    slug: "xpath-from-basic-to-axes",
    title: "XPath from basic to axes",
    minutes: 16,
    objectives: ["Write relative XPaths with attributes, text and functions", "Navigate with axes: parent, ancestor, following-sibling", "Locate cells in dynamic tables"],
    blocks: [
      { type: "p", text: "**XPath** is a query language for navigating the HTML tree. It's the only built-in strategy that can find elements by **visible text** and walk **up** the tree to parents." },
      { type: "table", head: ["Absolute XPath", "Relative XPath"], rows: [
        ["`/html/body/div[2]/form/input[1]`", "`//input[@id='email']`"],
        ["Starts at the root (`/`)", "Searches anywhere (`//`)"],
        ["Breaks when any wrapper changes", "Robust"],
        ["**Never use in tests**", "Use this"],
      ] },
      { type: "h", text: "Building blocks" },
      { type: "table", head: ["XPath", "Matches"], rows: [
        ["`//input[@name='email']`", "input with name email"],
        ["`//button[text()='Sign in']`", "button whose own text is exactly “Sign in”"],
        ["`//button[normalize-space()='Sign in']`", "Same, ignoring extra whitespace and nested tags"],
        ["`//a[contains(text(),'Forgot')]`", "link whose text contains “Forgot”"],
        ["`//div[contains(@class,'alert')]`", "div with a class containing “alert”"],
        ["`//input[starts-with(@id,'user_')]`", "dynamic ids like user_8421"],
        ["`//input[@type='text' and @required]`", "both conditions"],
        ["`//input[@type='email' or @name='email']`", "either condition"],
        ["`(//div[@class='card'])[2]`", "the 2nd card in the whole document"],
        ["`//ul[@id='menu']/li[last()]`", "last item of a list"],
      ] },
      { type: "h", text: "Axes: moving around the tree" },
      { type: "table", head: ["Axis", "Example", "Finds"], rows: [
        ["`parent::`", "`//span[text()='Email']/parent::label`", "The span's parent label"],
        ["`ancestor::`", "`//button[text()='Delete']/ancestor::tr`", "The table row containing the button"],
        ["`following-sibling::`", "`//label[text()='Email']/following-sibling::input`", "Input placed after the label"],
        ["`preceding-sibling::`", "`//td[text()='Paid']/preceding-sibling::td[1]`", "The cell before “Paid”"],
        ["`child::` / `descendant::`", "`//table[@id='orders']//descendant::td`", "All cells in the table"],
        ["`following::`", "`//h2[text()='Shipping']/following::input[1]`", "First input after the heading"],
      ] },
      { type: "h", text: "Dynamic tables" },
      { type: "code", lang: "text", caption: "HTML table", code: "<table id=\"orders\">\n  <tr><td>ORD-101</td><td>Asha</td><td>Delivered</td><td><button>View</button></td></tr>\n  <tr><td>ORD-102</td><td>Ravi</td><td>Shipped</td><td><button>View</button></td></tr>\n</table>" },
      { type: "code", lang: "java", needs: SEL, code: java`// The status of order ORD-102, wherever its row is
String status = driver.findElement(
        By.xpath("//table[@id='orders']//td[text()='ORD-102']/following-sibling::td[2]")).getText();

// Click "View" on Ravi's row
driver.findElement(By.xpath("//td[text()='Ravi']/ancestor::tr//button[text()='View']")).click();

// A reusable, parameterised locator
By viewButtonFor(String orderId) {
    return By.xpath("//td[text()='" + orderId + "']/ancestor::tr//button[text()='View']");
}` },
      { type: "callout", tone: "tip", title: "Test locators in the browser", text: "In Chrome DevTools, press Ctrl/⌘ + F in the Elements panel and type an XPath or CSS selector, and it highlights the matches and shows a count. In the Console: `$x(\"//button\")` for XPath, `$$(\"button.primary\")` for CSS. Aim for exactly **1 of 1**." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "Common asks: absolute vs relative XPath; `text()` vs `contains()`; handling dynamic IDs (`starts-with`, `contains`); finding a cell next to a known value (`following-sibling`); `/` vs `//` (direct child vs any descendant)." },
    ],
    keyPoints: ["Use relative XPath (//), never absolute.", "text(), contains(), starts-with(), normalize-space() handle text and dynamic attributes.", "Axes (parent, ancestor, following-sibling) navigate from a known anchor.", "Verify locators in DevTools: one match."],
    quiz: [
      { q: "Locate the row containing the text “ORD-7”:", options: ["//tr[text()='ORD-7']", "//td[text()='ORD-7']/ancestor::tr", "/html/body/table/tr[7]", "//ORD-7"], answer: 1, why: "Find the cell, then walk up to its row." },
      { q: "`/` vs `//` in XPath:", options: ["Same", "/ = direct child; // = any descendant", "/ = text; // = attribute", "// is invalid"], answer: 1, why: "Single slash steps one level." },
    ],
  },
  {
    slug: "css-selectors",
    title: "CSS selectors",
    minutes: 12,
    objectives: ["Write CSS selectors with ids, classes, attributes and combinators", "Use attribute substring matching and nth-child", "Choose between CSS and XPath"],
    blocks: [
      { type: "p", text: "**CSS selectors** are the same patterns stylesheets use. They're concise, fast and well supported, and the first choice after a plain id." },
      { type: "table", head: ["Selector", "Matches"], rows: [
        ["`#email`", "id = email"],
        ["`.btn.btn-primary`", "both classes"],
        ["`input[name='email']`", "input with that attribute"],
        ["`[data-testid='submit']`", "any element with that test id"],
        ["`input[id^='user_']`", "id **starts with** user_"],
        ["`a[href$='.pdf']`", "href **ends with** .pdf"],
        ["`div[class*='alert']`", "class **contains** alert"],
        ["`form#login input`", "any input **inside** the form (descendant)"],
        ["`ul.menu > li`", "**direct** children only"],
        ["`label + input`", "input immediately **after** a label"],
        ["`li:nth-child(3)` / `li:first-child` / `li:last-child`", "by position"],
        ["`input:not([disabled])`", "enabled inputs"],
        ["`input:checked`", "selected checkboxes/radios"],
      ] },
      { type: "code", lang: "java", needs: SEL, code: java`driver.findElement(By.cssSelector("[data-testid='login-email']")).sendKeys("asha@example.com");
driver.findElement(By.cssSelector("form#login-form button[type='submit']")).click();
List<WebElement> errors = driver.findElements(By.cssSelector("div[class*='error']:not(.hidden)"));` },
      { type: "h", text: "CSS or XPath?" },
      { type: "table", head: ["Need", "Use"], rows: [
        ["id, class, attribute, position", "CSS: shorter and quick to read"],
        ["Find by **visible text**", "XPath (CSS can't match text)"],
        ["Go **up** to a parent/ancestor", "XPath (CSS can't go up)"],
        ["Shadow DOM elements", "CSS via `getShadowRoot()` (XPath isn't supported inside shadow roots)"],
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“CSS vs XPath?” CSS is simpler and often slightly faster; XPath is more powerful (text matching and parent traversal). Good frameworks use both, choosing per element." },
    ],
    keyPoints: ["#id, .class, [attr='v'], ^= $= *= for substrings.", "Space = descendant, > = direct child, + = next sibling.", "CSS can't match text or go up the tree; XPath can."],
    quiz: [
      { q: "Select inputs whose id starts with “item_”:", options: ["input[id*='item_']", "input[id^='item_']", "input[id$='item_']", "#item_*"], answer: 1, why: "^= means starts with." },
      { q: "Which can CSS NOT do?", options: ["Match by attribute", "Match by visible text", "Match the nth child", "Match direct children"], answer: 1, why: "Text matching needs XPath." },
    ],
  },
  {
    slug: "choosing-stable-locators",
    title: "Choosing stable locators",
    minutes: 10,
    objectives: ["Rank locator options by stability", "Recognise fragile locators in code review", "Work with developers to add test ids"],
    blocks: [
      { type: "p", text: "Most UI-test maintenance comes from locators breaking when the page changes. A **stable locator** depends on something that only changes when the element's **meaning** changes, not its styling or position." },
      { type: "table", head: ["Rank", "Locator basis", "Example"], rows: [
        ["1 (best)", "Dedicated test attribute", "`[data-testid='checkout-submit']`"],
        ["2", "Unique, static id or name", "`#email`, `[name='password']`"],
        ["3", "Accessible label or role-related attribute", "`[aria-label='Close']`"],
        ["4", "Visible text (stable copy)", "`//button[normalize-space()='Place order']`"],
        ["5", "Semantic structure from a stable anchor", "`//h2[text()='Billing']/following::input[1]`"],
        ["Avoid", "Generated ids or classes, styling classes, positions, absolute paths", "`#ember1234`, `.css-1x2y3z`, `div:nth-child(7)`, `/html/body/div[3]`"],
      ] },
      { type: "callout", tone: "tip", title: "Ask for test ids", text: "Adding `data-testid` attributes costs developers seconds and saves testers hours. Make it a team convention and raise it in three amigos or code review. Playwright and Cypress lean on the same idea." },
      { type: "h", text: "Keep locators in one place" },
      { type: "code", lang: "java", needs: SEL, code: java`public class CheckoutPage {
    // One place to update when the UI changes
    private final By placeOrder = By.cssSelector("[data-testid='checkout-submit']");
    private final By total = By.id("order-total");
    // ...methods use these fields; tests never contain raw locators
}` },
      { type: "callout", tone: "warn", title: "Text locators and translations", text: "Text-based locators break when the copy changes or when tests run in another language. Prefer attributes on multi-language products." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you handle dynamic elements whose ids change on every load?” Use the stable part (`starts-with`, `contains`), anchor on nearby stable text or labels, or ask developers for a `data-testid`. And keep locators in page objects so a fix happens once." },
    ],
    keyPoints: ["Stability ranking: test ids → static id/name → aria → text → structure.", "Avoid generated ids/classes, positions and absolute paths.", "Ask developers for data-testid; keep locators in page objects."],
    quiz: [
      { q: "Most stable locator?", options: ["/html/body/div[2]/button", "[data-testid='pay-now']", ".css-a8f2k", "button:nth-child(4)"], answer: 1, why: "It exists only for testing and rarely changes." },
    ],
  },

  /* ───────────── Synchronisation ───────────── */
  {
    slug: "implicit-explicit-and-fluent-waits",
    title: "Implicit, explicit and fluent waits",
    minutes: 15,
    objectives: ["Explain why tests need waits", "Use implicit, explicit and fluent waits correctly", "Never use Thread.sleep in tests"],
    blocks: [
      { type: "p", text: "Modern pages load in pieces: JavaScript renders content, API calls return later, spinners come and go. Selenium executes commands instantly, so without **synchronisation** it tries to click buttons that don't exist yet, and you get `NoSuchElementException` or `ElementNotInteractableException` failures that come and go." },
      { type: "table", head: ["Wait", "Scope", "Waits for", "Use"], rows: [
        ["`Thread.sleep(3000)`", "One line", "A fixed time, always", "**Never**: slow when the app is fast, flaky when it's slow"],
        ["Implicit wait", "Every findElement call for the session", "Element to be **present** in the DOM", "Small value or not at all"],
        ["Explicit wait (`WebDriverWait`)", "One condition", "Any condition: visible, clickable, text, URL…", "**Default choice**"],
        ["Fluent wait", "One condition", "Same, with custom polling and ignored exceptions", "Unusual timing needs"],
      ] },
      { type: "h", text: "Implicit wait" },
      { type: "code", lang: "java", needs: SEL, code: java`driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));` },
      { type: "p", text: "Applies to every `findElement`: it keeps polling until the element is present or 5 seconds pass. It doesn't wait for visibility or clickability, and it slows down `findElements` checks for absent elements." },
      { type: "h", text: "Explicit wait" },
      { type: "code", lang: "java", needs: SEL, code: java`import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

WebElement payNow = wait.until(ExpectedConditions.elementToBeClickable(By.id("pay-now")));
payNow.click();

wait.until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector(".spinner")));
wait.until(ExpectedConditions.urlContains("/order-confirmation"));` },
      { type: "p", text: "It polls (every 500 ms by default) until the condition is true, returning immediately when it is, or throws `TimeoutException` after 10 seconds." },
      { type: "h", text: "Fluent wait" },
      { type: "code", lang: "java", needs: SEL, code: java`import org.openqa.selenium.support.ui.FluentWait;
import org.openqa.selenium.support.ui.Wait;

Wait<WebDriver> fluent = new FluentWait<>(driver)
        .withTimeout(Duration.ofSeconds(30))
        .pollingEvery(Duration.ofSeconds(2))
        .ignoring(NoSuchElementException.class)
        .withMessage("Report never reached 'Completed'");

String status = fluent.until(d -> {
    String s = d.findElement(By.id("report-status")).getText();
    return s.equals("Completed") ? s : null;     // null = keep waiting
});` },
      { type: "callout", tone: "warn", title: "Don't mix implicit and explicit waits", text: "The Selenium docs warn that combining them can cause unpredictable wait times (for example a 10 s explicit wait plus a 15 s implicit wait timing out after 20 s or more). Most frameworks set the implicit wait to 0 and use explicit waits everywhere." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Implicit vs explicit wait?” Implicit is global and only checks presence; explicit targets one condition such as visible, clickable or text. Then say you avoid `Thread.sleep` and mixing the two, and wrap explicit waits in helper methods in the base page." },
    ],
    keyPoints: ["Never Thread.sleep.", "Implicit = global presence wait; explicit = one specific condition.", "FluentWait adds custom polling and ignored exceptions.", "Don't mix implicit and explicit waits."],
    quiz: [
      { q: "Which wait can check that an element is clickable?", options: ["Implicit", "Explicit (WebDriverWait)", "Thread.sleep", "Page load timeout"], answer: 1, why: "Implicit waits only check presence." },
      { q: "Explicit wait default polling interval?", options: ["100 ms", "500 ms", "1 s", "5 s"], answer: 1, why: "WebDriverWait polls every 500 ms by default." },
    ],
  },
  {
    slug: "expectedconditions-you-ll-actually-use",
    title: "ExpectedConditions you'll actually use",
    minutes: 11,
    objectives: ["Pick the right ExpectedCondition for each situation", "Write custom conditions with lambdas", "Wrap waits in reusable helpers"],
    blocks: [
      { type: "table", head: ["Condition", "Use when"], rows: [
        ["`visibilityOfElementLocated(by)`", "You'll read or assert on it"],
        ["`elementToBeClickable(by)`", "You'll click it (visible and enabled)"],
        ["`presenceOfElementLocated(by)`", "It just needs to exist in the DOM (e.g. hidden input)"],
        ["`invisibilityOfElementLocated(by)`", "Spinners, overlays and toasts must disappear"],
        ["`textToBePresentInElementLocated(by, text)`", "A status changes to a value"],
        ["`urlContains(fragment)` / `titleIs(t)`", "Navigation completed"],
        ["`numberOfElementsToBe(by, n)`", "A list finished loading"],
        ["`alertIsPresent()`", "A JavaScript alert will appear"],
        ["`frameToBeAvailableAndSwitchToIt(by)`", "An iframe loads, then switch into it"],
        ["`stalenessOf(element)`", "The old page/element has been replaced"],
        ["`attributeContains(by, attr, value)`", "A class like `active` gets added"],
      ] },
      { type: "h", text: "Custom conditions with lambdas" },
      { type: "code", lang: "java", needs: SEL, code: java`// Wait until the cart badge shows a number greater than zero
wait.until(d -> {
    String count = d.findElement(By.id("cart-count")).getText();
    return !count.isBlank() && Integer.parseInt(count) > 0;
});

// Wait for the page's own loading state
wait.until(d -> ((JavascriptExecutor) d)
        .executeScript("return document.readyState").equals("complete"));` },
      { type: "h", text: "Helpers in a base page" },
      { type: "code", lang: "java", needs: SEL, code: java`protected WebElement visible(By by) {
    return wait.until(ExpectedConditions.visibilityOfElementLocated(by));
}

protected void click(By by) {
    wait.until(ExpectedConditions.elementToBeClickable(by)).click();
}

protected void type(By by, String text) {
    WebElement el = visible(by);
    el.clear();
    el.sendKeys(text);
}` },
      { type: "callout", tone: "tip", title: "Wait for the result, not the action", text: "After clicking “Save”, don't wait for time to pass. Wait for the **evidence**: the toast text, the spinner disappearing, or the URL changing. That's both faster and more reliable." },
    ],
    keyPoints: ["visible to read, clickable to click, invisible for spinners.", "urlContains / titleIs for navigation; textToBePresent for status changes.", "Lambdas give custom conditions; wrap waits in base-page helpers."],
    quiz: [
      { q: "Which condition before clicking a button?", options: ["presenceOfElementLocated", "elementToBeClickable", "titleIs", "alertIsPresent"], answer: 1, why: "It ensures visible and enabled." },
      { q: "Waiting for a loading overlay to go away:", options: ["visibilityOf", "invisibilityOfElementLocated", "stalenessOf the page", "Thread.sleep"], answer: 1, why: "Wait until it's no longer displayed." },
    ],
  },
  {
    slug: "staleelementreferenceexception-and-how-to-fix-it",
    title: "StaleElementReferenceException and how to fix it",
    minutes: 10,
    objectives: ["Explain why elements become stale", "Fix stale references by re-locating", "Know the other common Selenium exceptions"],
    blocks: [
      { type: "p", text: "A `WebElement` is a **reference to one specific DOM node**. If the page re-renders that node (after AJAX, sorting, a React update or navigation), the old node is gone, even if an identical-looking one replaced it. Using the old reference throws `StaleElementReferenceException`." },
      { type: "code", lang: "java", caption: "The bug", needs: SEL, code: java`WebElement firstRow = driver.findElement(By.cssSelector("#results tr"));
driver.findElement(By.id("sort-by-price")).click();   // table re-renders
firstRow.getText();                                    // StaleElementReferenceException` },
      { type: "h", text: "Fixes" },
      { type: "list", ordered: true, items: [
        "**Re-locate after the change.** Store the `By` locator, not the `WebElement`, and find it when needed.",
        "**Wait for the re-render to finish**, then find again: `wait.until(ExpectedConditions.stalenessOf(oldElement))`.",
        "**Retry the action** a couple of times for genuinely live-updating UIs (inside a helper, never scattered).",
        "In page objects, return fresh elements from methods instead of caching them in fields.",
      ] },
      { type: "code", lang: "java", caption: "Fixed", needs: SEL, code: java`By firstRow = By.cssSelector("#results tr");
WebElement before = driver.findElement(firstRow);
driver.findElement(By.id("sort-by-price")).click();
wait.until(ExpectedConditions.stalenessOf(before));        // old table gone
String text = wait.until(ExpectedConditions.visibilityOfElementLocated(firstRow)).getText();` },
      { type: "h", text: "Other exceptions you'll meet" },
      { type: "table", head: ["Exception", "Usual cause", "Fix"], rows: [
        ["`NoSuchElementException`", "Wrong locator, not loaded yet, or inside an iframe", "Check the locator in DevTools; wait; switch frame"],
        ["`ElementNotInteractableException`", "Element hidden or disabled", "Wait for visible/clickable; check the right element"],
        ["`ElementClickInterceptedException`", "Overlay, cookie banner or sticky header covers it", "Wait for the overlay to vanish, close the banner, scroll"],
        ["`TimeoutException`", "Explicit wait condition never met", "Real bug, or wrong condition/locator"],
        ["`NoSuchFrameException` / `NoSuchWindowException`", "Wrong frame or window handle", "Check names and handles"],
        ["`InvalidSelectorException`", "Malformed XPath/CSS", "Fix the syntax"],
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What is StaleElementReferenceException?” The element reference points to a DOM node that no longer exists, because the page re-rendered. Fix by re-locating (store locators, not elements), waiting for staleness, or a bounded retry." },
    ],
    keyPoints: ["Stale = the referenced DOM node was replaced.", "Store By locators; re-find after page updates.", "stalenessOf waits for the old node to disappear.", "Know the common exceptions and their usual causes."],
    quiz: [
      { q: "Main cause of StaleElementReferenceException?", options: ["Wrong browser", "The DOM node was re-rendered after you found it", "Slow network", "Bad XPath syntax"], answer: 1, why: "The reference points to a node that no longer exists." },
      { q: "A cookie banner covers a button you click. Exception?", options: ["StaleElementReferenceException", "ElementClickInterceptedException", "NoSuchFrameException", "InvalidSelectorException"], answer: 1, why: "Another element receives the click." },
    ],
  },
];

export const seleniumBasics: Lesson[] = applySplits(seleniumBasicsRaw, seleniumSplits);

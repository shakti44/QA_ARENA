import type { Lesson } from "../types";
import { applySplits } from "../split";
import { seleniumSplits } from "../splits/automation";

const java = String.raw;
const SEL = "Selenium 4 + Java 17 (Maven project)";
const SEL_TESTNG = "Selenium 4 + TestNG (Maven project)";

const seleniumInteractionsRaw: Lesson[] = [
  /* ───────────── Interactions ───────────── */
  {
    slug: "dropdowns-checkboxes-and-radio-buttons",
    title: "Dropdowns, checkboxes and radio buttons",
    minutes: 12,
    objectives: ["Automate native <select> dropdowns with the Select class", "Handle custom (non-select) dropdowns", "Check, uncheck and verify checkboxes and radios"],
    blocks: [
      { type: "h", text: "Native <select>: the Select class" },
      { type: "code", lang: "java", needs: SEL, code: java`import org.openqa.selenium.support.ui.Select;

Select country = new Select(driver.findElement(By.id("country")));
country.selectByVisibleText("India");      // what the user sees
country.selectByValue("IN");                // the option's value attribute
country.selectByIndex(3);                   // position (fragile: avoid)

String chosen = country.getFirstSelectedOption().getText();
List<String> all = country.getOptions().stream().map(WebElement::getText).toList();
Assert.assertTrue(all.contains("Japan"));

Select tags = new Select(driver.findElement(By.id("tags")));   // <select multiple>
if (tags.isMultiple()) {
    tags.selectByVisibleText("smoke");
    tags.selectByVisibleText("regression");
    tags.deselectAll();
}` },
      { type: "callout", tone: "warn", title: "Select only works on <select>", text: "Most modern UIs (Material, Ant, React Select) build dropdowns from `div`s and `li`s. `new Select(...)` on those throws `UnexpectedTagNameException`. Automate them like a user: click to open, then click the option." },
      { type: "code", lang: "java", caption: "Custom dropdown", needs: SEL, code: java`driver.findElement(By.cssSelector("[data-testid='country-picker']")).click();
wait.until(ExpectedConditions.elementToBeClickable(
        By.xpath("//li[@role='option' and normalize-space()='India']"))).click();
Assert.assertEquals(driver.findElement(By.cssSelector("[data-testid='country-picker']")).getText(), "India");` },
      { type: "h", text: "Checkboxes and radio buttons" },
      { type: "code", lang: "java", needs: SEL, code: java`WebElement terms = driver.findElement(By.id("accept-terms"));
if (!terms.isSelected()) {
    terms.click();                            // click toggles, so check state first
}
Assert.assertTrue(terms.isSelected());

List<WebElement> plans = driver.findElements(By.name("plan"));  // radio group
for (WebElement plan : plans) {
    if (plan.getAttribute("value").equals("annual")) plan.click();
}
long selected = plans.stream().filter(WebElement::isSelected).count();
Assert.assertEquals(selected, 1);            // only one radio can be selected` },
      { type: "callout", tone: "tip", title: "Hidden inputs styled as custom controls", text: "Many designs hide the real `<input type=checkbox>` and show a styled `<span>`. Click the visible label or span, then assert `isSelected()` on the real input." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you handle a dropdown?” Ask whether it's a native `<select>` (use the `Select` class: by visible text, value or index) or a custom component (click and choose like a user). Mention verifying the full option list against requirements." },
    ],
    keyPoints: ["Select class: selectByVisibleText / Value / Index, getOptions, getFirstSelectedOption.", "Custom dropdowns: click to open, then click the option.", "Check isSelected() before clicking checkboxes; one radio per group."],
    quiz: [
      { q: "`new Select(div)` on a custom dropdown throws…", options: ["NoSuchElementException", "UnexpectedTagNameException", "Nothing", "TimeoutException"], answer: 1, why: "Select requires a <select> element." },
    ],
  },
  {
    slug: "alerts-frames-and-multiple-windows",
    title: "Alerts, frames and multiple windows",
    minutes: 14,
    objectives: ["Accept, dismiss and type into JavaScript alerts", "Switch into and out of iframes", "Work with new tabs and windows"],
    blocks: [
      { type: "p", text: "WebDriver focuses on one browsing context at a time. Alerts, iframes and other windows each need an explicit **switch**, and forgetting to switch back is a classic cause of `NoSuchElementException`." },
      { type: "h", text: "JavaScript alerts" },
      { type: "code", lang: "java", needs: SEL, code: java`driver.findElement(By.id("delete-account")).click();
Alert alert = wait.until(ExpectedConditions.alertIsPresent());
Assert.assertEquals(alert.getText(), "Are you sure you want to delete your account?");
alert.dismiss();                 // Cancel   (alert.accept() = OK)

driver.findElement(By.id("rename")).click();
Alert prompt = driver.switchTo().alert();
prompt.sendKeys("QA Team");      // prompt() dialogs accept text
prompt.accept();` },
      { type: "callout", tone: "tip", title: "Not every popup is an alert", text: "Modal dialogs built in HTML (Bootstrap, Material) are normal page elements: find and click them directly. Only browser-native `alert()`, `confirm()` and `prompt()` need `switchTo().alert()`." },
      { type: "h", text: "Frames" },
      { type: "code", lang: "java", needs: SEL, code: java`// Payment widgets and editors often live in an iframe
wait.until(ExpectedConditions.frameToBeAvailableAndSwitchToIt(By.cssSelector("iframe[title='Card details']")));
driver.findElement(By.name("cardnumber")).sendKeys("4242424242424242");   // provider's test card
driver.switchTo().defaultContent();     // back to the main page
driver.findElement(By.id("pay")).click();

// Other ways in:
driver.switchTo().frame(0);                 // by index (fragile)
driver.switchTo().frame("editor");          // by name or id
driver.switchTo().parentFrame();            // one level up (nested frames)` },
      { type: "h", text: "Windows and tabs" },
      { type: "code", lang: "java", needs: SEL, code: java`String original = driver.getWindowHandle();
driver.findElement(By.linkText("Terms and conditions")).click();      // opens a new tab

wait.until(ExpectedConditions.numberOfWindowsToBe(2));
for (String handle : driver.getWindowHandles()) {
    if (!handle.equals(original)) {
        driver.switchTo().window(handle);
        break;
    }
}
Assert.assertTrue(driver.getTitle().contains("Terms"));
driver.close();                          // close the tab
driver.switchTo().window(original);      // always switch back

driver.switchTo().newWindow(WindowType.TAB);   // Selenium 4: open a fresh tab yourself
driver.get("https://example.com");` },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you handle multiple windows?” `getWindowHandle()` for the current one, `getWindowHandles()` for all, `switchTo().window(handle)`, close the child, switch back. For frames: by index, name/id or WebElement, then `defaultContent()`." },
    ],
    keyPoints: ["Alerts: wait for alertIsPresent, then accept / dismiss / getText / sendKeys.", "Frames: switch in (prefer frameToBeAvailableAndSwitchToIt), then defaultContent().", "Windows: store the original handle, switch to the new one, close it and switch back."],
    quiz: [
      { q: "Elements inside an iframe aren't found. Why?", options: ["Wrong browser", "The driver is still focused on the main document", "They're stale", "Implicit wait too short"], answer: 1, why: "You must switch into the frame first." },
      { q: "Return to the main page from nested frames:", options: ["parentFrame()", "defaultContent()", "window(\"main\")", "refresh()"], answer: 1, why: "defaultContent() goes to the top-level document." },
    ],
  },
  {
    slug: "actions-class-hover-drag-and-drop-keyboard",
    title: "Actions class: hover, drag and drop, keyboard",
    minutes: 12,
    objectives: ["Perform hover, right-click and double-click", "Drag and drop elements", "Send keyboard shortcuts and key combinations"],
    blocks: [
      { type: "p", text: "The `Actions` class builds low-level user gestures (mouse moves, presses, key holds) and plays them with `perform()`." },
      { type: "code", lang: "java", needs: SEL, code: java`import org.openqa.selenium.interactions.Actions;
import org.openqa.selenium.Keys;

Actions actions = new Actions(driver);

// Hover to reveal a menu, then click a submenu item
WebElement account = driver.findElement(By.id("account-menu"));
actions.moveToElement(account).perform();
wait.until(ExpectedConditions.elementToBeClickable(By.linkText("Orders"))).click();

// Right-click and double-click
actions.contextClick(driver.findElement(By.id("file-row-3"))).perform();
actions.doubleClick(driver.findElement(By.id("cell-B2"))).perform();

// Drag and drop
WebElement card = driver.findElement(By.id("task-17"));
WebElement doneColumn = driver.findElement(By.id("column-done"));
actions.dragAndDrop(card, doneColumn).perform();
// Step-by-step version for picky drag libraries:
actions.clickAndHold(card).moveToElement(doneColumn).pause(Duration.ofMillis(300)).release().perform();

// Keyboard: select all and copy, then a shortcut
WebElement notes = driver.findElement(By.id("notes"));
Keys mod = System.getProperty("os.name").toLowerCase().contains("mac") ? Keys.COMMAND : Keys.CONTROL;
actions.click(notes).keyDown(mod).sendKeys("a").keyUp(mod).perform();
notes.sendKeys(Keys.BACK_SPACE, "Fresh text", Keys.ENTER);
actions.sendKeys(Keys.ESCAPE).perform();` },
      { type: "table", head: ["Method", "Gesture"], rows: [
        ["`moveToElement(el)`", "Hover"],
        ["`contextClick(el)` / `doubleClick(el)`", "Right-click / double-click"],
        ["`dragAndDrop(src, target)` / `dragAndDropBy(src, x, y)`", "Drag to an element / by offset (sliders)"],
        ["`clickAndHold` → `moveToElement` → `release`", "Manual drag"],
        ["`keyDown(key)` / `keyUp(key)` / `sendKeys(...)`", "Key combinations"],
        ["`scrollToElement(el)` (Selenium 4)", "Scroll with the wheel"],
        ["`perform()`", "**Executes** the built chain. Forget it and nothing happens"],
      ] },
      { type: "callout", tone: "warn", title: "HTML5 drag-and-drop", text: "Some pages use the HTML5 drag-and-drop API, which WebDriver's synthetic mouse events may not trigger. If `dragAndDrop` silently does nothing, try the step-by-step version, or as a last resort dispatch the drag events with JavaScript." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you hover over a menu?” `new Actions(driver).moveToElement(el).perform()`, then wait for the submenu. Also: “What happens if you forget perform()?” Nothing: the action chain is only built, never executed." },
    ],
    keyPoints: ["Actions builds gestures; perform() executes them.", "moveToElement = hover; contextClick / doubleClick; dragAndDrop.", "keyDown/keyUp for shortcuts; Keys for special keys."],
    quiz: [
      { q: "What runs an Actions chain?", options: ["build()", "perform()", "execute()", "click()"], answer: 1, why: "perform() builds and executes it." },
    ],
  },
  {
    slug: "javascriptexecutor-scroll-click-read-values",
    title: "JavascriptExecutor: scroll, click, read values",
    minutes: 11,
    objectives: ["Run JavaScript from a test", "Scroll, read hidden values and handle tricky clicks", "Know when JS is a workaround that hides bugs"],
    blocks: [
      { type: "code", lang: "java", needs: SEL, code: java`import org.openqa.selenium.JavascriptExecutor;

JavascriptExecutor js = (JavascriptExecutor) driver;

// Scroll
WebElement footer = driver.findElement(By.id("footer"));
js.executeScript("arguments[0].scrollIntoView({block: 'center'});", footer);
js.executeScript("window.scrollTo(0, document.body.scrollHeight);");

// Read values the UI doesn't show
String readyState = (String) js.executeScript("return document.readyState;");
Long itemsInCart = (Long) js.executeScript("return window.appState.cart.items.length;");
String inputValue = (String) js.executeScript("return arguments[0].value;", driver.findElement(By.id("email")));

// Click via JS (last resort)
js.executeScript("arguments[0].click();", driver.findElement(By.id("hidden-trigger")));

// Highlight an element while debugging
js.executeScript("arguments[0].style.outline='3px solid red';", footer);` },
      { type: "list", items: [
        "`arguments[0]`, `arguments[1]`… are the extra parameters you pass (elements, strings, numbers).",
        "Use `return` to get a value back: numbers come back as `Long` or `Double`, objects as `Map`, arrays as `List`.",
        "`executeAsyncScript` waits for a callback, for async browser APIs.",
      ] },
      { type: "callout", tone: "warn", title: "JS clicks can hide real bugs", text: "A JavaScript click works even when a real user **couldn't** click: the element is covered, hidden or disabled. If `click()` fails with `ElementClickInterceptedException`, first ask whether that's a product bug. Use JS clicks only for known, accepted cases, and comment why." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“When do you use JavascriptExecutor?” Scrolling, reading values or page state, setting values in stubborn widgets, and occasionally clicking. Always add the caveat that JS bypasses real user interaction, so prefer native WebDriver actions." },
    ],
    keyPoints: ["Cast the driver to JavascriptExecutor and call executeScript.", "arguments[n] passes parameters; return gets values back.", "JS clicks bypass user-visible conditions: use sparingly and deliberately."],
    quiz: [
      { q: "Why can a JS click be risky?", options: ["It's slow", "It succeeds even when a user couldn't click (covered/disabled)", "It needs Grid", "It only works in Firefox"], answer: 1, why: "It can mask real UI defects." },
    ],
  },
  {
    slug: "file-upload-and-download",
    title: "File upload and download",
    minutes: 11,
    objectives: ["Upload files with sendKeys on file inputs", "Configure a download folder and verify downloads", "Handle uploads on remote/Grid browsers"],
    blocks: [
      { type: "h", text: "Upload" },
      { type: "p", text: "Never try to automate the operating system's file dialog. Instead, send the **absolute path** straight to the `<input type=\"file\">`." },
      { type: "code", lang: "java", needs: SEL, code: java`Path invoice = Paths.get("src/test/resources/files/invoice.pdf").toAbsolutePath();
driver.findElement(By.cssSelector("input[type='file']")).sendKeys(invoice.toString());
driver.findElement(By.id("upload-btn")).click();
wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("upload-status"), "invoice.pdf uploaded"));

// Several files at once (if the input has the "multiple" attribute)
fileInput.sendKeys(fileA + "\n" + fileB);

// On Selenium Grid / remote browsers, send the local file to the remote machine:
((RemoteWebDriver) driver).setFileDetector(new LocalFileDetector());` },
      { type: "callout", tone: "tip", title: "Hidden file inputs", text: "Styled upload buttons often hide the real input. `sendKeys` usually still works on a hidden file input; if not, make it visible with JavaScript (`arguments[0].style.display='block'`)." },
      { type: "h", text: "Download" },
      { type: "code", lang: "java", needs: SEL, code: java`Path downloadDir = Files.createTempDirectory("downloads");

ChromeOptions options = new ChromeOptions();
options.setExperimentalOption("prefs", Map.of(
        "download.default_directory", downloadDir.toString(),
        "download.prompt_for_download", false));
WebDriver driver = new ChromeDriver(options);

driver.get("https://the-internet.herokuapp.com/download");
driver.findElement(By.partialLinkText(".txt")).click();

// Wait for the file to appear and finish (Chrome writes *.crdownload while in progress)
new FluentWait<>(downloadDir).withTimeout(Duration.ofSeconds(20)).pollingEvery(Duration.ofMillis(500))
        .until(dir -> {
            try (Stream<Path> files = Files.list(dir)) {
                return files.anyMatch(f -> !f.toString().endsWith(".crdownload"));
            }
        });` },
      { type: "callout", tone: "tip", title: "Often better: test the download via HTTP", text: "Read the link's `href` and fetch it with an HTTP client (Rest Assured, HttpClient) using the browser's cookies. Then assert the status code, content type and content. It's faster and works on remote browsers." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you upload a file in Selenium?” `sendKeys(absolutePath)` on the file input, plus `LocalFileDetector` on Grid. Don't mention Robot class or AutoIt as a first choice: they're OS-dependent and break in headless/CI runs." },
    ],
    keyPoints: ["Upload = sendKeys(absolute path) on input[type=file].", "Use LocalFileDetector for remote browsers.", "Downloads: set the browser's download folder, then wait for the finished file.", "Consider verifying downloads over HTTP instead."],
    quiz: [
      { q: "Recommended way to upload a file?", options: ["Robot class", "sendKeys(path) on the file input", "AutoIt", "Drag from desktop"], answer: 1, why: "Works cross-platform and headless." },
    ],
  },
  {
    slug: "screenshots-on-failure",
    title: "Screenshots on failure",
    minutes: 10,
    objectives: ["Capture full-page and element screenshots", "Take screenshots automatically when a test fails", "Attach evidence to reports"],
    blocks: [
      { type: "code", lang: "java", needs: SEL, code: java`import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;

// Whole viewport
File shot = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
Files.copy(shot.toPath(), Paths.get("target/screenshots/checkout.png"), StandardCopyOption.REPLACE_EXISTING);

// A single element (Selenium 4)
File cardShot = driver.findElement(By.id("order-summary")).getScreenshotAs(OutputType.FILE);

// As bytes or Base64, ready to embed in Allure/Extent reports
byte[] png = ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES);` },
      { type: "h", text: "Automatically on failure (TestNG)" },
      { type: "code", lang: "java", needs: SEL_TESTNG, code: java`@AfterMethod(alwaysRun = true)
public void tearDown(ITestResult result) throws IOException {
    if (result.getStatus() == ITestResult.FAILURE && driver != null) {
        String name = result.getMethod().getMethodName() + "_" + System.currentTimeMillis() + ".png";
        Path target = Paths.get("target/screenshots", name);
        Files.createDirectories(target.getParent());
        Files.copy(((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE).toPath(), target);
        System.out.println("Screenshot saved: " + target);
    }
    if (driver != null) driver.quit();
}` },
      { type: "p", text: "Doing it in `@AfterMethod`, or in a listener's `onTestFailure` (next module), means no test needs try/catch blocks of its own. Name files after the test and a timestamp so parallel runs don't overwrite each other." },
      { type: "callout", tone: "tip", title: "More evidence than a picture", text: "On failure also save the page source (`driver.getPageSource()`), the current URL, and browser console logs. A screenshot shows *what*; logs often show *why*." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you capture screenshots on failure?” Cast to `TakesScreenshot`, call `getScreenshotAs`, and trigger it from `ITestListener.onTestFailure` or `@AfterMethod` with `ITestResult`, attaching it to the Allure or Extent report." },
    ],
    keyPoints: ["((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE / BYTES / BASE64).", "Element screenshots via WebElement.getScreenshotAs (Selenium 4).", "Capture on failure centrally: @AfterMethod with ITestResult or a listener.", "Add page source, URL and logs as evidence."],
    quiz: [
      { q: "Which interface provides getScreenshotAs?", options: ["WebElement only", "TakesScreenshot", "JavascriptExecutor", "Actions"], answer: 1, why: "Cast the driver to TakesScreenshot." },
    ],
  },

  /* ───────────── Page Object Model ───────────── */
  {
    slug: "page-object-model-explained",
    title: "Page Object Model explained",
    minutes: 14,
    objectives: ["Explain the problem POM solves", "Write page classes with locators and intention-revealing methods", "Keep assertions in tests, not pages"],
    blocks: [
      { type: "p", text: "Without structure, every test repeats locators and steps. When the login button's id changes, you fix 80 tests. The **Page Object Model (POM)** puts each page's locators and actions in **one class**. Tests call methods like `loginPage.loginAs(user)` and never touch locators." },
      { type: "code", lang: "java", file: "src/main/java/com/acme/pages/LoginPage.java", needs: SEL, code: java`package com.acme.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import java.time.Duration;

public class LoginPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    private final By username = By.id("username");
    private final By password = By.id("password");
    private final By submit = By.cssSelector("button[type='submit']");
    private final By flash = By.id("flash");

    public LoginPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    public LoginPage open() {
        driver.get("https://the-internet.herokuapp.com/login");
        return this;
    }

    public SecureAreaPage loginAs(String user, String pwd) {        // success → next page
        fillAndSubmit(user, pwd);
        return new SecureAreaPage(driver);
    }

    public LoginPage loginExpectingError(String user, String pwd) { // failure → same page
        fillAndSubmit(user, pwd);
        return this;
    }

    public String flashMessage() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(flash)).getText();
    }

    private void fillAndSubmit(String user, String pwd) {
        driver.findElement(username).sendKeys(user);
        driver.findElement(password).sendKeys(pwd);
        driver.findElement(submit).click();
    }
}` },
      { type: "code", lang: "java", file: "src/test/java/com/acme/tests/LoginTest.java", needs: SEL_TESTNG, code: java`@Test
public void validLogin() {
    SecureAreaPage secure = new LoginPage(driver).open().loginAs("tomsmith", "SuperSecretPassword!");
    Assert.assertTrue(secure.flashMessage().contains("You logged into a secure area!"));
}

@Test
public void wrongPassword() {
    LoginPage login = new LoginPage(driver).open().loginExpectingError("tomsmith", "nope");
    Assert.assertTrue(login.flashMessage().contains("Your password is invalid!"));
}` },
      { type: "h", text: "Rules of good page objects" },
      { type: "list", items: [
        "**Locators are private**; methods are public and named after user intent (`loginAs`, `addToCart`), not mechanics (`clickButton3`).",
        "Methods that navigate **return the next page object**, which makes test flow readable and chainable.",
        "**No assertions in page objects**: pages expose state (`flashMessage()`), tests decide what's correct.",
        "Large pages are split into **components** (header, search bar, cart drawer) reused across pages.",
        "The driver is passed in through the constructor, never stored in a static field.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What are the advantages of POM?” Maintainability (one place per locator), readability (tests read like steps), reusability, and separation of test logic from UI details. Expect the follow-up: “Should page objects contain assertions?” Generally no." },
    ],
    keyPoints: ["One class per page/component: private locators, public intention-revealing methods.", "Navigation methods return the next page object.", "Assertions stay in tests.", "Driver comes in through the constructor."],
    quiz: [
      { q: "Where should `Assert.assertEquals` usually live?", options: ["Page object", "Test class", "pom.xml", "Locator file"], answer: 1, why: "Pages provide behaviour and state; tests verify." },
      { q: "`loginAs()` succeeds and lands on the dashboard. It should return…", options: ["void", "this", "A DashboardPage object", "A String"], answer: 2, why: "Returning the next page models navigation." },
    ],
  },
  {
    slug: "pagefactory-and-findby",
    title: "PageFactory and @FindBy",
    minutes: 10,
    objectives: ["Declare elements with @FindBy and initElements", "Know how PageFactory proxies elements lazily", "Decide between PageFactory and By fields"],
    blocks: [
      { type: "p", text: "**PageFactory** is Selenium's helper for page objects: you annotate `WebElement` fields with `@FindBy`, and `PageFactory.initElements` wires them up as **lazy proxies** that find the element each time it's used." },
      { type: "code", lang: "java", needs: SEL, code: java`import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.FindBys;
import org.openqa.selenium.support.FindAll;
import org.openqa.selenium.support.PageFactory;
import org.openqa.selenium.support.CacheLookup;

public class SearchPage {
    @FindBy(id = "search")
    private WebElement searchBox;

    @FindBy(css = "button[data-testid='search-submit']")
    private WebElement searchButton;

    @FindBy(css = ".result-card")
    private List<WebElement> results;

    @FindBys({@FindBy(id = "filters"), @FindBy(tagName = "input")})    // AND: inputs inside #filters
    private List<WebElement> filterInputs;

    @FindAll({@FindBy(id = "close"), @FindBy(css = "[aria-label='Close']")})  // OR: either locator
    private WebElement closeButton;

    @CacheLookup                       // found once, then reused: only for truly static elements
    @FindBy(id = "logo")
    private WebElement logo;

    public SearchPage(WebDriver driver) {
        PageFactory.initElements(driver, this);
    }

    public int searchFor(String text) {
        searchBox.sendKeys(text);
        searchButton.click();
        return results.size();
    }
}` },
      { type: "table", head: ["", "PageFactory @FindBy", "Private By fields"], rows: [
        ["Readability", "Declarative, tidy", "Explicit"],
        ["Waiting", "No built-in explicit waits", "Easy to combine with ExpectedConditions"],
        ["Stale elements", "Proxy re-finds on use (unless @CacheLookup)", "Re-find when you choose"],
        ["Dynamic locators", "Annotations must be constants", "Build locators at runtime"],
        ["Official stance", "The Selenium team discourages it in favour of plain page objects", "Recommended"],
      ] },
      { type: "callout", tone: "tip", title: "Which should you use?", text: "Both are common in existing frameworks, so be able to read both. For new code, many teams prefer `By` fields plus explicit-wait helpers, because waits and dynamic locators are simpler. If you use PageFactory, avoid `@CacheLookup` on anything that re-renders." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“POM vs PageFactory?” POM is the design pattern; PageFactory is one optional way to implement it, using `@FindBy` and `initElements` with lazy proxies. Mention `@FindBys` (AND), `@FindAll` (OR) and `@CacheLookup`." },
    ],
    keyPoints: ["@FindBy fields + PageFactory.initElements(driver, this).", "Elements are lazy proxies, found on each use.", "@FindBys = AND, @FindAll = OR, @CacheLookup = find once.", "POM is the pattern; PageFactory is an optional implementation."],
    quiz: [
      { q: "`@FindAll` combines locators with…", options: ["AND", "OR", "XOR", "Nothing"], answer: 1, why: "Elements matching any of the locators." },
      { q: "PageFactory proxies find the element…", options: ["At construction", "Each time the field is used (unless @CacheLookup)", "Never", "Only once per suite"], answer: 1, why: "Lazy lookup on every call." },
    ],
  },
  {
    slug: "base-page-and-base-test-classes",
    title: "Base page and base test classes",
    minutes: 14,
    objectives: ["Move shared waits and actions into a BasePage", "Manage driver lifecycle in a BaseTest", "Make the driver thread-safe for parallel runs"],
    blocks: [
      { type: "h", text: "BasePage: shared behaviour" },
      { type: "code", lang: "java", file: "src/main/java/com/acme/pages/BasePage.java", needs: SEL, code: java`public abstract class BasePage {
    protected final WebDriver driver;
    protected final WebDriverWait wait;

    protected BasePage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(Config.timeoutSeconds()));
    }

    protected WebElement visible(By by) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(by));
    }

    protected void click(By by) {
        wait.until(ExpectedConditions.elementToBeClickable(by)).click();
    }

    protected void type(By by, String text) {
        WebElement el = visible(by);
        el.clear();
        el.sendKeys(text);
    }

    protected String text(By by) {
        return visible(by).getText().trim();
    }

    public String title() {
        return driver.getTitle();
    }
}` },
      { type: "h", text: "Thread-safe driver management" },
      { type: "code", lang: "java", file: "src/main/java/com/acme/utils/DriverManager.java", needs: SEL, code: java`public final class DriverManager {
    private static final ThreadLocal<WebDriver> DRIVER = new ThreadLocal<>();   // one driver per thread

    public static WebDriver get() {
        return DRIVER.get();
    }

    public static void start(String browser) {
        WebDriver driver = switch (browser.toLowerCase()) {
            case "firefox" -> new FirefoxDriver();
            case "edge" -> new EdgeDriver();
            default -> {
                ChromeOptions options = new ChromeOptions();
                if (Boolean.getBoolean("headless")) options.addArguments("--headless=new");
                yield new ChromeDriver(options);
            }
        };
        driver.manage().window().setSize(new Dimension(1440, 900));
        DRIVER.set(driver);
    }

    public static void quit() {
        if (DRIVER.get() != null) {
            DRIVER.get().quit();
            DRIVER.remove();               // avoid leaks in thread pools
        }
    }
}` },
      { type: "h", text: "BaseTest: lifecycle in one place" },
      { type: "code", lang: "java", file: "src/test/java/com/acme/tests/BaseTest.java", needs: SEL_TESTNG, code: java`public abstract class BaseTest {

    @BeforeMethod(alwaysRun = true)
    @Parameters({"browser"})
    public void setUp(@Optional("chrome") String browser) {
        DriverManager.start(System.getProperty("browser", browser));
        DriverManager.get().get(Config.baseUrl());
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown(ITestResult result) {
        if (result.getStatus() == ITestResult.FAILURE) {
            Screenshots.capture(DriverManager.get(), result.getName());
        }
        DriverManager.quit();
    }

    protected WebDriver driver() {
        return DriverManager.get();
    }
}

public class CartTest extends BaseTest {
    @Test(groups = "smoke")
    public void addSingleItem() {
        CartPage cart = new HomePage(driver()).search("mouse").addFirstResultToCart();
        Assert.assertEquals(cart.itemCount(), 1);
    }
}` },
      { type: "callout", tone: "tip", title: "Config, not constants", text: "`Config.baseUrl()` and `Config.timeoutSeconds()` read from `config.properties`, overridable with `-Denv=staging`. Switching environment or browser should never need a code change." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Explain your framework.” A strong answer follows these layers: BaseTest (lifecycle, reporting hooks) → DriverManager with ThreadLocal (parallel-safe) → BasePage (waits/helpers) → page objects and components → tests with TestNG groups and DataProviders → config per environment → CI." },
    ],
    keyPoints: ["BasePage holds wait-wrapped helpers shared by all pages.", "BaseTest owns setup/teardown, screenshots and config.", "ThreadLocal<WebDriver> gives each parallel thread its own browser; remove() after quit.", "Environment and browser come from config/-D properties."],
    quiz: [
      { q: "Why ThreadLocal<WebDriver>?", options: ["Faster startup", "Each parallel thread gets its own driver", "Required by Selenium", "Saves memory"], answer: 1, why: "A shared static driver breaks parallel runs." },
    ],
  },
];

export const seleniumInteractions: Lesson[] = applySplits(seleniumInteractionsRaw, seleniumSplits);

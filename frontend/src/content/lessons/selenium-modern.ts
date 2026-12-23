import type { Lesson } from "../types";

const java = String.raw;
const SEL = "Selenium 4 + Java 17 (Maven project)";

/** Selenium 4 features interviewers ask about. */
export const seleniumModern: Lesson[] = [
  {
    slug: "selenium-4-features-you-should-know",
    title: "Selenium 4 features you should know",
    minutes: 12,
    objectives: [
      "Explain what changed in Selenium 4 (W3C protocol, Selenium Manager)",
      "Open new tabs, screenshot elements and read DOM properties",
      "Configure browser options: insecure certificates, user agent, page load strategy",
      "Use basic authentication and DevTools features",
    ],
    blocks: [
      { type: "p", text: "Selenium 4 (2021 onwards) is what every current framework uses. Interviewers often ask “what's new in Selenium 4?”, and the answer also shows you know modern, simpler ways to do common jobs." },
      { type: "h", text: "Under the hood" },
      { type: "list", items: [
        "**W3C WebDriver protocol:** the browser drivers and Selenium speak a standard protocol directly; the old JSON Wire Protocol is gone. Fewer browser-specific quirks.",
        "**Selenium Manager** (4.6+): finds or downloads the right driver binary automatically. `new ChromeDriver()` just works, with no WebDriverManager and no System.setProperty.",
        "**Grid 4:** rewritten, runs as standalone, hub/node or fully distributed, with Docker images and a new UI.",
        "**Relative locators** (`above`, `below`, `toLeftOf`, `toRightOf`, `near`), covered in *The eight locator strategies*.",
      ] },
      { type: "h", text: "New windows and tabs" },
      { type: "code", lang: "java", needs: SEL, code: java`String original = driver.getWindowHandle();
driver.switchTo().newWindow(WindowType.TAB);      // opens AND switches to a new tab
driver.get("https://shop.example.com/help");
// … check the help page …
driver.close();
driver.switchTo().window(original);` },
      { type: "h", text: "Element screenshots" },
      { type: "code", lang: "java", needs: SEL, code: java`WebElement summary = driver.findElement(By.id("order-summary"));
File png = summary.getScreenshotAs(OutputType.FILE);
Files.copy(png.toPath(), Path.of("evidence/summary.png"), StandardCopyOption.REPLACE_EXISTING);` },
      { type: "h", text: "Attributes vs properties" },
      { type: "p", text: "`getAttribute` mixed up two different things. Selenium 4 adds precise methods:" },
      { type: "table", head: ["Method", "Returns", "Example on a typed-into input"], rows: [
        ["`getDomAttribute(\"value\")`", "The attribute written in the HTML", "the original value from the markup"],
        ["`getDomProperty(\"value\")`", "The live JavaScript property", "what the user has typed now"],
        ["`getAttribute(\"value\")`", "Property if it exists, else attribute (legacy behaviour)", "usually the typed value"],
        ["`getAccessibleName()` / `getAriaRole()`", "What assistive technology announces", "useful for accessibility checks"],
      ] },
      { type: "h", text: "Browser options" },
      { type: "code", lang: "java", needs: SEL, code: java`ChromeOptions options = new ChromeOptions();
options.addArguments("--headless=new", "--window-size=1366,768");
options.addArguments("--user-agent=QA-Arena-Tests/1.0");   // identify test traffic, or emulate a client
options.setAcceptInsecureCerts(true);                      // staging with a self-signed certificate
options.setPageLoadStrategy(PageLoadStrategy.EAGER);       // don't wait for every image to load
WebDriver driver = new ChromeDriver(options);` },
      { type: "h", text: "Basic authentication without URL tricks" },
      { type: "code", lang: "java", needs: SEL, code: java`((HasAuthentication) driver).register(UsernameAndPassword.of("qa", System.getenv("STAGING_PASS")));
driver.get("https://staging.example.com");   // the browser's auth pop-up is answered automatically` },
      { type: "h", text: "DevTools (CDP) and WebDriver BiDi" },
      { type: "p", text: "Chromium browsers expose the **Chrome DevTools Protocol**. Through `((HasDevTools) driver).getDevTools()` tests can listen to console errors, watch or block network requests, emulate geolocation or slow networks, and read performance metrics. CDP packages are tied to the browser version, so the standard replacement, **WebDriver BiDi**, is being added to Selenium step by step and works across browsers." },
      { type: "callout", tone: "interview", title: "“What's new in Selenium 4?” in 20 seconds", text: "W3C protocol by default, Selenium Manager for drivers, relative locators, newWindow for tabs, element screenshots, getDomProperty/getDomAttribute, a rebuilt Grid 4, and DevTools/BiDi access for network and console." },
    ],
    keyPoints: [
      "Selenium 4 speaks the W3C protocol; Selenium Manager handles drivers automatically.",
      "switchTo().newWindow(WindowType.TAB) opens and switches in one step.",
      "WebElement.getScreenshotAs captures one element; getDomProperty reads live values.",
      "ChromeOptions control headless mode, user agent, insecure certificates and page load strategy.",
      "HasAuthentication answers basic-auth pop-ups; DevTools/BiDi reach network and console.",
    ],
    quiz: [
      { q: "In Selenium 4.6+, how is the ChromeDriver binary usually found?", options: ["System.setProperty is mandatory", "Selenium Manager finds or downloads it automatically", "It's bundled inside Chrome", "Grid must be running"], answer: 1, why: "Selenium Manager resolves the driver when none is configured." },
      { q: "Which returns what the user has just typed into an input?", options: ["getDomAttribute(\"value\")", "getDomProperty(\"value\")", "getTagName()", "getCssValue(\"value\")"], answer: 1, why: "The DOM property holds the live value; the attribute keeps the markup's value." },
      { q: "A staging site uses a self-signed certificate. Which option lets tests continue?", options: ["setPageLoadStrategy", "setAcceptInsecureCerts(true)", "--incognito", "addExtensions"], answer: 1, why: "It tells the browser to accept invalid certificates for this session." },
    ],
  },
];

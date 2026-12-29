import type { Lesson } from "../types";

// Framework Development course, modules 1–2: what a framework is, then a Java + Selenium + TestNG framework built step by step.
// Selenium code is marked `needs`; plain-Java building blocks (config, ThreadLocal, CSV data, keyword engine) are run by the checker.
const java = String.raw;
const SEL = "Selenium 4 + TestNG + Java 17 (Maven project)";

export const frameworkJava: Lesson[] = [
  {
    slug: "what-a-test-automation-framework-is",
    title: "What a test automation framework is",
    minutes: 9,
    objectives: ["Say what a framework is in one sentence", "List the problems a framework solves", "Tell a framework apart from a tool or a library"],
    blocks: [
      { type: "p", text: "Selenium, Playwright, Appium and Rest Assured are **tools**: they drive a browser, an app or an API. A **test automation framework** is the structure *you* build around those tools so that hundreds of tests stay easy to write, read, run and fix." },
      { type: "p", text: "Think of the tool as an engine and the framework as the rest of the car: steering (configuration), seats (a place for each kind of code), dashboard (reports), and a service manual (conventions everyone follows)." },
      { type: "h", text: "What goes wrong without one" },
      { type: "table", head: ["Problem", "What it looks like", "What the framework adds"], rows: [
        ["Duplicated code", "The same login steps copied into 40 tests", "Page objects and reusable steps"],
        ["Hard-coded values", "URLs and passwords inside test methods", "Config files per environment, secrets from env vars"],
        ["Brittle locators", "One UI change breaks 60 tests", "Locators defined once, in one class"],
        ["Flaky timing", "`Thread.sleep(5000)` everywhere", "One wait helper used by every action"],
        ["No evidence", "\"It failed on CI\" with nothing to look at", "Screenshots, logs and reports on failure"],
        ["Slow runs", "Two hours, one test at a time", "Parallel runs with one browser per thread"],
      ] },
      { type: "h", text: "The parts almost every framework has" },
      { type: "list", items: [
        "**Configuration**: which environment, browser, timeouts and URLs to use.",
        "**Driver management**: create, configure and close the browser or device.",
        "**Page or screen objects**: locators and user actions, one class per page.",
        "**Test data**: files, builders or API calls that create what a test needs.",
        "**Utilities**: waits, screenshots, dates, random data, file helpers.",
        "**Tests**: the scenarios and their assertions, nothing else.",
        "**Reporting and logging**: what happened, with evidence.",
        "**Execution**: suites, tags, parallel runs and CI.",
      ] },
      { type: "callout", tone: "tip", title: "Build it in layers", text: "You don't need everything on day one. Start with config, a driver manager and one page object. Add data, reports and parallel runs as the suite grows. Each lesson in this course adds one layer." },
      { type: "callout", tone: "interview", title: "One-sentence answer", text: "“A framework is a set of conventions, structure and shared code around tools like Selenium or pytest, so tests are quick to write, easy to maintain, configurable per environment and produce useful reports.”" },
    ],
    keyPoints: ["Tools drive the app; a framework organises the tests around the tool.", "It removes duplication, hard-coding, brittle locators and blind failures.", "Typical parts: config, drivers, pages, data, utilities, tests, reports, execution.", "Grow it one layer at a time."],
    quiz: [
      { q: "Which of these is a framework concern rather than a tool feature?", options: ["Clicking a button", "Where locators live and how environments are switched", "Sending an HTTP request", "Launching Chrome"], answer: 1, why: "Tools perform actions; the framework decides structure and configuration." },
      { q: "A login flow is copied into 40 tests. What framework piece fixes that?", options: ["A bigger timeout", "A page object or reusable step", "A new browser", "More assertions"], answer: 1, why: "Put the flow in one place and call it." },
    ],
  },
  {
    slug: "framework-types-linear-to-hybrid",
    title: "Framework types: linear to hybrid",
    minutes: 12,
    objectives: ["Describe linear, modular, data-driven, keyword-driven, BDD and hybrid frameworks", "Pick a type for a given team", "Explain why most real frameworks are hybrid"],
    blocks: [
      { type: "p", text: "Framework “types” describe **where the test logic, the test data and the test steps live**. Each type fixes a weakness of the one before it." },
      { type: "table", head: ["Type", "Idea", "Strength", "Weakness"], rows: [
        ["Linear (record and playback)", "One script, top to bottom", "Fast to start", "Copy-paste everywhere, breaks easily"],
        ["Modular", "Split the app into reusable modules (login, search, cart)", "Reuse", "Data still inside the code"],
        ["Data-driven", "Same steps, many rows of data from CSV, JSON, Excel or a database", "Wide coverage cheaply", "Steps still need a coder"],
        ["Keyword-driven", "Steps written as keywords in a table (Open, Type, Click, Verify)", "Non-coders can write tests", "Needs a keyword engine and careful design"],
        ["BDD", "Behaviour written in Gherkin (Given–When–Then), glued to code", "Shared language with business", "Extra layer to maintain"],
        ["Hybrid", "A mix: POM + data-driven + keywords or BDD + utilities", "Fits real teams", "Needs discipline to stay tidy"],
      ] },
      { type: "h", text: "The same test, three ways" },
      { type: "code", lang: "text", caption: "Linear: everything in the test", code: "open https://shop.example.com/login\ntype 'priya@example.com' into #email\ntype 'Secret123!' into #password\nclick #login\ncheck heading is 'Welcome, Priya'" },
      { type: "code", lang: "text", caption: "Data-driven: steps once, data in a file", code: "users.csv\nemail,password,expected\npriya@example.com,Secret123!,Welcome, Priya\npriya@example.com,wrong,Invalid email or password\n,Secret123!,Email is required" },
      { type: "code", lang: "text", caption: "Keyword-driven: steps as data", code: "| Keyword     | Target    | Value              |\n| OpenPage    | login     |                    |\n| TypeText    | email     | priya@example.com  |\n| TypeText    | password  | Secret123!         |\n| Click       | login     |                    |\n| VerifyText  | heading   | Welcome, Priya     |" },
      { type: "h", text: "Which one should you build?" },
      { type: "list", items: [
        "**Coders write every test** → hybrid with **POM + data-driven** (the most common answer).",
        "**Business analysts read or write scenarios** → hybrid with a **BDD** layer (Cucumber, pytest-bdd, behave).",
        "**Manual testers write automated tests without coding** → **keyword-driven**, often with **Robot Framework**.",
      ] },
      { type: "callout", tone: "interview", title: "“Which framework have you used?”", text: "Almost always say **hybrid**, then name the parts: “Page Object Model for the UI, data-driven tests with TestNG DataProviders and JSON files, a Cucumber layer for the business-facing suites, plus config, reporting and CI.”" },
    ],
    keyPoints: ["Types differ in where logic, data and steps live.", "Data-driven separates data; keyword-driven separates steps; BDD separates behaviour.", "Real projects are hybrid: POM + data-driven + (BDD or keywords) + utilities.", "Choose by who writes and reads the tests."],
    quiz: [
      { q: "The same login steps run with 20 rows from a CSV file. Which type is that?", options: ["Linear", "Data-driven", "Keyword-driven", "Record and playback"], answer: 1, why: "One set of steps, many data rows." },
      { q: "Manual testers want to build tests from a table of actions without writing code. What fits best?", options: ["Linear scripts", "Keyword-driven (for example Robot Framework)", "Unit tests", "Load tests"], answer: 1, why: "Keywords turn actions into readable building blocks." },
    ],
  },
  {
    slug: "choosing-your-stack-java-or-python",
    title: "Choosing your stack: Java or Python",
    minutes: 8,
    objectives: ["Map each framework layer to Java and Python tools", "Choose a stack for a team", "Name the build, runner and report tools on each side"],
    blocks: [
      { type: "p", text: "Both languages build excellent frameworks. The right one is usually the language **the developers and testers on your team already use**, because they'll review and fix the tests too." },
      { type: "table", head: ["Layer", "Java", "Python"], rows: [
        ["Build and dependencies", "Maven (pom.xml) or Gradle", "pip + requirements.txt or pyproject.toml, venv"],
        ["Test runner", "TestNG or JUnit 5", "pytest"],
        ["Web UI", "Selenium WebDriver, Playwright for Java", "Selenium, Playwright for Python"],
        ["API", "Rest Assured", "requests (or httpx)"],
        ["Mobile", "Appium java-client", "Appium-Python-Client"],
        ["BDD", "Cucumber-JVM", "pytest-bdd, behave"],
        ["Keyword-driven", "Custom engine", "Robot Framework (written in Python)"],
        ["Data", "Jackson/Gson (JSON), OpenCSV, Apache POI (Excel)", "json, csv, openpyxl"],
        ["Logging", "Log4j2 or SLF4J + Logback", "logging module"],
        ["Reports", "Allure, ExtentReports", "Allure, pytest-html"],
        ["Parallel", "TestNG parallel + ThreadLocal driver", "pytest-xdist"],
      ] },
      { type: "callout", tone: "tip", title: "In this course", text: "Module 2 builds the Java version and module 3 the Python version of the same framework, layer by layer, so you can compare them side by side. Robot Framework (module 5) is Python-based but needs almost no code to use." },
      { type: "callout", tone: "interview", title: "Why did you choose this stack?", text: "Give a team reason, not a language war: “The services are Java, so developers can review our tests and we share the build tooling” or “The team knows Python, pytest fixtures keep setup short, and Robot Framework lets manual testers contribute.”" },
    ],
    keyPoints: ["Pick the language your team already uses.", "Java: Maven, TestNG/JUnit, Selenium, Rest Assured, Cucumber, Allure.", "Python: pip/venv, pytest, Selenium/Playwright, requests, pytest-bdd/behave, Robot Framework.", "Every layer has an equivalent on both sides."],
    quiz: [
      { q: "What is the Python equivalent of TestNG in a framework?", options: ["requests", "pytest", "behave", "openpyxl"], answer: 1, why: "pytest is the runner: discovery, fixtures, parametrize, markers." },
      { q: "Which Java tool manages dependencies in a pom.xml?", options: ["Gradle", "Maven", "Ant", "npm"], answer: 1, why: "Maven reads pom.xml; Gradle uses build.gradle." },
    ],
  },

  /* ─────────────── Module 2: Java framework ─────────────── */
  {
    slug: "java-project-setup-maven-folders-and-dependencies",
    title: "Java project setup: Maven, folders and dependencies",
    minutes: 12,
    objectives: ["Create the Maven project layout", "Add Selenium, TestNG and reporting dependencies", "Run tests with Maven and choose a suite file"],
    blocks: [
      { type: "p", text: "Start with an empty Maven project. Maven gives you a standard folder layout, downloads libraries listed in `pom.xml`, and runs tests with `mvn test`. Framework code goes in `src/main/java`; tests and test resources go in `src/test`." },
      { type: "code", lang: "text", caption: "Folder layout we'll fill in during this module", code: "shop-tests/\n├── pom.xml\n├── testng.xml                       which tests to run\n└── src/\n    ├── main/java/com/shop/\n    │   ├── config/     Config.java\n    │   ├── driver/     DriverFactory.java, DriverManager.java\n    │   ├── pages/      BasePage.java, LoginPage.java, HomePage.java\n    │   ├── data/       CsvData.java\n    │   ├── keywords/   KeywordEngine.java\n    │   └── utils/      Screenshots.java\n    └── test/\n        ├── java/com/shop/\n        │   ├── base/       BaseTest.java\n        │   ├── listeners/  TestListener.java, RetryAnalyzer.java\n        │   └── tests/      LoginTest.java\n        └── resources/\n            ├── config/     qa.properties, staging.properties\n            └── testdata/   login.csv" },
      { type: "code", lang: "xml", caption: "pom.xml (the important parts)", needs: "Maven", code: java`<project>
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.shop</groupId>
  <artifactId>shop-tests</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>17</maven.compiler.release>
    <selenium.version>4.21.0</selenium.version>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.seleniumhq.selenium</groupId>
      <artifactId>selenium-java</artifactId>
      <version>${"$"}{selenium.version}</version>
    </dependency>
    <dependency>
      <groupId>org.testng</groupId>
      <artifactId>testng</artifactId>
      <version>7.10.2</version>
    </dependency>
    <dependency>
      <groupId>com.fasterxml.jackson.core</groupId>
      <artifactId>jackson-databind</artifactId>
      <version>2.17.1</version>
    </dependency>
    <dependency>
      <groupId>io.qameta.allure</groupId>
      <artifactId>allure-testng</artifactId>
      <version>2.27.0</version>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.2.5</version>
        <configuration>
          <suiteXmlFiles>
            <suiteXmlFile>${"$"}{suite}</suiteXmlFile>
          </suiteXmlFiles>
        </configuration>
      </plugin>
    </plugins>
  </build>
</project>` },
      { type: "p", text: "Selenium 4.6+ downloads the right browser driver itself (Selenium Manager), so you don't need WebDriverManager or a chromedriver file in the project." },
      { type: "code", lang: "xml", caption: "testng.xml: which classes run, and how", needs: "TestNG", code: java`<!DOCTYPE suite SYSTEM "https://testng.org/testng-1.0.dtd">
<suite name="Regression" parallel="methods" thread-count="4">
  <listeners>
    <listener class-name="com.shop.listeners.TestListener"/>
  </listeners>
  <test name="Login">
    <classes>
      <class name="com.shop.tests.LoginTest"/>
    </classes>
  </test>
</suite>` },
      { type: "code", lang: "bash", caption: "Running it", code: "mvn test -Dsuite=testng.xml                 # the whole suite\nmvn test -Dsuite=testng.xml -Denv=staging   # another environment (next lesson)\nmvn test -Dtest=LoginTest                   # one class while debugging" },
      { type: "callout", tone: "tip", title: "Pin your versions", text: "Put library versions in `<properties>` and update them on purpose. A framework that silently picks up a new major version on Monday morning is a framework that breaks on Monday morning." },
    ],
    keyPoints: ["Maven layout: framework code in src/main/java, tests and resources in src/test.", "pom.xml lists Selenium, TestNG, Jackson and Allure; Surefire runs the suite file.", "testng.xml chooses classes, listeners and parallel settings.", "Selenium Manager handles browser drivers in Selenium 4.6+."],
    quiz: [
      { q: "Where do config and test-data files usually go in a Maven test project?", options: ["src/main/java", "src/test/resources", "target/", "The project root"], answer: 1, why: "Resources are copied to the test classpath from src/test/resources." },
      { q: "What does the Surefire plugin do?", options: ["Downloads browsers", "Runs the tests during `mvn test`", "Writes Allure reports", "Formats code"], answer: 1, why: "Surefire is Maven's test runner plugin." },
    ],
  },
  {
    slug: "java-config-and-environments",
    title: "Java config and environments",
    minutes: 11,
    objectives: ["Load settings from a properties file per environment", "Let command-line values override the file", "Keep secrets out of the repository"],
    blocks: [
      { type: "p", text: "Tests should never contain URLs, browsers or timeouts. Put them in one properties file per environment and read them through a small `Config` class. A system property (`-Dkey=value`) overrides the file, so CI can change the browser without editing anything." },
      { type: "code", lang: "text", caption: "src/test/resources/config/staging.properties", code: "baseUrl=https://staging.shop.example.com\nbrowser=chrome\ntimeout=15\nheadless=true" },
      { type: "p", text: "Here's the whole idea in one runnable file. In a real project `FILES` is replaced by reading the `.properties` file from the classpath; everything else stays the same." },
      { type: "code", lang: "java", code: java`import java.io.IOException;
import java.io.StringReader;
import java.util.Map;
import java.util.Properties;

public class Main {
    public static void main(String[] args) throws IOException {
        System.setProperty("browser", "firefox");   // same as: mvn test -Dbrowser=firefox
        Config cfg = Config.load("staging");
        System.out.println(cfg.get("baseUrl"));
        System.out.println(cfg.get("browser"));
        System.out.println(cfg.getInt("timeout"));
    }
}

final class Config {
    // Real project: getClass().getResourceAsStream("/config/" + env + ".properties")
    private static final Map<String, String> FILES = Map.of(
        "qa", "baseUrl=https://qa.shop.example.com\nbrowser=chrome\ntimeout=10\n",
        "staging", "baseUrl=https://staging.shop.example.com\nbrowser=chrome\ntimeout=15\n");

    private final Properties props = new Properties();

    private Config() {}

    static Config load(String env) throws IOException {
        String text = FILES.get(env);
        if (text == null) throw new IllegalArgumentException("Unknown environment: " + env);
        Config c = new Config();
        c.props.load(new StringReader(text));
        return c;
    }

    String get(String key) {
        String override = System.getProperty(key);          // -Dkey=value wins over the file
        if (override != null) return override;
        String value = props.getProperty(key);
        if (value == null) throw new IllegalStateException("Missing config key: " + key);
        return value;
    }

    int getInt(String key) { return Integer.parseInt(get(key)); }
}` },
      { type: "code", lang: "text", caption: "Output", code: "https://staging.shop.example.com\nfirefox\n15" },
      { type: "h", text: "Choosing the environment" },
      { type: "p", text: "Read the environment name once, with a safe default: `String env = System.getProperty(\"env\", \"qa\");`. Load the config once per run (a Singleton is fine here, because config never changes during the run) and share it." },
      { type: "h", text: "Secrets" },
      { type: "list", items: [
        "Never commit passwords or API keys in properties files.",
        "Read them from environment variables: `System.getenv(\"SHOP_ADMIN_PASSWORD\")`, set by CI from its secret store.",
        "Fail fast with a clear message if a required secret is missing, instead of a confusing login failure later.",
      ] },
      { type: "callout", tone: "warn", title: "Fail loudly on typos", text: "Returning `null` for a missing key turns a typo like `baseURL` into a NullPointerException deep inside a page object. Throwing “Missing config key: baseURL” saves an hour of debugging." },
    ],
    keyPoints: ["One properties file per environment; tests read through a Config class.", "-Dkey=value overrides the file, so CI can switch browser or env.", "Secrets come from environment variables, never the repository.", "Missing keys should fail with a clear message."],
    quiz: [
      { q: "CI must run the same suite on Firefox without editing files. How?", options: ["Change the default in the code", "Pass -Dbrowser=firefox and let it override the file", "Copy the suite", "Use Thread.sleep"], answer: 1, why: "System properties override config values." },
      { q: "Where should the admin password for staging come from?", options: ["staging.properties in Git", "An environment variable set from CI secrets", "A constant in BaseTest", "The test name"], answer: 1, why: "Secrets stay out of the repository." },
    ],
  },
  {
    slug: "java-driver-factory-and-threadlocal",
    title: "Java driver factory and ThreadLocal",
    minutes: 13,
    objectives: ["Create browsers in one factory class", "Give each parallel thread its own driver with ThreadLocal", "Start and quit drivers in BaseTest"],
    blocks: [
      { type: "p", text: "Two classes manage browsers. **DriverFactory** decides *which* browser to build (Chrome, Firefox, headless, local or Selenium Grid) from config. **DriverManager** stores the driver for the **current thread**, so parallel tests never share a browser." },
      { type: "code", lang: "java", caption: "DriverFactory.java", needs: SEL, code: java`public final class DriverFactory {
    private DriverFactory() {}

    public static WebDriver create(Config cfg) {
        String browser = cfg.get("browser");
        boolean headless = Boolean.parseBoolean(cfg.get("headless"));
        WebDriver driver = switch (browser) {
            case "chrome" -> {
                ChromeOptions o = new ChromeOptions();
                if (headless) o.addArguments("--headless=new");
                yield new ChromeDriver(o);
            }
            case "firefox" -> {
                FirefoxOptions o = new FirefoxOptions();
                if (headless) o.addArguments("-headless");
                yield new FirefoxDriver(o);
            }
            default -> throw new IllegalArgumentException("Unsupported browser: " + browser);
        };
        driver.manage().window().setSize(new Dimension(1366, 900));
        return driver;
    }
}` },
      { type: "code", lang: "java", caption: "DriverManager.java", needs: SEL, code: java`public final class DriverManager {
    private static final ThreadLocal<WebDriver> DRIVER = new ThreadLocal<>();

    private DriverManager() {}

    public static void start(Config cfg) { DRIVER.set(DriverFactory.create(cfg)); }

    public static WebDriver get() {
        WebDriver d = DRIVER.get();
        if (d == null) throw new IllegalStateException("No driver for this thread. Did BaseTest start one?");
        return d;
    }

    public static void quit() {
        WebDriver d = DRIVER.get();
        if (d != null) d.quit();
        DRIVER.remove();          // avoid leaks when threads are reused
    }
}` },
      { type: "code", lang: "java", caption: "BaseTest.java", needs: SEL, code: java`public abstract class BaseTest {
    protected static final Config CFG = Config.load(System.getProperty("env", "qa"));

    @BeforeMethod(alwaysRun = true)
    public void startBrowser() {
        DriverManager.start(CFG);
        DriverManager.get().get(CFG.get("baseUrl"));
    }

    @AfterMethod(alwaysRun = true)
    public void closeBrowser() { DriverManager.quit(); }
}` },
      { type: "h", text: "See ThreadLocal work (runs without a browser)" },
      { type: "p", text: "Two “tests” run on two threads. Each asks DriverManager for its driver and gets its own, because ThreadLocal keeps one value per thread." },
      { type: "code", lang: "java", code: java`import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;

public class Main {
    static final Map<String, String> USED = new ConcurrentHashMap<>();

    public static void main(String[] args) throws InterruptedException {
        Thread a = new Thread(() -> runTest("loginTest"), "worker-1");
        Thread b = new Thread(() -> runTest("searchTest"), "worker-2");
        a.start(); b.start();
        a.join(); b.join();
        new TreeMap<>(USED).forEach((test, driver) -> System.out.println(test + " used " + driver));
        System.out.println("drivers left open: " + FakeDriverManager.open());
    }

    static void runTest(String name) {
        FakeDriverManager.start();
        try {
            USED.put(name, FakeDriverManager.get());
        } finally {
            FakeDriverManager.quit();
        }
    }
}

final class FakeDriverManager {
    private static final ThreadLocal<String> DRIVER = new ThreadLocal<>();
    private static final Map<String, Boolean> OPEN = new ConcurrentHashMap<>();

    static void start() {
        String d = "browser of " + Thread.currentThread().getName();
        DRIVER.set(d);
        OPEN.put(d, true);
    }
    static String get() { return DRIVER.get(); }
    static void quit() { OPEN.remove(DRIVER.get()); DRIVER.remove(); }
    static int open() { return OPEN.size(); }
}` },
      { type: "code", lang: "text", caption: "Output", code: "loginTest used browser of worker-1\nsearchTest used browser of worker-2\ndrivers left open: 0" },
      { type: "callout", tone: "warn", title: "The static driver trap", text: "`public static WebDriver driver;` works with one thread and fails randomly with four: tests close or navigate each other's browser. If a framework has a static driver field, parallel runs are the first thing to break." },
      { type: "callout", tone: "interview", title: "Why ThreadLocal?", text: "“TestNG runs methods on several threads. ThreadLocal gives each thread its own WebDriver, so parallel tests don't share a browser, and remove() in teardown stops leaks when threads are reused.”" },
    ],
    keyPoints: ["DriverFactory builds the browser from config; DriverManager stores it per thread.", "ThreadLocal = one driver per thread, required for parallel runs.", "BaseTest starts the driver before each test and quits it after (alwaysRun = true).", "Call remove() after quit to avoid leaks."],
    quiz: [
      { q: "Why is a plain static WebDriver a problem in parallel runs?", options: ["It's slower", "All threads share one browser and interfere", "Static fields can't hold objects", "TestNG forbids it"], answer: 1, why: "One shared browser for every thread means tests step on each other." },
      { q: "What should teardown call after driver.quit() when using ThreadLocal?", options: ["DRIVER.set(null) only", "DRIVER.remove()", "System.gc()", "Nothing"], answer: 1, why: "remove() clears the thread's value so pooled threads don't keep stale drivers." },
    ],
  },
  {
    slug: "java-page-objects-with-a-basepage",
    title: "Java page objects with a BasePage",
    minutes: 13,
    objectives: ["Write a BasePage with waiting helpers", "Write page classes that return the next page", "Keep assertions in tests, not pages"],
    blocks: [
      { type: "p", text: "Each page class holds **locators** and **actions** for one page. Common actions (click, type, read text) live in a **BasePage** that waits before every action. That single wait helper is what removes most flakiness." },
      { type: "code", lang: "java", caption: "BasePage.java", needs: SEL, code: java`public abstract class BasePage {
    protected final WebDriver driver;
    private final WebDriverWait wait;

    protected BasePage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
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

    protected String text(By by) { return visible(by).getText(); }
}` },
      { type: "code", lang: "java", caption: "LoginPage.java and HomePage.java", needs: SEL, code: java`public class LoginPage extends BasePage {
    private final By email = By.id("email");
    private final By password = By.id("password");
    private final By submit = By.cssSelector("button[type='submit']");
    private final By error = By.cssSelector("[role='alert']");

    public LoginPage(WebDriver driver) { super(driver); }

    public HomePage loginAs(String user, String pass) {
        type(email, user);
        type(password, pass);
        click(submit);
        return new HomePage(driver);           // the page you land on
    }

    public LoginPage loginExpectingError(String user, String pass) {
        type(email, user);
        type(password, pass);
        click(submit);
        return this;                            // you stay on the login page
    }

    public String errorMessage() { return text(error); }
}

public class HomePage extends BasePage {
    private final By heading = By.tagName("h1");

    public HomePage(WebDriver driver) { super(driver); }

    public String heading() { return text(heading); }
}` },
      { type: "code", lang: "java", caption: "LoginTest.java: tests read like the user's journey", needs: SEL, code: java`public class LoginTest extends BaseTest {

    @Test(groups = "smoke")
    public void validUserSeesWelcome() {
        HomePage home = new LoginPage(DriverManager.get()).loginAs("priya@example.com", "Secret123!");
        Assert.assertEquals(home.heading(), "Welcome, Priya");
    }

    @Test
    public void wrongPasswordShowsError() {
        LoginPage login = new LoginPage(DriverManager.get()).loginExpectingError("priya@example.com", "wrong");
        Assert.assertEquals(login.errorMessage(), "Invalid email or password");
    }
}` },
      { type: "h", text: "Rules that keep page objects healthy" },
      { type: "list", items: [
        "Locators are `private`; tests call actions, never `findElement`.",
        "Actions return the next page object (fluent style), or `this` if you stay.",
        "Pages return data (`errorMessage()`); **tests** decide pass or fail with assertions.",
        "Shared widgets (header, cart drawer, date picker) become **component** classes used by several pages.",
        "Prefer stable locators: `id`, `data-testid`, accessible names. Avoid long absolute XPath.",
      ] },
      { type: "callout", tone: "interview", title: "PageFactory?", text: "`@FindBy` with PageFactory still works but adds little and can hide stale elements. Many teams now use plain `By` fields like above. Say you know both and prefer `By` with explicit waits." },
    ],
    keyPoints: ["BasePage wraps waits, so every action waits the same way.", "Pages hold private locators and actions and return the next page.", "Assertions belong in tests.", "Components for shared widgets; stable locators first."],
    quiz: [
      { q: "Where should `Assert.assertEquals(home.heading(), \"Welcome, Priya\")` live?", options: ["In HomePage", "In the test", "In BasePage", "In testng.xml"], answer: 1, why: "Pages expose data; tests decide pass or fail." },
      { q: "What should `loginAs(...)` return after a successful login?", options: ["void", "The HomePage object", "A boolean", "The WebDriver"], answer: 1, why: "Returning the next page makes flows readable and type-checked." },
    ],
  },
  {
    slug: "java-data-driven-tests-dataprovider-json-and-csv",
    title: "Java data-driven tests: DataProvider, JSON and CSV",
    minutes: 12,
    objectives: ["Feed one test many rows with a TestNG DataProvider", "Read test data from CSV and JSON", "Keep data files readable and unique"],
    blocks: [
      { type: "p", text: "A **DataProvider** returns rows (`Object[][]`); TestNG runs the test once per row and shows each row in the report. The data usually comes from a file in `src/test/resources/testdata`." },
      { type: "code", lang: "text", caption: "testdata/login.csv", code: "email,password,expected\npriya@example.com,Secret123!,Welcome, Priya\npriya@example.com,wrong,Invalid email or password\n,Secret123!,Email is required" },
      { type: "p", text: "Notice the comma inside `Welcome, Priya`. A naive `split(\",\")` would break that row, so the reader below joins any extra columns back into the last field. (In a real project, use a CSV library such as OpenCSV, which handles quotes properly.)" },
      { type: "code", lang: "java", code: java`import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    static final String CSV = """
        email,password,expected
        priya@example.com,Secret123!,Welcome, Priya
        priya@example.com,wrong,Invalid email or password
        ,Secret123!,Email is required
        """;

    public static void main(String[] args) {
        Object[][] rows = CsvData.rows(CSV);
        System.out.println(rows.length + " rows");
        for (Object[] row : rows) System.out.println(Arrays.toString(row));
    }
}

final class CsvData {
    /** Header line skipped; extra commas belong to the last column. */
    static Object[][] rows(String csv) {
        String[] lines = csv.strip().split("\n");
        int columns = lines[0].split(",").length;
        List<Object[]> out = new ArrayList<>();
        for (int i = 1; i < lines.length; i++) {
            out.add(lines[i].split(",", columns));   // limit keeps "Welcome, Priya" together
        }
        return out.toArray(new Object[0][]);
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "3 rows\n[priya@example.com, Secret123!, Welcome, Priya]\n[priya@example.com, wrong, Invalid email or password]\n[, Secret123!, Email is required]" },
      { type: "code", lang: "java", caption: "Plugging it into TestNG", needs: SEL, code: java`public class LoginDataTest extends BaseTest {

    @DataProvider(name = "logins")
    public Object[][] logins() throws IOException {
        String csv = Files.readString(Path.of("src/test/resources/testdata/login.csv"));
        return CsvData.rows(csv);
    }

    @Test(dataProvider = "logins")
    public void loginShowsExpectedMessage(String email, String password, String expected) {
        LoginPage page = new LoginPage(DriverManager.get());
        page.loginExpectingError(email, password);
        Assert.assertTrue(DriverManager.get().getPageSource().contains(expected),
            "Expected to see: " + expected);
    }
}` },
      { type: "h", text: "JSON for structured data" },
      { type: "p", text: "When a row has nested data (a user with an address and two cards), JSON reads better than CSV. Map it to a small class with Jackson: `new ObjectMapper().readValue(file, User[].class)`, then return one `Object[]{user}` per element from the DataProvider." },
      { type: "callout", tone: "tip", title: "Excel?", text: "Apache POI reads `.xlsx` files and some teams like Excel because business users edit it. It's slower and merges badly in Git. Prefer CSV or JSON unless non-technical people maintain the data." },
      { type: "callout", tone: "interview", title: "Parallel DataProvider", text: "`@DataProvider(parallel = true)` runs rows on several threads; it only works safely because DriverManager is ThreadLocal. The thread count comes from `data-provider-thread-count` in testng.xml." },
    ],
    keyPoints: ["A DataProvider returns Object[][]; each row is one test run.", "Keep data in testdata files: CSV for flat rows, JSON for nested objects.", "Parse carefully (commas inside values) or use a library.", "parallel = true needs a thread-safe driver."],
    quiz: [
      { q: "What does a TestNG DataProvider return?", options: ["A List<String>", "Object[][] where each inner array is one run's arguments", "A Map of results", "A WebDriver"], answer: 1, why: "Each row becomes the parameters of one invocation." },
      { q: "Your test data has users with nested addresses and payment cards. Which format fits best?", options: ["CSV", "JSON", "A properties file", "Hard-coded strings"], answer: 1, why: "JSON represents nested structures naturally." },
    ],
  },
  {
    slug: "java-keyword-driven-layer",
    title: "Java keyword-driven layer",
    minutes: 12,
    objectives: ["Represent test steps as keyword rows", "Build a small keyword engine that dispatches each row", "Report which step failed"],
    blocks: [
      { type: "p", text: "In a keyword-driven framework, a test is **data**: a list of rows such as `TypeText | email | priya@example.com`. A **keyword engine** reads each row and calls the matching method. Testers can then write new tests in a spreadsheet without writing Java." },
      { type: "p", text: "The engine below runs against a tiny fake app (a map of fields), so you can see the mechanics without a browser. In a real framework each keyword calls page or driver code instead." },
      { type: "code", lang: "java", code: java`import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.BiConsumer;

public class Main {
    public static void main(String[] args) {
        List<String[]> test = List.of(
            new String[]{"OpenPage", "login", ""},
            new String[]{"TypeText", "email", "priya@example.com"},
            new String[]{"TypeText", "password", "Secret123!"},
            new String[]{"Click", "login", ""},
            new String[]{"VerifyText", "heading", "Welcome, Priya"},
            new String[]{"VerifyText", "cartCount", "3"});
        boolean passed = new KeywordEngine(new FakeApp()).run(test);
        System.out.println(passed ? "TEST PASSED" : "TEST FAILED");
    }
}

final class FakeApp {
    final Map<String, String> fields = new HashMap<>();
    String page = "";
}

final class KeywordEngine {
    private final Map<String, BiConsumer<String, String>> keywords = new HashMap<>();
    private final FakeApp app;

    KeywordEngine(FakeApp app) {
        this.app = app;
        keywords.put("OpenPage", (target, value) -> app.page = target);
        keywords.put("TypeText", (target, value) -> app.fields.put(target, value));
        keywords.put("Click", (target, value) -> {
            if (target.equals("login") && "Secret123!".equals(app.fields.get("password"))) {
                app.page = "home";
                app.fields.put("heading", "Welcome, Priya");
                app.fields.put("cartCount", "2");
            }
        });
        keywords.put("VerifyText", (target, value) -> {
            String actual = app.fields.get(target);
            if (!value.equals(actual)) throw new AssertionError(target + ": expected '" + value + "' but was '" + actual + "'");
        });
    }

    boolean run(List<String[]> steps) {
        int n = 0;
        for (String[] s : steps) {
            n++;
            BiConsumer<String, String> action = keywords.get(s[0]);
            if (action == null) { System.out.println("step " + n + " FAIL unknown keyword " + s[0]); return false; }
            try {
                action.accept(s[1], s[2]);
                System.out.println("step " + n + " PASS " + s[0] + " " + s[1]);
            } catch (AssertionError e) {
                System.out.println("step " + n + " FAIL " + e.getMessage());
                return false;
            }
        }
        return true;
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "step 1 PASS OpenPage login\nstep 2 PASS TypeText email\nstep 3 PASS TypeText password\nstep 4 PASS Click login\nstep 5 PASS VerifyText heading\nstep 6 FAIL cartCount: expected '3' but was '2'\nTEST FAILED" },
      { type: "h", text: "Making it real" },
      { type: "list", items: [
        "Read the rows from CSV or Excel instead of `List.of(...)`.",
        "`target` names map to locators in an object repository (a properties or JSON file: `email=id:email`).",
        "Each keyword calls BasePage helpers, so waits and screenshots still apply.",
        "Keep keywords **business-level** where you can (`LoginAs`, `AddToCart`) as well as low-level ones; long tables of clicks are hard to read.",
      ] },
      { type: "callout", tone: "tip", title: "Don't build this from scratch if you're in Python", text: "Robot Framework is a mature keyword-driven framework. Module 5 covers it. A custom engine like this makes most sense in Java teams that want a light keyword layer on top of their page objects." },
      { type: "callout", tone: "interview", title: "Explaining keyword-driven", text: "“Tests are tables of keyword, target and value. An engine maps each keyword to a method, looks up the target's locator in an object repository, and reports the failing step. It lets non-coders compose tests from tested building blocks.”" },
    ],
    keyPoints: ["Keyword-driven tests are rows: keyword, target, value.", "An engine maps keywords to methods and stops at the first failing step.", "Targets resolve to locators through an object repository.", "Prefer business-level keywords for readability."],
    quiz: [
      { q: "In keyword-driven testing, what does the engine do with the row `TypeText | email | priya@example.com`?", options: ["Ignores it", "Finds the TypeText method and calls it with target email and the value", "Compiles it to Java", "Sends it to the API"], answer: 1, why: "The engine dispatches each keyword to its implementation." },
      { q: "Where do targets like `email` get their locators in a keyword framework?", options: ["From the test name", "From an object repository file", "From the browser history", "From TestNG"], answer: 1, why: "The object repository maps logical names to locators." },
    ],
  },
  {
    slug: "java-listeners-screenshots-retry-and-reports",
    title: "Java listeners, screenshots, retry and reports",
    minutes: 12,
    objectives: ["Take a screenshot automatically on failure", "Retry known-flaky infrastructure failures once", "Produce an Allure report"],
    blocks: [
      { type: "p", text: "A **TestNG listener** is called when tests start, pass, fail or skip. It's the right place for cross-cutting work: screenshots, logs, and attaching evidence to reports, so no test has to remember to do it." },
      { type: "code", lang: "java", caption: "TestListener.java", needs: SEL + " + Allure", code: java`public class TestListener implements ITestListener {

    @Override
    public void onTestFailure(ITestResult result) {
        WebDriver driver = DriverManager.get();
        byte[] png = ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES);
        Allure.addAttachment(result.getName() + " screenshot", "image/png",
            new ByteArrayInputStream(png), ".png");
        Allure.addAttachment("URL", driver.getCurrentUrl());
    }
}` },
      { type: "code", lang: "java", caption: "RetryAnalyzer.java: one retry, on purpose", needs: "TestNG", code: java`public class RetryAnalyzer implements IRetryAnalyzer {
    private static final int MAX = 1;
    private int attempts = 0;

    @Override
    public boolean retry(ITestResult result) {
        return attempts++ < MAX;      // true = run the test again
    }
}

// Use it only where infrastructure is known to be flaky:
// @Test(retryAnalyzer = RetryAnalyzer.class)` },
      { type: "h", text: "Reports" },
      { type: "list", items: [
        "**Allure**: add `allure-testng`, run the tests, then `allure serve target/allure-results`. Steps, attachments, history and categories in one HTML report.",
        "**ExtentReports**: a single HTML file you build yourself from the listener. Popular in Java teams, more code to maintain.",
        "**TestNG's own report** (`target/surefire-reports`): fine locally, too plain for a team.",
      ] },
      { type: "code", lang: "bash", caption: "Allure locally", code: "mvn test -Dsuite=testng.xml\nallure serve target/allure-results" },
      { type: "callout", tone: "warn", title: "Retries hide bugs", text: "A retry that makes a test pass also hides a real intermittent bug. Retry at most once, log every retry, and review the list weekly. If a test needs retries to pass, fix the test or the app." },
      { type: "callout", tone: "interview", title: "How do you capture screenshots?", text: "“A TestNG listener's onTestFailure takes the screenshot from the thread's driver and attaches it to Allure, together with the URL and browser logs, so every failure has evidence without code in each test.”" },
    ],
    keyPoints: ["Listeners handle evidence for every test in one place.", "Screenshots and URLs are attached on failure.", "Retry at most once, only for known infrastructure flakiness, and track it.", "Allure gives a shareable report with steps and attachments."],
    quiz: [
      { q: "Which TestNG method is the natural place to take a failure screenshot?", options: ["onStart", "ITestListener.onTestFailure", "@BeforeSuite", "main"], answer: 1, why: "It runs exactly when a test fails." },
      { q: "What's the main risk of automatic retries?", options: ["They make reports bigger", "They can hide real intermittent bugs", "They disable screenshots", "They need Excel"], answer: 1, why: "A pass on retry can mask a genuine problem." },
    ],
  },
];

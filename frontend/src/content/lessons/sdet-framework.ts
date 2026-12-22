import type { Lesson } from "../types";

const java = String.raw;
const py = String.raw;
const SEL = "Selenium 4 + Java 17 (Maven project)";

export const sdetFramework: Lesson[] = [
  {
    slug: "hybrid-framework-anatomy-and-folder-structure",
    title: "Hybrid framework anatomy and folder structure",
    minutes: 14,
    objectives: ["Describe the layers of a hybrid automation framework", "Lay out a maintainable folder structure", "Explain the framework clearly in an interview"],
    blocks: [
      { type: "p", text: "A **hybrid framework** combines several approaches: **Page Object Model** for UI structure, **data-driven** testing for inputs, **keyword/BDD** layers where the team wants readable specs, plus shared utilities, configuration, reporting and CI. “Hybrid” simply means you take the best of each." },
      { type: "code", lang: "text", caption: "A typical Java + Selenium + TestNG hybrid framework", code: "automation-framework/\n├── pom.xml                          dependencies, Surefire config, profiles\n├── testng-smoke.xml / testng-regression.xml\n├── Jenkinsfile                      CI pipeline\n└── src/\n    ├── main/java/com/acme/\n    │   ├── config/      ConfigReader.java       env-specific settings\n    │   ├── driver/      DriverFactory.java, DriverManager.java (ThreadLocal)\n    │   ├── pages/       BasePage.java, LoginPage.java, components/HeaderComponent.java\n    │   ├── api/         clients/, specs/        API layer for setup and checks\n    │   ├── data/        TestDataFactory.java, builders/\n    │   ├── utils/       WaitUtils, ScreenshotUtils, DateUtils, RandomData\n    │   └── reporting/   AllureListener.java, ExtentManager.java\n    └── test/\n        ├── java/com/acme/\n        │   ├── base/    BaseTest.java\n        │   ├── tests/   ui/LoginTest.java, api/OrdersApiTest.java\n        │   └── listeners/ RetryAnalyzer.java, TestListener.java\n        └── resources/\n            ├── config/  qa.properties, staging.properties\n            ├── testdata/ users.json, products.csv\n            └── log4j2.xml" },
      { type: "h", text: "The layers and their jobs" },
      { type: "table", head: ["Layer", "Responsibility", "Must NOT"], rows: [
        ["Tests", "Business scenarios and assertions", "Contain locators or raw driver calls"],
        ["Pages / components", "UI locators and user actions", "Contain assertions about business rules"],
        ["API clients", "Fast setup/teardown and backend checks", "Depend on UI"],
        ["Driver management", "Create, configure, quit browsers per thread", "Be static and shared across threads"],
        ["Config", "URLs, timeouts, browser, credentials (from env/secrets)", "Hard-code environment values"],
        ["Data", "Build and generate test data", "Rely on data left by other tests"],
        ["Utilities", "Waits, screenshots, files, dates", "Contain business logic"],
        ["Reporting/listeners", "Evidence on failure, retries, dashboards", "Hide failures"],
      ] },
      { type: "h", text: "The 60-second framework explanation" },
      { type: "list", ordered: true, items: [
        "**Stack**: Java 17, Selenium 4, TestNG, Rest Assured, Maven, Allure, Jenkins.",
        "**Structure**: POM with a BasePage of wait-wrapped helpers; components for shared widgets.",
        "**Driver**: a factory picks local/Grid and browser from config; ThreadLocal for parallel runs.",
        "**Data**: builders + JSON/CSV files; unique data per test; API used for setup.",
        "**Execution**: TestNG groups (smoke/regression), parallel methods, retry once for known flaky infra.",
        "**Reporting**: Allure with screenshots, logs and API calls attached on failure.",
        "**CI**: smoke on every PR, full regression nightly, results posted to the team channel.",
        "**One improvement you made**, with a number (e.g. “cut runtime from 90 to 25 minutes with parallelism and API setup”).",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Explain your framework” is asked in almost every automation interview. Answer in layers, from the outside in, and finish with a measurable improvement. Have a simple diagram ready to draw." },
    ],
    keyPoints: ["Hybrid = POM + data-driven (+ BDD/keyword) + shared utilities, config, reporting, CI.", "Each layer has one job; tests never touch locators.", "Driver factory + ThreadLocal, config per environment, unique data.", "Explain it in layers and end with a measurable improvement."],
    quiz: [
      { q: "Where should locators live in a well-structured framework?", options: ["In tests", "In page/component classes", "In testng.xml", "In config files"], answer: 1, why: "Pages own UI details." },
    ],
  },
  {
    slug: "design-patterns-singleton-factory-builder",
    title: "Design patterns: Singleton, Factory, Builder",
    minutes: 14,
    objectives: ["Apply Singleton, Factory and Builder in test code", "Recognise Strategy and Facade in frameworks", "Avoid pattern misuse (static drivers)"],
    blocks: [
      { type: "h", text: "Singleton: exactly one instance" },
      { type: "p", text: "Use for things that should be loaded once and shared, like configuration. **Don't** make the WebDriver a plain singleton: parallel tests would share one browser. For drivers, use one instance **per thread** (ThreadLocal)." },
      { type: "code", lang: "java", code: java`public class Main {
    public static void main(String[] args) {
        System.out.println(ConfigReader.get().value("baseUrl"));
        System.out.println(ConfigReader.get() == ConfigReader.get());
    }
}

final class ConfigReader {
    private static volatile ConfigReader instance;
    private final java.util.Properties props = new java.util.Properties();

    private ConfigReader() {
        props.setProperty("baseUrl", "https://qa.shop.example.com");
        props.setProperty("timeout", "10");
    }

    public static ConfigReader get() {
        if (instance == null) {
            synchronized (ConfigReader.class) {
                if (instance == null) instance = new ConfigReader();   // double-checked locking
            }
        }
        return instance;
    }

    public String value(String key) { return props.getProperty(key); }
}` },
      { type: "code", lang: "text", caption: "Output", code: "https://qa.shop.example.com\ntrue" },
      { type: "h", text: "Factory: create the right object from a parameter" },
      { type: "code", lang: "java", needs: SEL, code: java`public final class DriverFactory {
    public static WebDriver create(String browser, boolean headless, String gridUrl) throws MalformedURLException {
        MutableCapabilities options = switch (browser.toLowerCase()) {
            case "firefox" -> { FirefoxOptions o = new FirefoxOptions(); if (headless) o.addArguments("-headless"); yield o; }
            case "edge"    -> { EdgeOptions o = new EdgeOptions(); if (headless) o.addArguments("--headless=new"); yield o; }
            default        -> { ChromeOptions o = new ChromeOptions(); if (headless) o.addArguments("--headless=new"); yield o; }
        };
        if (gridUrl != null) return new RemoteWebDriver(new URL(gridUrl), options);
        return switch (browser.toLowerCase()) {
            case "firefox" -> new FirefoxDriver((FirefoxOptions) options);
            case "edge" -> new EdgeDriver((EdgeOptions) options);
            default -> new ChromeDriver((ChromeOptions) options);
        };
    }
}` },
      { type: "h", text: "Builder: readable test data with sensible defaults" },
      { type: "code", lang: "java", code: java`public class Main {
    record User(String name, String email, String country, boolean vip) {}

    static class UserBuilder {
        private String name = "Test User";
        private String email = "user@example.com";
        private String country = "IN";
        private boolean vip = false;

        UserBuilder name(String n) { this.name = n; return this; }
        UserBuilder email(String e) { this.email = e; return this; }
        UserBuilder vip() { this.vip = true; return this; }
        User build() { return new User(name, email, country, vip); }
    }

    public static void main(String[] args) {
        User plain = new UserBuilder().build();
        User asha = new UserBuilder().name("Asha").email("asha@example.com").vip().build();
        System.out.println(plain);
        System.out.println(asha);
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "User[name=Test User, email=user@example.com, country=IN, vip=false]\nUser[name=Asha, email=asha@example.com, country=IN, vip=true]" },
      { type: "p", text: "Each test states only what matters to it (“a VIP user”), and the builder fills the rest. When a new mandatory field appears, you change one default instead of 200 tests." },
      { type: "h", text: "Other patterns you'll meet" },
      { type: "table", head: ["Pattern", "In test frameworks"], rows: [
        ["Page Object / Component", "UI structure (you know this one)"],
        ["Strategy", "Interchangeable behaviours: different login methods, payment methods, waits"],
        ["Facade", "One simple method hiding several steps: `checkout.buyAs(user, product)`"],
        ["Decorator / Listener", "Add logging, screenshots or retries around actions without changing them"],
        ["Fluent interface", "Chainable page methods: `login.open().loginAs(u).goToOrders()`"],
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Which design patterns have you used in your framework?” Singleton (config, report manager), Factory (driver/browser creation), Builder (test data), Page Object, Strategy, Facade. Then the trap: “Is your WebDriver a singleton?” Not across threads; use ThreadLocal." },
    ],
    keyPoints: ["Singleton for shared config; never a plain singleton driver in parallel runs.", "Factory creates the right driver/browser from config.", "Builder makes readable test data with defaults.", "Strategy, Facade, Decorator and fluent interfaces also appear."],
    quiz: [
      { q: "Best pattern for creating test users with many optional fields?", options: ["Singleton", "Builder", "Observer", "Adapter"], answer: 1, why: "Builders set only what each test needs." },
      { q: "Why not a static singleton WebDriver?", options: ["It's slower", "Parallel tests would share one browser", "Selenium forbids it", "It can't quit"], answer: 1, why: "Use ThreadLocal for one driver per thread." },
    ],
  },
  {
    slug: "configuration-and-environment-management",
    title: "Configuration and environment management",
    minutes: 11,
    objectives: ["Keep environment values out of code", "Layer config: files, system properties, environment variables", "Handle secrets safely"],
    blocks: [
      { type: "p", text: "The same tests must run against **local, QA, staging** and sometimes **production smoke**, on different browsers, with different credentials, without code changes. A config layer resolves each setting from several sources in a fixed priority order." },
      { type: "table", head: ["Priority (highest first)", "Example", "Good for"], rows: [
        ["Command-line / system property", "`-Dbrowser=firefox`", "One-off overrides, CI parameters"],
        ["Environment variable", "`API_TOKEN=…`", "Secrets injected by CI"],
        ["Environment file", "`config/staging.properties`", "URLs and timeouts per environment"],
        ["Defaults in code", "timeout = 10", "Safe fallbacks"],
      ] },
      { type: "code", lang: "python", caption: "The same resolution logic, runnable here", code: py`import os

FILES = {
    "qa": {"base_url": "https://qa.shop.example.com", "timeout": "10"},
    "staging": {"base_url": "https://staging.shop.example.com", "timeout": "20"},
}
DEFAULTS = {"browser": "chrome", "timeout": "5"}

def setting(key, env="qa", overrides=None):
    overrides = overrides or {}
    if key in overrides:                               # 1. command-line style override
        return overrides[key]
    env_var = os.environ.get(key.upper())               # 2. environment variable
    if env_var:
        return env_var
    if key in FILES[env]:                               # 3. environment file
        return FILES[env][key]
    return DEFAULTS.get(key)                            # 4. default

print(setting("base_url"))
print(setting("base_url", env="staging"))
print(setting("timeout", env="staging"))
print(setting("browser"))
print(setting("browser", overrides={"browser": "firefox"}))` },
      { type: "code", lang: "text", caption: "Output", code: "https://qa.shop.example.com\nhttps://staging.shop.example.com\n20\nchrome\nfirefox" },
      { type: "h", text: "Secrets" },
      { type: "list", items: [
        "Never commit passwords, tokens or keys, not even for “test” environments. Git history is forever.",
        "Read secrets from environment variables injected by CI (Jenkins credentials, GitHub Actions secrets) or a vault.",
        "Commit a `config.example.properties` / `.env.example` with placeholder values so others know what's needed.",
        "Mask secrets in logs and reports.",
      ] },
      { type: "callout", tone: "tip", title: "Fail fast on missing config", text: "Validate required settings at start-up and stop with a clear message (“API_TOKEN is not set”) rather than letting 300 tests fail with confusing 401s." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you run the same suite on QA and staging?” Environment-specific property files chosen with `-Denv=staging`, overridable by system properties and environment variables, with secrets coming only from CI." },
    ],
    keyPoints: ["Resolve settings by priority: CLI > env var > env file > default.", "Select the environment with one switch (-Denv=staging).", "Secrets only from CI/vault; commit an example file instead.", "Validate required config at start-up."],
    quiz: [
      { q: "Where should a staging API token come from?", options: ["Hard-coded in BaseTest", "A committed properties file", "A CI secret exposed as an environment variable", "The README"], answer: 2, why: "Secrets never live in the repository." },
    ],
  },
  {
    slug: "logging-and-reporting-extent-allure",
    title: "Logging and reporting (Extent, Allure)",
    minutes: 12,
    objectives: ["Add useful logs with Log4j2/SLF4J", "Produce Allure and Extent reports with failure evidence", "Decide what a good report must show"],
    blocks: [
      { type: "h", text: "Logging" },
      { type: "code", lang: "java", needs: "SLF4J + Log4j2 (Maven)", code: java`private static final Logger log = LoggerFactory.getLogger(CheckoutPage.class);

public void placeOrder() {
    log.info("Placing order with {} items", itemCount());
    click(placeOrderButton);
    log.debug("Order button clicked, waiting for confirmation");
}` },
      { type: "list", items: [
        "Use **levels**: DEBUG (details), INFO (steps), WARN (recoverable oddities), ERROR (failures).",
        "Include the **test name / thread** in the log pattern so parallel logs can be untangled.",
        "Never log secrets or full personal data.",
        "Replace `System.out.println` with a logger in framework code.",
      ] },
      { type: "h", text: "Allure" },
      { type: "code", lang: "java", needs: "allure-testng + AspectJ agent (Maven)", code: java`@Epic("Checkout")
@Feature("Coupons")
@Severity(SeverityLevel.CRITICAL)
@Test(description = "10% coupon reduces the total")
public void couponApplies() {
    Allure.step("Add a product to the cart", () -> cart.add("Wireless Mouse"));
    Allure.step("Apply SAVE10", () -> cart.applyCoupon("SAVE10"));
    Assert.assertEquals(cart.total(), "₹17.99");
}

// In the failure listener:
Allure.addAttachment("Screenshot", "image/png", new ByteArrayInputStream(png), ".png");
Allure.addAttachment("Page source", "text/html", driver.getPageSource());` },
      { type: "code", lang: "bash", needs: "Allure command-line", code: "mvn clean test                     # writes target/allure-results\nallure serve target/allure-results  # opens the report locally" },
      { type: "h", text: "Extent Reports" },
      { type: "code", lang: "java", needs: "extentreports 5 (Maven)", code: java`ExtentReports extent = new ExtentReports();
extent.attachReporter(new ExtentSparkReporter("target/extent/index.html"));

ExtentTest test = extent.createTest("Coupon applies").assignCategory("checkout");
test.info("Added Wireless Mouse");
test.fail("Total was ₹19.99",
        MediaEntityBuilder.createScreenCaptureFromBase64String(base64Png).build());

extent.flush();     // writes the file: call once at the end (e.g. in onFinish / @AfterSuite)` },
      { type: "table", head: ["", "Allure", "Extent"], rows: [
        ["Style", "Results folder → generated site; history and trends", "Single HTML file written directly"],
        ["Integration", "Adapters for TestNG, JUnit, Cucumber, pytest, Playwright", "Manual API, often via a listener"],
        ["Parallel safety", "Built in", "Needs ThreadLocal<ExtentTest>"],
      ] },
      { type: "callout", tone: "tip", title: "What a useful report shows", text: "Pass/fail/skip counts and trend; failures grouped by cause; for each failure: steps, assertion message, screenshot, logs, API calls, environment and build number. A report that needs a developer to rerun the test locally has failed its job." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Which reporting tool did you use and how do screenshots get attached?” Allure or Extent, attached from an `ITestListener.onTestFailure` (or Cucumber `@After`). For Extent in parallel runs, mention `ThreadLocal<ExtentTest>` and calling `flush()` once." },
    ],
    keyPoints: ["Use a logger with levels and thread/test names; never log secrets.", "Allure: annotations, steps, attachments, history.", "Extent: create tests, log, attach, flush once; ThreadLocal in parallel.", "Reports must let anyone diagnose a failure without rerunning."],
    quiz: [
      { q: "Forgetting `extent.flush()` means…", options: ["Tests fail", "The HTML report isn't written", "Screenshots are blurry", "Nothing"], answer: 1, why: "flush writes the report to disk." },
    ],
  },
  {
    slug: "api-framework-folder-structure",
    title: "API framework folder structure",
    minutes: 10,
    objectives: ["Structure an API test framework for growth", "Share code between UI and API suites", "Organise contract, functional and integration tests"],
    blocks: [
      { type: "code", lang: "text", caption: "API framework (Java + Rest Assured)", code: "api-framework/\n├── pom.xml\n├── testng-api-smoke.xml\n└── src/test/\n    ├── java/com/acme/api/\n    │   ├── config/      Config.java, Environment.java\n    │   ├── auth/        TokenManager.java         (cached tokens per role)\n    │   ├── specs/       RequestSpecs.java, ResponseSpecs.java\n    │   ├── clients/     OrdersClient.java, UsersClient.java, PaymentsClient.java\n    │   ├── models/      request/, response/       (POJOs / records)\n    │   ├── data/        builders/, factories/, cleanup/\n    │   ├── assertions/  OrderAssertions.java      (reusable domain checks)\n    │   ├── utils/       JsonUtils, RetryUtils, DbUtils\n    │   └── tests/\n    │       ├── contract/    schema checks for every endpoint\n    │       ├── functional/  one resource at a time, positive + negative\n    │       ├── integration/ multi-service flows (order → payment → shipment)\n    │       └── security/    auth, IDOR, mass assignment\n    └── resources/\n        ├── config/  qa.properties, staging.properties\n        ├── schemas/ order.schema.json, user.schema.json\n        └── payloads/ create-order.json" },
      { type: "h", text: "Design decisions" },
      { type: "list", items: [
        "**Clients per resource** keep URLs and HTTP details in one place; tests read as flows.",
        "**Separate request and response models**: they usually differ (ids, timestamps, computed fields).",
        "**Domain assertions** (`OrderAssertions.assertPaid(order)`) avoid repeating 10 field checks.",
        "**Clean-up registry**: every created resource is recorded and deleted in `@AfterMethod`, even when the test fails.",
        "**Test types as folders/groups**: run contract tests on every PR, integration nightly.",
        "**Shared module**: UI and API suites can share `clients`, `models` and `data` as a library, so UI tests use the API for fast setup.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How is your API framework structured?” config → auth → specs → clients → models → data/cleanup → assertions → tests by type → reporting → CI. Mention a decision and its reason (e.g. separate request/response models because of server-generated fields)." },
    ],
    keyPoints: ["Clients, models, specs, data and assertions as separate layers.", "Separate request and response models.", "Track and clean up created data.", "Group tests by type: contract, functional, integration, security."],
    quiz: [
      { q: "Why separate request and response models?", options: ["Required by Rest Assured", "Responses contain server-generated fields like id and timestamps", "Faster", "No reason"], answer: 1, why: "Their shapes differ." },
    ],
  },
];

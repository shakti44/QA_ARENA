import type { Lesson } from "../types";
import { applySplits } from "../split";
import { seleniumSplits } from "../splits/automation";

const java = String.raw;
const SEL = "Selenium 4 + Java 17 (Maven project)";
const TESTNG = "TestNG 7 (Maven project)";

const seleniumTestngGridRaw: Lesson[] = [
  /* ───────────── TestNG ───────────── */
  {
    slug: "annotations-and-execution-order",
    title: "Annotations and execution order",
    minutes: 12,
    objectives: ["Use TestNG's configuration annotations", "Predict execution order", "Use @Test attributes"],
    blocks: [
      { type: "p", text: "**TestNG** is the most common test runner in Java Selenium frameworks. It finds your test methods, runs setup and teardown around them, and reports results." },
      { type: "code", lang: "java", needs: TESTNG, code: java`public class OrderTest {
    @BeforeSuite  public void beforeSuite()  { System.out.println("1 BeforeSuite: start reporting, read config"); }
    @BeforeTest   public void beforeTest()   { System.out.println("2 BeforeTest: per <test> block in testng.xml"); }
    @BeforeClass  public void beforeClass()  { System.out.println("3 BeforeClass: once for this class"); }
    @BeforeMethod public void beforeMethod() { System.out.println("4 BeforeMethod: before EACH test, e.g. open browser"); }

    @Test public void a() { System.out.println("   test a"); }
    @Test public void b() { System.out.println("   test b"); }

    @AfterMethod  public void afterMethod()  { System.out.println("5 AfterMethod: after EACH test, e.g. quit browser"); }
    @AfterClass   public void afterClass()   { System.out.println("6 AfterClass"); }
    @AfterTest    public void afterTest()    { System.out.println("7 AfterTest"); }
    @AfterSuite   public void afterSuite()   { System.out.println("8 AfterSuite: flush reports"); }
}` },
      { type: "code", lang: "text", caption: "Sample output", code: "1 BeforeSuite: start reporting, read config\n2 BeforeTest: per <test> block in testng.xml\n3 BeforeClass: once for this class\n4 BeforeMethod: before EACH test, e.g. open browser\n   test a\n5 AfterMethod: after EACH test, e.g. quit browser\n4 BeforeMethod: before EACH test, e.g. open browser\n   test b\n5 AfterMethod: after EACH test, e.g. quit browser\n6 AfterClass\n7 AfterTest\n8 AfterSuite: flush reports" },
      { type: "p", text: "Order: **Suite → Test → Class → Method**, then the reverse for the After annotations. Test methods themselves run in **alphabetical order** by default unless you set priorities or dependencies." },
      { type: "h", text: "@Test attributes" },
      { type: "table", head: ["Attribute", "Example", "Effect"], rows: [
        ["`priority`", "`@Test(priority = 1)`", "Lower runs first (default 0)"],
        ["`groups`", "`@Test(groups = {\"smoke\", \"login\"})`", "Select/exclude via testng.xml or -Dgroups"],
        ["`dependsOnMethods`", "`@Test(dependsOnMethods = \"login\")`", "Skipped if `login` fails"],
        ["`enabled`", "`@Test(enabled = false)`", "Temporarily disable"],
        ["`timeOut`", "`@Test(timeOut = 30000)`", "Fail if longer than 30 s"],
        ["`invocationCount`", "`@Test(invocationCount = 5)`", "Run 5 times"],
        ["`expectedExceptions`", "`@Test(expectedExceptions = IllegalArgumentException.class)`", "Pass only if thrown"],
        ["`description`", "`@Test(description = \"Login with valid user\")`", "Shown in reports"],
      ] },
      { type: "h", text: "Assertions: hard and soft" },
      { type: "code", lang: "java", needs: TESTNG, code: java`Assert.assertEquals(actualTitle, "Dashboard", "Wrong page title");   // hard: stops the test here

SoftAssert soft = new SoftAssert();                                     // soft: collect all failures
soft.assertEquals(name.getText(), "Asha");
soft.assertEquals(city.getText(), "Pune");
soft.assertTrue(avatar.isDisplayed());
soft.assertAll();                       // REQUIRED: reports every failure at once` },
      { type: "callout", tone: "warn", title: "Avoid dependent tests", text: "`dependsOnMethods` and priorities that chain state (test 2 needs test 1's order) make suites fragile and impossible to run in parallel. Each test should create what it needs." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "Frequent questions: TestNG annotation order; `@BeforeTest` vs `@BeforeMethod`; hard vs soft assert (and forgetting `assertAll()`); how to run a test multiple times (`invocationCount`); TestNG vs JUnit 5 (groups, DataProvider, testng.xml, parallel config)." },
    ],
    keyPoints: ["Suite → Test → Class → Method (and reverse for After).", "Methods run alphabetically unless priority/dependencies are set.", "@Test attributes: priority, groups, dependsOnMethods, enabled, timeOut, invocationCount.", "SoftAssert needs assertAll()."],
    quiz: [
      { q: "Which runs before every test method?", options: ["@BeforeClass", "@BeforeMethod", "@BeforeSuite", "@BeforeTest"], answer: 1, why: "@BeforeMethod is per test method." },
      { q: "SoftAssert without assertAll()…", options: ["Fails immediately", "Never reports the failures", "Throws a compile error", "Retries"], answer: 1, why: "assertAll() raises the collected failures." },
    ],
  },
  {
    slug: "testng-xml-groups-and-priorities",
    title: "testng.xml, groups and priorities",
    minutes: 11,
    objectives: ["Write testng.xml suites", "Include and exclude groups", "Pass parameters from XML"],
    blocks: [
      { type: "code", lang: "xml", file: "testng-smoke.xml", needs: TESTNG, code: `<!DOCTYPE suite SYSTEM "https://testng.org/testng-1.0.dtd">
<suite name="Smoke" verbose="1">
  <parameter name="browser" value="chrome"/>

  <test name="Smoke on Chrome">
    <groups>
      <run>
        <include name="smoke"/>
        <exclude name="flaky"/>
      </run>
    </groups>
    <packages>
      <package name="com.acme.tests.*"/>
    </packages>
  </test>
</suite>` },
      { type: "code", lang: "xml", file: "testng-regression.xml", needs: TESTNG, code: `<suite name="Regression">
  <test name="Checkout">
    <classes>
      <class name="com.acme.tests.CartTest"/>
      <class name="com.acme.tests.CheckoutTest">
        <methods>
          <exclude name="payWithLegacyWallet"/>
        </methods>
      </class>
    </classes>
  </test>
</suite>` },
      { type: "h", text: "Reading parameters" },
      { type: "code", lang: "java", needs: TESTNG, code: java`@BeforeMethod
@Parameters({"browser"})
public void setUp(@Optional("chrome") String browser) {
    DriverManager.start(browser);
}` },
      { type: "h", text: "Running" },
      { type: "code", lang: "bash", needs: "Maven + TestNG project", code: "mvn test -Dsuite=testng-smoke.xml        # with the Surefire config from the CI/CD track\nmvn test -Dgroups=smoke                  # groups straight from the command line" },
      { type: "callout", tone: "tip", title: "Group strategy", text: "Use groups for **purpose** (smoke, regression), **area** (login, checkout) and **state** (flaky, wip). Then one codebase gives a 5-minute PR suite, a nightly full run, and a quarantined flaky list." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you run only smoke tests?” Groups (`@Test(groups = \"smoke\")`) plus an include in testng.xml or `-Dgroups=smoke`. Also know `<suite>` > `<test>` > `<classes>`/`<packages>` > `<methods>`." },
    ],
    keyPoints: ["testng.xml: suite > test > classes/packages > methods.", "<groups><run><include>/<exclude> select tests by group.", "<parameter> + @Parameters pass values like browser.", "One codebase, many suites: smoke, regression, quarantine."],
    quiz: [
      { q: "Exclude flaky tests from a suite:", options: ["Delete them", "<exclude name=\"flaky\"/> inside <groups><run>", "priority = -1", "enabled = true"], answer: 1, why: "Group exclusion keeps them in the code but out of the run." },
    ],
  },
  {
    slug: "dataprovider-for-data-driven-tests",
    title: "DataProvider for data-driven tests",
    minutes: 12,
    objectives: ["Run one test with many data sets", "Load test data from CSV, JSON or Excel", "Run data rows in parallel"],
    blocks: [
      { type: "p", text: "Data-driven testing runs **the same steps** with **different data**: one login test covering 10 combinations, instead of 10 copy-pasted tests." },
      { type: "code", lang: "java", needs: TESTNG, code: java`public class LoginDataTest extends BaseTest {

    @DataProvider(name = "logins")
    public Object[][] logins() {
        return new Object[][] {
            {"tomsmith", "SuperSecretPassword!", "You logged into a secure area!"},
            {"tomsmith", "wrong",                "Your password is invalid!"},
            {"nobody",   "whatever",             "Your username is invalid!"},
            {"",         "",                     "Your username is invalid!"},
        };
    }

    @Test(dataProvider = "logins")
    public void login(String user, String pwd, String expectedMessage) {
        LoginPage page = new LoginPage(driver()).open();
        page.loginExpectingError(user, pwd);
        Assert.assertTrue(page.flashMessage().contains(expectedMessage),
                "user='" + user + "': " + page.flashMessage());
    }
}` },
      { type: "p", text: "TestNG runs `login` four times, once per row, and reports each separately. The array's shape is the method's parameter list." },
      { type: "h", text: "Data from a file" },
      { type: "code", lang: "java", needs: TESTNG, code: java`@DataProvider(name = "fromCsv")
public Iterator<Object[]> fromCsv() throws IOException {
    List<String> lines = Files.readAllLines(Paths.get("src/test/resources/data/logins.csv"));
    return lines.stream()
            .skip(1)                                   // header row
            .map(line -> (Object[]) line.split(",", -1))
            .iterator();
}

// Provider in another class, reusable across tests
@Test(dataProvider = "users", dataProviderClass = TestData.class)
public void profile(String user) { /* ... */ }` },
      { type: "list", items: [
        "**CSV/JSON** files are diff-friendly in Git, which is usually better than Excel.",
        "Excel (via Apache POI) is common in older frameworks; know that it exists.",
        "`@DataProvider(parallel = true)` runs rows concurrently (pool size via `data-provider-thread-count` in testng.xml).",
        "Pass a **record or POJO** per row (`Object[][]{{new LoginCase(...)}}`) for readable tests with many fields.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you do data-driven testing in TestNG?” `@DataProvider` returning `Object[][]` or `Iterator<Object[]>`, linked with `@Test(dataProvider = ...)`, data from CSV/JSON/Excel, `dataProviderClass` for reuse, and `parallel = true`. Compare with `@Parameters` (from testng.xml, single values)." },
    ],
    keyPoints: ["@DataProvider returns Object[][] or Iterator<Object[]>; each row is one run.", "dataProviderClass shares providers across test classes.", "Load rows from CSV/JSON (or Excel with POI).", "parallel = true runs rows concurrently."],
    quiz: [
      { q: "A DataProvider returns 5 rows. The test runs…", options: ["Once", "5 times", "Depends on priority", "Twice"], answer: 1, why: "Once per row." },
      { q: "@Parameters vs @DataProvider:", options: ["Same thing", "@Parameters = single values from testng.xml; @DataProvider = many data sets from code", "@DataProvider only reads XML", "@Parameters is for JUnit"], answer: 1, why: "Different purposes." },
    ],
  },
  {
    slug: "listeners-and-retry-analyzer",
    title: "Listeners and retry analyzer",
    minutes: 12,
    objectives: ["Hook into test events with ITestListener", "Register listeners", "Retry failed tests responsibly with IRetryAnalyzer"],
    blocks: [
      { type: "p", text: "**Listeners** are callbacks TestNG invokes on events such as test start, success, failure or suite finish. They keep cross-cutting concerns (screenshots, logging, reporting) out of test code." },
      { type: "code", lang: "java", needs: SEL, code: java`public class TestListener implements ITestListener {

    @Override
    public void onTestStart(ITestResult result) {
        System.out.println("▶ " + result.getMethod().getQualifiedName());
    }

    @Override
    public void onTestFailure(ITestResult result) {
        WebDriver driver = DriverManager.get();
        if (driver != null) {
            byte[] png = ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES);
            Reporting.attachScreenshot(result.getName(), png);     // Allure / Extent attachment
        }
        System.out.println("✗ " + result.getName() + ": " + result.getThrowable().getMessage());
    }

    @Override
    public void onFinish(ITestContext context) {
        System.out.printf("Passed %d, failed %d, skipped %d%n",
                context.getPassedTests().size(), context.getFailedTests().size(), context.getSkippedTests().size());
    }
}` },
      { type: "code", lang: "xml", caption: "Register in testng.xml (or with @Listeners on a base class)", needs: TESTNG, code: `<suite name="Regression">
  <listeners>
    <listener class-name="com.acme.listeners.TestListener"/>
  </listeners>
  ...
</suite>` },
      { type: "h", text: "Retrying failed tests" },
      { type: "code", lang: "java", needs: TESTNG, code: java`public class RetryAnalyzer implements IRetryAnalyzer {
    private static final int MAX_RETRIES = 1;
    private int attempts = 0;

    @Override
    public boolean retry(ITestResult result) {
        if (attempts < MAX_RETRIES) {
            attempts++;
            System.out.println("Retrying " + result.getName() + " (attempt " + (attempts + 1) + ")");
            return true;
        }
        return false;
    }
}

@Test(retryAnalyzer = RetryAnalyzer.class)
public void checkoutWithSavedCard() { /* ... */ }` },
      { type: "p", text: "To apply a retry analyzer to every test without annotating each one, implement `IAnnotationTransformer` and set it in `transform(...)`, registered as a listener." },
      { type: "callout", tone: "warn", title: "Retries are a bandage", text: "A test that passes on retry is still flaky, and might be revealing a real race condition. Keep retries to 1, report them visibly, and track and fix the root cause (see Quality gates and flaky-test policies in the CI/CD track)." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Which listeners have you used?” `ITestListener` (screenshots and logs on failure), `ISuiteListener`, `IRetryAnalyzer` + `IAnnotationTransformer` (global retry), `IReporter` (custom reports). Explain registration via XML, `@Listeners` or ServiceLoader." },
    ],
    keyPoints: ["ITestListener callbacks: onTestStart / Success / Failure / Skipped, onFinish.", "Register via testng.xml <listeners> or @Listeners.", "IRetryAnalyzer re-runs failures; IAnnotationTransformer applies it globally.", "Retries hide flakiness: limit and report them."],
    quiz: [
      { q: "Which interface do you implement to take screenshots on failure automatically?", options: ["IRetryAnalyzer", "ITestListener", "IReporter", "Comparable"], answer: 1, why: "onTestFailure is called for every failed test." },
    ],
  },
  {
    slug: "parallel-execution",
    title: "Parallel execution",
    minutes: 11,
    objectives: ["Configure TestNG parallel modes", "Make tests and drivers thread-safe", "Choose a sensible thread count"],
    blocks: [
      { type: "code", lang: "xml", file: "testng-parallel.xml", needs: TESTNG, code: `<suite name="Parallel regression" parallel="methods" thread-count="4" data-provider-thread-count="2">
  <test name="All">
    <packages>
      <package name="com.acme.tests.*"/>
    </packages>
  </test>
</suite>` },
      { type: "table", head: ["parallel=", "Runs concurrently", "Typical use"], rows: [
        ["`methods`", "Test methods", "Maximum speed; needs fully independent tests"],
        ["`classes`", "Classes (methods within one class run sequentially)", "Tests in a class share setup"],
        ["`tests`", "`<test>` blocks", "Cross-browser: one <test> per browser"],
        ["`instances`", "Instances of the same class", "Factory-created test objects"],
      ] },
      { type: "h", text: "Cross-browser in parallel" },
      { type: "code", lang: "xml", needs: TESTNG, code: `<suite name="Cross-browser" parallel="tests" thread-count="3">
  <test name="Chrome">  <parameter name="browser" value="chrome"/>  <packages><package name="com.acme.tests.smoke"/></packages></test>
  <test name="Firefox"> <parameter name="browser" value="firefox"/> <packages><package name="com.acme.tests.smoke"/></packages></test>
  <test name="Edge">    <parameter name="browser" value="edge"/>    <packages><package name="com.acme.tests.smoke"/></packages></test>
</suite>` },
      { type: "h", text: "Thread-safety checklist" },
      { type: "list", items: [
        "`ThreadLocal<WebDriver>`: never a shared `static WebDriver`.",
        "No shared mutable static state in pages, utils or tests.",
        "Unique test data per test (users, orders, emails).",
        "Thread-safe reporting (Allure and Extent support parallel runs; check how you attach screenshots).",
        "Screenshot and download file names include the test name or thread ID.",
      ] },
      { type: "callout", tone: "tip", title: "How many threads?", text: "Each browser needs about 1 CPU core and 0.5–1 GB of RAM. Start with the number of cores, measure, then scale out with Selenium Grid or a cloud provider instead of overloading one machine." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you run tests in parallel and what problems did you face?” Configure `parallel` + `thread-count`, use ThreadLocal drivers, and describe a real issue: shared data, static driver, report attachments in the wrong test, or Grid capacity." },
    ],
    keyPoints: ["parallel = methods | classes | tests | instances, with thread-count.", "parallel=\"tests\" with one <test> per browser = cross-browser.", "ThreadLocal driver, no shared state, unique data.", "Scale beyond one machine with Grid."],
    quiz: [
      { q: "Run each browser's <test> block simultaneously:", options: ["parallel=\"methods\"", "parallel=\"tests\"", "parallel=\"none\"", "thread-count=\"0\""], answer: 1, why: "Each <test> block runs on its own thread." },
    ],
  },

  /* ───────────── Grid & CI ───────────── */
  {
    slug: "selenium-grid-and-cloud-providers",
    title: "Selenium Grid and cloud providers",
    minutes: 12,
    objectives: ["Explain Grid 4's architecture", "Run tests on a Grid with RemoteWebDriver", "Compare a self-hosted Grid with cloud providers"],
    blocks: [
      { type: "p", text: "**Selenium Grid** runs your tests on remote machines (**nodes**) with different browsers and operating systems, many at once. Your code sends commands to the Grid's URL instead of a local driver." },
      { type: "table", head: ["Grid 4 component", "Role"], rows: [
        ["Router", "Entry point: receives all requests"],
        ["Distributor", "Picks a node with a free matching slot"],
        ["Session map", "Remembers which node owns which session"],
        ["Session queue", "Holds new session requests while nodes are busy"],
        ["Node", "Machine with browsers and drivers that runs the sessions"],
      ] },
      { type: "p", text: "In **standalone** mode all of these run in one process, which is perfect for local or CI use. **Hub and node** mode separates the hub from nodes. **Fully distributed** mode runs each component separately for large setups." },
      { type: "code", lang: "bash", needs: "Java 17+ and the selenium-server jar, or Docker", code: "# All-in-one Grid on your machine\njava -jar selenium-server-4.27.0.jar standalone\n\n# Or with Docker (popular in CI)\ndocker run -d -p 4444:4444 --shm-size=2g selenium/standalone-chrome:latest\n# Grid UI: http://localhost:4444" },
      { type: "code", lang: "java", needs: SEL, code: java`ChromeOptions options = new ChromeOptions();
options.setPlatformName("linux");
WebDriver driver = new RemoteWebDriver(new URL("http://localhost:4444"), options);
driver.get("https://example.com");` },
      { type: "h", text: "Cloud providers" },
      { type: "p", text: "Services such as BrowserStack, Sauce Labs and LambdaTest host thousands of browser/OS/device combinations. You use the same `RemoteWebDriver`, but point it at their URL and pass your account credentials and capabilities (from environment variables, never hard-coded)." },
      { type: "table", head: ["", "Self-hosted Grid", "Cloud provider"], rows: [
        ["Cost", "Infrastructure + maintenance time", "Subscription per parallel session"],
        ["Coverage", "What you install (usually Linux Chrome/Firefox/Edge)", "Many OS versions, Safari, real mobile devices"],
        ["Extras", "–", "Videos, logs, network capture, dashboards"],
        ["Data", "Stays in your network", "Needs tunnels for internal apps"],
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What is Selenium Grid?” Distributed execution across machines/browsers, Grid 4 components, standalone vs hub-node vs distributed, `RemoteWebDriver` with options, and when you'd choose a cloud provider (Safari/iOS coverage, no maintenance)." },
    ],
    keyPoints: ["Grid runs sessions on remote nodes in parallel.", "Grid 4: router, distributor, session map, queue, nodes; standalone mode for simple setups.", "Use RemoteWebDriver(gridUrl, options).", "Cloud providers add coverage and artefacts at a cost."],
    quiz: [
      { q: "Which class sends commands to a Grid?", options: ["ChromeDriver", "RemoteWebDriver", "GridDriver", "HubDriver"], answer: 1, why: "RemoteWebDriver talks to any W3C endpoint." },
    ],
  },
  {
    slug: "headless-and-cross-browser-runs",
    title: "Headless and cross-browser runs",
    minutes: 10,
    objectives: ["Run browsers headless", "Configure browser options", "Plan cross-browser coverage sensibly"],
    blocks: [
      { type: "p", text: "**Headless** browsers run without a visible window. They're faster and work on CI servers that have no display." },
      { type: "code", lang: "java", needs: SEL, code: java`ChromeOptions chrome = new ChromeOptions();
chrome.addArguments("--headless=new", "--window-size=1440,900");   // set a size: the headless default is small
chrome.addArguments("--disable-gpu", "--no-sandbox");               // often needed in Linux containers
WebDriver driver = new ChromeDriver(chrome);

FirefoxOptions firefox = new FirefoxOptions();
firefox.addArguments("-headless");

EdgeOptions edge = new EdgeOptions();
edge.addArguments("--headless=new");` },
      { type: "table", head: ["Useful option", "Why"], rows: [
        ["`--window-size=1440,900`", "Consistent layout; responsive sites change at small widths"],
        ["`setAcceptInsecureCerts(true)`", "Test environments with self-signed certificates"],
        ["`setPageLoadStrategy(PageLoadStrategy.EAGER)`", "Don't wait for every image and ad to load"],
        ["`addArguments(\"--lang=en-GB\")`", "Fixed language for text assertions"],
        ["Mobile emulation (Chrome)", "Quick responsive checks; not a replacement for real devices"],
      ] },
      { type: "callout", tone: "warn", title: "Headless isn't identical", text: "Rarely, layouts, fonts or file downloads behave differently headless. If a test fails only headless, capture a screenshot. It still works headless, and it usually reveals a window-size issue." },
      { type: "h", text: "Cross-browser strategy" },
      { type: "list", items: [
        "Use **analytics** to choose browsers: cover what your users actually use.",
        "Run the **full suite on one primary browser**, and smoke/critical paths on the others.",
        "Safari needs macOS (safaridriver) or a cloud provider.",
        "Most cross-browser bugs are CSS/layout issues, so add visual checks or manual exploratory passes on key pages.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you run cross-browser tests?” Browser parameter (testng.xml / -Dbrowser) → driver factory → parallel `<test>` blocks or Grid/cloud. Explain which browsers and why, based on user data." },
    ],
    keyPoints: ["--headless=new (Chrome/Edge), -headless (Firefox); always set a window size.", "Options control certificates, page-load strategy, language.", "Full suite on the primary browser; critical paths on others, chosen by analytics."],
    quiz: [
      { q: "A headless test fails because an element isn't visible. First thing to check?", options: ["Browser version", "Window size", "Java version", "Grid URL"], answer: 1, why: "Headless defaults to a small viewport, which changes responsive layouts." },
    ],
  },
  {
    slug: "running-suites-from-jenkins",
    title: "Running suites from Jenkins",
    minutes: 11,
    objectives: ["Run a Selenium + TestNG suite from a Jenkins pipeline", "Use Docker Selenium in CI", "Publish TestNG/Allure results"],
    blocks: [
      { type: "p", text: "Putting the pieces together: the CI/CD track explained pipelines in general; here's a complete Jenkinsfile for this Selenium framework, using a throwaway Selenium Grid in Docker." },
      { type: "code", lang: "groovy", file: "Jenkinsfile", needs: "Jenkins with Docker, Pipeline, JUnit and Allure plugins", code: `pipeline {
    agent any
    parameters {
        choice(name: 'SUITE', choices: ['testng-smoke.xml', 'testng-regression.xml'])
        choice(name: 'BROWSER', choices: ['chrome', 'firefox'])
        string(name: 'ENV', defaultValue: 'qa')
    }
    stages {
        stage('Start Grid') {
            steps {
                sh "docker run -d --rm --name grid-\${BUILD_NUMBER} -p 4444 --shm-size=2g selenium/standalone-\${params.BROWSER}:latest"
                sh 'sleep 5'
            }
        }
        stage('Test') {
            steps {
                sh """
                  GRID_PORT=\$(docker port grid-\${BUILD_NUMBER} 4444 | head -1 | cut -d: -f2)
                  mvn -B clean test -Dsuite=\${params.SUITE} -Dbrowser=\${params.BROWSER} \\
                      -Denv=\${params.ENV} -Dgrid.url=http://localhost:\$GRID_PORT
                """
            }
        }
    }
    post {
        always {
            sh "docker stop grid-\${BUILD_NUMBER} || true"
            junit 'target/surefire-reports/*.xml'
            allure results: [[path: 'target/allure-results']]
            archiveArtifacts artifacts: 'target/screenshots/**', allowEmptyArchive: true
        }
    }
}` },
      { type: "list", items: [
        "The framework reads `-Dgrid.url`: when it's present, the driver factory creates a `RemoteWebDriver`, otherwise a local driver. The same code runs on a laptop and in CI.",
        "Each build gets its own Grid container, so parallel builds don't collide.",
        "`post { always }` stops the container and publishes results even on failure.",
        "Nightly regression: add `triggers { cron('H 2 * * *') }`; PR smoke runs via a multibranch pipeline.",
      ] },
      { type: "callout", tone: "tip", title: "The wait-for-Grid hack", text: "`sleep 5` keeps the example short. In real pipelines, poll `http://localhost:<port>/status` until `ready` is true, because CI machines vary in speed." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Walk me through how your Selenium tests run in CI.” Trigger → checkout → Grid (Docker/cloud) → `mvn test` with suite/browser/env parameters → reports (Surefire XML, Allure, screenshots) → notifications → failure triage. This answer ties the whole track together." },
    ],
    keyPoints: ["Parameterise suite, browser and environment.", "A disposable Docker Grid per build isolates runs.", "The driver factory chooses Remote vs local from a property.", "Always publish results and clean up in post."],
    quiz: [
      { q: "Why `post { always { junit ... } }`?", options: ["Required by Maven", "Results are published even when tests fail", "Faster builds", "To skip tests"], answer: 1, why: "You need the report most when tests fail." },
    ],
  },
];

export const seleniumTestngGrid: Lesson[] = applySplits(seleniumTestngGridRaw, seleniumSplits);

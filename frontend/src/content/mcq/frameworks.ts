import type { Level, Mcq } from "../types";

// Interview questions for the Framework Development course, written in our own words.
// Each links to the lesson that teaches the answer. "What does this print?" questions are run by the checker.
const T = "framework-development";
type Extra = Partial<Pick<Mcq, "code" | "codeLang" | "checkOutput">>;
const q = (id: string, topic: string, difficulty: Level, text: string, options: string[], answer: number, why: string, lesson: string, extra: Extra = {}): Mcq =>
  ({ id, category: "frameworks", topic, difficulty, q: text, options, answer, why, learn: `${T}/${lesson}`, ...extra });

const F = "Framework foundations", J = "Build it in Java", P = "Build it in Python", B = "BDD frameworks",
  R = "Robot Framework", X = "Beyond the browser", C = "Running and growing";
const PRINTS = "What does this print?";

export const frameworkMcqs: Mcq[] = [
  /* ── Foundations ── */
  q("fw-01", F, "Beginner", "Which statement best describes a test automation framework?",
    ["A tool that drives the browser", "The structure, conventions and shared code built around tools so tests are easy to write, run and maintain", "A list of test cases in Excel", "A CI server"], 1,
    "Selenium or pytest are tools; the framework organises config, drivers, pages, data, reports and execution around them.", "what-a-test-automation-framework-is"),
  q("fw-02", F, "Beginner", "What is the main weakness of a linear (record and playback) framework?",
    ["It can't click buttons", "Steps and data are duplicated in every script, so small UI changes break many tests", "It needs Robot Framework", "It only works on Firefox"], 1,
    "Nothing is reused, so maintenance grows with every test.", "framework-types-linear-to-hybrid"),
  q("fw-03", F, "Intermediate", "A framework uses page objects, reads test data from JSON, has a Cucumber layer for business suites and shared utilities. What type is it?",
    ["Linear", "Modular only", "Hybrid", "Keyword-driven only"], 2,
    "Combining POM, data-driven and BDD approaches is what “hybrid” means.", "framework-types-linear-to-hybrid"),
  q("fw-04", F, "Intermediate", "In a keyword-driven framework, what is separated from the code?",
    ["The browser", "The test steps, written as keyword rows", "The reports", "The assertions library"], 1,
    "Tests become tables of keyword, target and value that an engine executes.", "framework-types-linear-to-hybrid"),
  q("fw-05", F, "Intermediate", "In a data-driven framework, what changes between runs of the same test?",
    ["The steps", "The input and expected data rows", "The programming language", "The test runner"], 1,
    "The steps stay fixed; rows of data feed different inputs and expectations.", "framework-types-linear-to-hybrid"),
  q("fw-06", F, "Beginner", "What is the best reason to choose Java or Python for a new framework?",
    ["Whichever is newer", "The language the team (including developers who review tests) already uses", "Whichever has more keywords", "Python is always faster"], 1,
    "Shared language means shared reviews, tooling and help.", "choosing-your-stack-java-or-python"),
  q("fw-07", F, "Beginner", "Which pair are equivalents in Java and Python frameworks?",
    ["TestNG ↔ pytest", "Maven ↔ Selenium", "Rest Assured ↔ behave", "Allure ↔ pip"], 0,
    "Both are test runners: discovery, setup and teardown, grouping and parallel runs.", "choosing-your-stack-java-or-python"),

  /* ── Java ── */
  q("fw-10", J, "Beginner", "In a Maven test project, where do framework classes such as DriverFactory and page objects usually live?",
    ["src/test/resources", "src/main/java (or src/test/java in smaller projects)", "target/classes", "The project root"], 1,
    "Reusable framework code goes under java source folders; resources hold config and data files.", "java-project-setup-maven-folders-and-dependencies"),
  q("fw-11", J, "Beginner", "Since Selenium 4.6, how is the browser driver (chromedriver) usually obtained?",
    ["Download it by hand into the project", "Selenium Manager finds or downloads it automatically", "Maven compiles it", "TestNG ships it"], 1,
    "Selenium Manager removed the need for WebDriverManager or committed driver files.", "java-project-setup-maven-folders-and-dependencies"),
  q("fw-12", J, "Intermediate", "Running `mvn test -Dbrowser=firefox` should change the browser without editing files. What must the Config class do?",
    ["Ignore system properties", "Check System.getProperty(key) before the properties file value", "Restart Maven", "Read browser from testng.xml only"], 1,
    "System properties override file values, so CI can change settings from the command line.", "java-config-and-environments"),
  q("fw-13", J, "Intermediate", "Why should a Config class throw an error for a missing key instead of returning null?",
    ["Null is slower", "A clear “Missing config key” message beats a NullPointerException deep in a page object", "Properties can't hold null", "TestNG requires it"], 1,
    "Failing fast with a clear message saves debugging time.", "java-config-and-environments"),
  q("fw-14", J, "Intermediate", PRINTS, ["1", "2", "0", "It throws"], 1,
    "Each thread sets and reads its own ThreadLocal value, so two different values are stored in the set.", "java-driver-factory-and-threadlocal",
    { codeLang: "java", checkOutput: true, code: java`import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

public class Main {
    static final ThreadLocal<String> DRIVER = new ThreadLocal<>();
    static final Set<String> SEEN = ConcurrentHashMap.newKeySet();

    public static void main(String[] args) throws InterruptedException {
        Runnable test = () -> {
            DRIVER.set("driver-" + Thread.currentThread().getName());
            SEEN.add(DRIVER.get());
            DRIVER.remove();
        };
        Thread a = new Thread(test, "a"), b = new Thread(test, "b");
        a.start(); b.start(); a.join(); b.join();
        System.out.println(SEEN.size());
    }
}` }),
  q("fw-15", J, "Intermediate", "Which TestNG annotation setting makes sure the browser is closed even when a configuration method before it failed?",
    ["@AfterMethod(alwaysRun = true)", "@Test(priority = 1)", "@BeforeSuite", "@AfterMethod(enabled = false)"], 0,
    "alwaysRun = true runs teardown even if earlier configuration failed or groups were filtered.", "java-driver-factory-and-threadlocal"),
  q("fw-16", J, "Intermediate", "A page method clicks Submit on the login page and the app shows the home page. What should it return?",
    ["void", "A new HomePage object", "true", "The By locator"], 1,
    "Returning the next page object makes flows readable and checked by the compiler.", "java-page-objects-with-a-basepage"),
  q("fw-17", J, "Intermediate", "Why put explicit waits inside BasePage helpers like click() and type()?",
    ["To make tests slower", "So every action waits the same way and tests never need sleeps", "Because WebDriver can't wait", "To skip assertions"], 1,
    "One wait strategy in one place removes most timing flakiness.", "java-page-objects-with-a-basepage"),
  q("fw-18", J, "Intermediate", "What should a page object's locator fields be?",
    ["public static", "private (tests use actions, not locators)", "Stored in testng.xml", "Created inside each test"], 1,
    "Encapsulation keeps locator changes inside one class.", "java-page-objects-with-a-basepage"),
  q("fw-19", J, "Intermediate", PRINTS, ["[a, b, c, d]", "[a, b,c,d]", "[a,b,c,d]", "[a]"], 1,
    "split(\",\", 2) splits at most once, so everything after the first comma stays in the second value. CSV readers use this to keep commas in the last column.", "java-data-driven-tests-dataprovider-json-and-csv",
    { codeLang: "java", checkOutput: true, code: java`import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        System.out.println(Arrays.toString("a,b,c,d".split(",", 2)));
    }
}` }),
  q("fw-20", J, "Intermediate", "What does a TestNG method annotated with @DataProvider return?",
    ["String[]", "Object[][] (one inner array per test run)", "List<WebDriver>", "void"], 1,
    "Each inner array is passed as the arguments of one invocation.", "java-data-driven-tests-dataprovider-json-and-csv"),
  q("fw-21", J, "Advanced", "What is required before using @DataProvider(parallel = true) with UI tests?",
    ["A static WebDriver", "A thread-safe driver (for example ThreadLocal) and independent data per row", "Excel data", "Cucumber"], 1,
    "Rows run on several threads, so drivers and data must not be shared.", "java-data-driven-tests-dataprovider-json-and-csv"),
  q("fw-22", J, "Intermediate", "In a keyword-driven Java framework, what is an object repository?",
    ["A Git repository", "A file mapping logical names (like email) to locators", "The Maven local cache", "A list of keywords"], 1,
    "Keyword rows use names; the repository resolves them to real locators.", "java-keyword-driven-layer"),
  q("fw-23", J, "Advanced", "A keyword engine meets the row `Clik | login`. What should it do?",
    ["Skip it silently", "Fail the test at that step and report the unknown keyword", "Guess Click", "Restart the browser"], 1,
    "Silent skips hide broken tests; failing with the step number makes it easy to fix.", "java-keyword-driven-layer"),
  q("fw-24", J, "Intermediate", "Which TestNG interface is used to take a screenshot whenever a test fails?",
    ["IRetryAnalyzer", "ITestListener (onTestFailure)", "IReporter", "IAnnotationTransformer"], 1,
    "Listeners react to test events in one place for every test.", "java-listeners-screenshots-retry-and-reports"),
  q("fw-25", J, "Advanced", "Your suite retries every failed test three times. What's the main risk?",
    ["Reports get prettier", "Real intermittent bugs are hidden and runs get slower", "TestNG crashes", "Screenshots stop working"], 1,
    "Retry at most once, only for known infrastructure flakiness, and track retries.", "java-listeners-screenshots-retry-and-reports"),

  /* ── Python ── */
  q("fw-30", P, "Beginner", "What does `--strict-markers` in pytest.ini do?",
    ["Runs only marked tests", "Turns unregistered (for example misspelled) markers into errors", "Makes tests run in order", "Enables parallel runs"], 1,
    "A typo like @pytest.mark.smok fails instead of silently selecting nothing.", "python-project-setup-venv-folders-and-pytest-ini"),
  q("fw-31", P, "Beginner", "Why use a virtual environment for a Python framework?",
    ["It makes Python faster", "Each project gets its own isolated, pinned set of packages", "pytest requires Docker", "To run Java"], 1,
    "Isolation avoids version clashes between projects and machines.", "python-project-setup-venv-folders-and-pytest-ini"),
  q("fw-32", P, "Intermediate", "How do you add a custom `--env` command-line option to a pytest framework?",
    ["Edit pytest's source", "Define pytest_addoption in conftest.py and read it with request.config.getoption", "Use sys.argv in every test", "Add it to requirements.txt"], 1,
    "Hooks in conftest.py extend pytest's command line.", "python-config-and-environments"),
  q("fw-33", P, "Intermediate", PRINTS, ["setup test teardown", "setup teardown test", "test setup teardown", "setup test"], 0,
    "Code before yield runs first, then the test, then the code after yield.", "python-fixtures-and-conftest-layers",
    { codeLang: "python", checkOutput: true, code: py`events = []


def driver_fixture():
    events.append("setup")
    yield "driver"
    events.append("teardown")


gen = driver_fixture()
d = next(gen)
events.append("test")
next(gen, None)
print(" ".join(events))` }),
  q("fw-34", P, "Intermediate", "Where should a `driver` fixture used by every UI test be defined?",
    ["In each test file", "In tests/conftest.py", "In pytest.ini", "In requirements.txt"], 1,
    "conftest.py fixtures are available to all tests in and below its folder, without imports.", "python-fixtures-and-conftest-layers"),
  q("fw-35", P, "Intermediate", "Which fixture scope fits a settings object that never changes during a run?",
    ["function", "session", "class", "It must not be a fixture"], 1,
    "Session scope builds it once for the whole run.", "python-fixtures-and-conftest-layers"),
  q("fw-36", P, "Beginner", "How does a Python page object signal that a locator is internal?",
    ["With the private keyword", "With a leading underscore, like _EMAIL", "With ALL CAPS only", "With @staticmethod"], 1,
    "A leading underscore is Python's convention for “internal, don't use from tests”.", "python-page-objects"),
  q("fw-37", P, "Intermediate", "Why is @pytest.mark.parametrize better than looping over data rows inside one test?",
    ["It uses less memory", "Each row becomes its own test, so every row runs and is reported separately", "Loops are forbidden in pytest", "It skips assertions"], 1,
    "A loop stops at the first failing row and reports one result.", "python-data-driven-tests-parametrize-json-and-csv"),
  q("fw-38", P, "Intermediate", PRINTS, ["['Welcome', ' Priya']", "Welcome, Priya", "Welcome", "\"Welcome, Priya\""], 1,
    "csv understands quoting, so the comma inside quotes stays in one field.", "python-data-driven-tests-parametrize-json-and-csv",
    { codeLang: "python", checkOutput: true, code: py`import csv
import io

rows = list(csv.DictReader(io.StringIO('email,expected\npriya@example.com,"Welcome, Priya"\n')))
print(rows[0]["expected"])` }),
  q("fw-39", P, "Intermediate", PRINTS, ["Click", "['Open Page', 'Click']", "2", "Open Page"], 1,
    "The decorator stores each function in the dictionary under its keyword name, in definition order.", "python-keyword-driven-layer",
    { codeLang: "python", checkOutput: true, code: py`KEYWORDS = {}


def keyword(name):
    def register(fn):
        KEYWORDS[name] = fn
        return fn
    return register


@keyword("Open Page")
def open_page(target):
    pass


@keyword("Click")
def click(target):
    pass


print(list(KEYWORDS))` }),
  q("fw-40", P, "Advanced", "Which pytest hook is the usual place to save a screenshot for every failing UI test?",
    ["pytest_addoption", "pytest_runtest_makereport", "pytest_sessionstart", "pytest_collection_modifyitems"], 1,
    "It sees each phase's result, so it can react to failures of the test call.", "python-logging-screenshots-and-reports"),
  q("fw-41", P, "Beginner", "Why use the logging module instead of print in framework code?",
    ["print is deprecated", "Levels, handlers, formats and central configuration; pytest shows logs with failures", "logging is faster than print", "print breaks Selenium"], 1,
    "Logging can be filtered and routed without touching the code.", "python-logging-screenshots-and-reports"),

  /* ── BDD ── */
  q("fw-50", B, "Intermediate", "In a Cucumber-JVM framework, what does cucumber-picocontainer provide?",
    ["Parallel browsers", "Dependency injection of a shared context object per scenario into step classes", "Gherkin syntax", "HTML reports"], 1,
    "PicoContainer creates one TestContext per scenario and passes it to step constructors.", "bdd-framework-in-java-cucumber-with-testng"),
  q("fw-51", B, "Intermediate", "Which Cucumber runner setting runs only scenarios tagged @smoke?",
    ["glue = \"@smoke\"", "tags = \"@smoke\"", "features = \"@smoke\"", "plugin = \"@smoke\""], 1,
    "The tags option (or -Dcucumber.filter.tags) filters scenarios.", "bdd-framework-in-java-cucumber-with-testng"),
  q("fw-52", B, "Advanced", "How do you run Cucumber scenarios in parallel with TestNG?",
    ["Add Thread.sleep", "Override scenarios() in the AbstractTestNGCucumberTests runner with @DataProvider(parallel = true)", "Use two feature folders", "It isn't possible"], 1,
    "The runner's data provider supplies scenarios; making it parallel runs them on several threads.", "bdd-framework-in-java-cucumber-with-testng"),
  q("fw-53", B, "Intermediate", "In pytest-bdd, what does `target_fixture=\"result\"` on a step do?",
    ["Marks the step as optional", "Makes the step's return value available as a fixture named result for later steps", "Skips the step", "Renames the scenario"], 1,
    "It's pytest-bdd's way of passing data between steps.", "bdd-framework-in-python-pytest-bdd-and-behave"),
  q("fw-54", B, "Intermediate", "Where does behave look for before_scenario and after_scenario hooks?",
    ["conftest.py", "features/environment.py", "behave.ini only", "steps/hooks.py"], 1,
    "environment.py holds behave's hooks.", "bdd-framework-in-python-pytest-bdd-and-behave"),
  q("fw-55", B, "Intermediate", "Your team already has a large pytest framework and wants BDD. Which tool reuses the most?",
    ["behave", "pytest-bdd", "Cucumber-JVM", "SpecFlow"], 1,
    "pytest-bdd scenarios are pytest tests, so fixtures, markers, xdist and reports carry over.", "bdd-framework-in-python-pytest-bdd-and-behave"),
  q("fw-56", B, "Advanced", "A scenario passes alone but fails when run after another scenario. What should you check first?",
    ["The Gherkin keywords", "State shared across scenarios (static fields, globals, reused data)", "The report plugin", "The JDK version"], 1,
    "Leftover state from an earlier scenario is the classic cause of order-dependent failures.", "sharing-state-between-steps-safely"),

  /* ── Robot Framework ── */
  q("fw-60", R, "Beginner", "Robot Framework is written in which language?",
    ["Java", "Python", "JavaScript", "C#"], 1,
    "It's a Python framework; custom libraries are usually Python.", "robot-framework-basics-install-syntax-and-first-test"),
  q("fw-61", R, "Beginner", "In a .robot file, `Input Text id:email priya@example.com` (with single spaces) fails. Why?",
    ["id: is not a locator", "Keywords and arguments must be separated by at least two spaces or a tab", "Input Text doesn't exist", "Emails need quotes"], 1,
    "With single spaces Robot reads the whole line as one keyword name.", "robot-framework-basics-install-syntax-and-first-test"),
  q("fw-62", R, "Beginner", "In Robot Framework, what is `@{USERS}`?",
    ["A single value", "A list variable", "A dictionary variable", "An environment variable"], 1,
    "${} is a scalar, @{} a list, &{} a dictionary, %{} an environment variable.", "robot-framework-basics-install-syntax-and-first-test"),
  q("fw-63", R, "Intermediate", "What is the Robot Framework equivalent of a page object?",
    ["A test suite", "A resource file holding one page's locators and keywords", "A variable file", "log.html"], 1,
    "Resource files group a page's variables and user keywords.", "robot-framework-keywords-resources-and-page-objects"),
  q("fw-64", R, "Intermediate", "What does the [Template] setting do in a Robot test case?",
    ["Formats the report", "Runs one keyword for each data row in the test, making it data-driven", "Imports a library", "Marks the test as a draft"], 1,
    "Templates turn rows of arguments into repeated keyword calls.", "robot-framework-keywords-resources-and-page-objects"),
  q("fw-65", R, "Intermediate", "A Python library method `price_should_include_tax` is used in Robot as…",
    ["price_should_include_tax()", "Price Should Include Tax", "PriceShouldIncludeTax", "It must be registered in XML first"], 1,
    "Robot matches keyword names ignoring case, spaces and underscores.", "extending-robot-framework-with-python-libraries"),
  q("fw-66", R, "Intermediate", "How does a custom Python keyword make a Robot test fail?",
    ["Return False", "Raise an exception, such as AssertionError, with a clear message", "Print FAIL", "Call exit(0)"], 1,
    "The exception fails the keyword and its message appears in log.html.", "extending-robot-framework-with-python-libraries"),
  q("fw-67", R, "Intermediate", "Which Robot library is used for REST API tests?",
    ["SeleniumLibrary", "RequestsLibrary", "AppiumLibrary", "OperatingSystem"], 1,
    "RequestsLibrary wraps Python's requests with keywords like GET On Session.", "robot-framework-for-api-and-mobile-tests"),
  q("fw-68", R, "Intermediate", "Which command runs only Robot tests tagged smoke?",
    ["robot --tag smoke tests/", "robot --include smoke tests/", "robot -m smoke tests/", "robot --only smoke tests/"], 1,
    "--include and --exclude select tests by tag.", "running-robot-tags-variables-reports-and-pabot"),
  q("fw-69", R, "Intermediate", "Which tool runs Robot Framework suites in parallel?",
    ["pytest-xdist", "pabot", "rebot", "Selenium Grid alone"], 1,
    "pabot splits suites across processes; rebot only merges results.", "running-robot-tags-variables-reports-and-pabot"),
  q("fw-70", R, "Beginner", "Which Robot output shows every keyword, argument and screenshot for debugging?",
    ["report.html", "log.html", "output.xml", "robot.log"], 1,
    "log.html has the keyword-level detail; report.html is the summary.", "running-robot-tags-variables-reports-and-pabot"),

  /* ── API, mobile, CI ── */
  q("fw-80", X, "Intermediate", "Why wrap HTTP calls in API client classes instead of calling requests or Rest Assured in tests?",
    ["It's required by the libraries", "URLs, headers and auth live in one place; tests read like business actions", "It disables logging", "It makes calls asynchronous"], 1,
    "Same reasoning as page objects, applied to the API.", "adding-an-api-layer-to-the-framework"),
  q("fw-81", X, "Advanced", "A UI checkout test spends two minutes creating a user and filling a cart through screens. What's the framework fix?",
    ["Increase the timeout", "Create the user and cart through the API, then test checkout in the UI", "Run it less often", "Use Excel data"], 1,
    "API setup is fast and stable; keep the UI for the behaviour under test.", "adding-an-api-layer-to-the-framework"),
  q("fw-82", X, "Intermediate", "In a framework that tests web and mobile, what decides whether an Appium or a browser session is created?",
    ["The test name", "Config (platform, device, app) read by the driver factory", "The report", "Gherkin tags only"], 1,
    "The factory reads config and builds the right driver; tests don't change.", "adding-mobile-with-appium-to-the-same-framework"),
  q("fw-83", C, "Intermediate", "A common CI setup for a framework is…",
    ["Full regression on every commit, nothing at night", "Smoke tests on every pull request and full regression nightly", "Only manual runs", "Regression once a release"], 1,
    "Fast feedback on PRs and wide coverage overnight.", "running-the-framework-in-ci-jenkins-and-github-actions"),
  q("fw-84", C, "Intermediate", "How should a framework get the staging admin password in CI?",
    ["From a properties file in Git", "From an environment variable set from the CI secret store", "Hard-coded in BaseTest", "From the test report"], 1,
    "Secrets stay out of the repository and are injected at run time.", "running-the-framework-in-ci-jenkins-and-github-actions"),
  q("fw-85", C, "Intermediate", "What changes in the framework to run the same tests on Selenium Grid?",
    ["Every page object", "Only driver creation: RemoteWebDriver / webdriver.Remote with the Grid URL", "The test data", "The assertions"], 1,
    "A well-layered framework isolates the change to the driver factory.", "parallel-runs-and-selenium-grid"),
  q("fw-86", C, "Advanced", "pytest-xdist runs tests in separate processes. Which problem can still break parallel runs?",
    ["Fixtures being shared between processes", "Tests changing the same server-side data, such as one shared user account", "pytest.ini markers", "Function-scoped fixtures"], 1,
    "Processes isolate memory, not the application's data; give each test its own data.", "parallel-runs-and-selenium-grid"),
  q("fw-87", C, "Intermediate", "Which of these belongs in a test, not a page object?",
    ["The email field locator", "Waiting for the button to be clickable", "Assert that the heading equals “Welcome, Priya”", "Typing into the password field"], 2,
    "Pages expose actions and data; tests decide pass or fail.", "framework-best-practices-and-common-mistakes"),
  q("fw-88", C, "Advanced", "Asked “what would you improve in your framework?”, which answer is strongest?",
    ["“Nothing, it's perfect”", "“Add more tools”", "A specific change with a measured result, such as moving data setup to the API and cutting the run from 90 to 35 minutes", "“Rewrite it in another language”"], 2,
    "Interviewers look for concrete, measured impact.", "explaining-your-framework-in-an-interview"),
];

// String.raw helpers for code blocks.
function java(s: TemplateStringsArray, ...v: unknown[]) { return String.raw(s, ...v); }
function py(s: TemplateStringsArray, ...v: unknown[]) { return String.raw(s, ...v); }

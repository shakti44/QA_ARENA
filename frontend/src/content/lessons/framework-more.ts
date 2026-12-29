import type { Lesson } from "../types";

// Framework Development course, modules 4–7: BDD frameworks, Robot Framework, API and mobile layers, CI and the capstone.
// Tool-dependent code is marked `needs`; the Python state/API examples that use only the standard library are run by the checker.
const java = String.raw;
const py = String.raw;

export const frameworkMore: Lesson[] = [
  /* ─────────────── Module 4: BDD frameworks ─────────────── */
  {
    slug: "bdd-framework-in-java-cucumber-with-testng",
    title: "BDD framework in Java: Cucumber with TestNG",
    minutes: 13,
    objectives: ["Add Cucumber on top of the existing page objects", "Share the driver between steps with a context object", "Run features through a TestNG runner and tags"],
    blocks: [
      { type: "p", text: "A BDD layer doesn't replace your framework; it sits **on top** of it. Feature files describe behaviour, step definitions translate each line into calls to the page objects you already have, and hooks start and stop the browser." },
      { type: "code", lang: "text", caption: "What gets added to the Java project", code: "src/test/\n├── java/com/shop/\n│   ├── context/   TestContext.java       driver + shared data for one scenario\n│   ├── hooks/     Hooks.java             @Before / @After\n│   ├── steps/     LoginSteps.java, CartSteps.java\n│   └── runners/   TestRunner.java\n└── resources/features/\n    ├── login.feature\n    └── cart.feature" },
      { type: "code", lang: "gherkin", caption: "features/login.feature", code: "@smoke\nFeature: Login\n  Registered shoppers can sign in to see their account.\n\n  Background:\n    Given the shopper is on the login page\n\n  Scenario: Valid login shows a welcome message\n    When they sign in as \"priya@example.com\" with \"Secret123!\"\n    Then they see the heading \"Welcome, Priya\"\n\n  Scenario Outline: Invalid login shows an error\n    When they sign in as \"<email>\" with \"<password>\"\n    Then they see the error \"<message>\"\n\n    Examples:\n      | email             | password   | message                   |\n      | priya@example.com | wrong      | Invalid email or password |\n      |                   | Secret123! | Email is required         |" },
      { type: "code", lang: "java", caption: "TestContext.java and Hooks.java", needs: "Cucumber 7 + Selenium 4 + PicoContainer", code: java`// One TestContext per scenario. cucumber-picocontainer creates it and injects it
// into every step class and hook that asks for it in its constructor.
public class TestContext {
    public WebDriver driver;
    public final Map<String, Object> data = new HashMap<>();   // values shared between steps
}

public class Hooks {
    private final TestContext ctx;
    public Hooks(TestContext ctx) { this.ctx = ctx; }

    @Before
    public void start() {
        Config cfg = Config.load(System.getProperty("env", "qa"));
        ctx.driver = DriverFactory.create(cfg);
        ctx.driver.get(cfg.get("baseUrl"));
    }

    @After
    public void stop(Scenario scenario) {
        if (scenario.isFailed()) {
            byte[] png = ((TakesScreenshot) ctx.driver).getScreenshotAs(OutputType.BYTES);
            scenario.attach(png, "image/png", scenario.getName());
        }
        ctx.driver.quit();
    }
}` },
      { type: "code", lang: "java", caption: "LoginSteps.java: steps call page objects, nothing else", needs: "Cucumber 7 + Selenium 4 + PicoContainer", code: java`public class LoginSteps {
    private final TestContext ctx;
    private LoginPage login;
    private HomePage home;

    public LoginSteps(TestContext ctx) { this.ctx = ctx; }

    @Given("the shopper is on the login page")
    public void onLoginPage() { login = new LoginPage(ctx.driver); }

    @When("they sign in as {string} with {string}")
    public void signIn(String email, String password) {
        login.loginExpectingError(email, password);
        home = new HomePage(ctx.driver);
    }

    @Then("they see the heading {string}")
    public void seeHeading(String expected) { Assert.assertEquals(home.heading(), expected); }

    @Then("they see the error {string}")
    public void seeError(String expected) { Assert.assertEquals(login.errorMessage(), expected); }
}` },
      { type: "code", lang: "java", caption: "TestRunner.java", needs: "Cucumber 7 + TestNG", code: java`@CucumberOptions(
    features = "src/test/resources/features",
    glue = {"com.shop.steps", "com.shop.hooks"},
    plugin = {"pretty", "html:target/cucumber.html", "io.qameta.allure.cucumber7jvm.AllureCucumber7Jvm"},
    tags = "not @wip")
public class TestRunner extends AbstractTestNGCucumberTests {

    @Override
    @DataProvider(parallel = true)          // run scenarios in parallel
    public Object[][] scenarios() { return super.scenarios(); }
}` },
      { type: "code", lang: "bash", caption: "Running", code: "mvn test -Dtest=TestRunner\nmvn test -Dtest=TestRunner -Dcucumber.filter.tags=\"@smoke\"" },
      { type: "callout", tone: "warn", title: "Thin steps", text: "If a step definition has locators, waits or loops, the framework is leaking upward. Steps should read like the Gherkin line: one or two calls to page objects and an assertion." },
      { type: "callout", tone: "interview", title: "How do steps share state?", text: "“Through dependency injection: cucumber-picocontainer creates one TestContext per scenario and passes it to every step class and hook, so the driver and scenario data are shared without static fields, which also keeps parallel runs safe.”" },
    ],
    keyPoints: ["BDD sits on top of page objects; it doesn't replace them.", "A TestContext injected by PicoContainer shares the driver and data per scenario.", "Hooks start the browser and attach screenshots on failure.", "A TestNG runner with parallel scenarios and tag filters runs the suite."],
    quiz: [
      { q: "How should Cucumber step classes share the WebDriver?", options: ["A public static field", "A context object injected per scenario (for example PicoContainer)", "A new driver in each step", "Through feature files"], answer: 1, why: "Injection gives each scenario its own shared context, safe in parallel." },
      { q: "What belongs in a step definition?", options: ["Locators and waits", "A few page-object calls and an assertion", "Thread.sleep", "Database setup scripts"], answer: 1, why: "Steps translate Gherkin to page-object calls." },
    ],
  },
  {
    slug: "bdd-framework-in-python-pytest-bdd-and-behave",
    title: "BDD framework in Python: pytest-bdd and behave",
    minutes: 13,
    objectives: ["Bind Gherkin steps to Python with pytest-bdd", "Reuse pytest fixtures inside steps", "Know how behave differs"],
    blocks: [
      { type: "p", text: "Python has two popular BDD tools. **pytest-bdd** turns scenarios into pytest tests, so your existing fixtures, markers, parallel runs and reports keep working. **behave** is a separate runner with its own `environment.py` hooks and a shared `context` object." },
      { type: "code", lang: "text", caption: "Project additions for pytest-bdd", code: "tests/\n├── conftest.py              driver, settings, page fixtures (already there)\n├── features/\n│   └── login.feature\n└── step_defs/\n    └── test_login_steps.py" },
      { type: "code", lang: "python", caption: "tests/step_defs/test_login_steps.py", needs: "pytest-bdd + Selenium", code: py`from pytest_bdd import given, parsers, scenarios, then, when
from framework.pages.login_page import LoginPage

scenarios("../features/login.feature")     # one pytest test per scenario


@given("the shopper is on the login page", target_fixture="login_page")
def on_login_page(driver):                  # driver is the normal pytest fixture
    return LoginPage(driver)


@when(parsers.parse('they sign in as "{email}" with "{password}"'), target_fixture="result")
def sign_in(login_page, email, password):
    return login_page.login_expecting_error(email, password)


@then(parsers.parse('they see the error "{message}"'))
def see_error(result, message):
    assert result.error == message` },
      { type: "p", text: "`target_fixture` is how pytest-bdd shares state: the step's return value becomes a fixture that later steps request by name." },
      { type: "code", lang: "bash", caption: "Running", code: "pytest tests/step_defs -m smoke -n 4\npytest tests/step_defs --gherkin-terminal-reporter -v" },
      { type: "h", text: "The same thing in behave" },
      { type: "code", lang: "python", caption: "features/steps/login_steps.py and features/environment.py", needs: "behave + Selenium", code: py`# features/steps/login_steps.py
from behave import given, then, when
from framework.pages.login_page import LoginPage


@given("the shopper is on the login page")
def step_on_login(context):
    context.login = LoginPage(context.driver)


@when('they sign in as "{email}" with "{password}"')
def step_sign_in(context, email, password):
    context.login.login_expecting_error(email, password)


@then('they see the error "{message}"')
def step_see_error(context, message):
    assert context.login.error == message


# features/environment.py: behave's hooks
from selenium import webdriver


def before_scenario(context, scenario):
    context.driver = webdriver.Chrome()


def after_scenario(context, scenario):
    context.driver.quit()` },
      { type: "table", head: ["", "pytest-bdd", "behave"], rows: [
        ["Runner", "pytest", "behave's own"],
        ["Shared state", "Fixtures (target_fixture)", "The context object"],
        ["Hooks", "Fixtures and pytest hooks", "environment.py"],
        ["Parallel", "pytest-xdist", "Needs extra tools"],
        ["Best when", "You already use pytest", "The whole suite is BDD"],
      ] },
      { type: "callout", tone: "interview", title: "Which would you pick?", text: "“pytest-bdd if the team already has a pytest framework, because fixtures, markers, xdist and reports carry over; behave if the project is BDD-first and the team likes its simple context object.”" },
    ],
    keyPoints: ["pytest-bdd turns scenarios into pytest tests and reuses fixtures.", "target_fixture passes a step's result to later steps.", "behave uses its own runner, environment.py hooks and a context object.", "Choose by what the rest of the framework uses."],
    quiz: [
      { q: "In pytest-bdd, how does a When step pass its result to a Then step?", options: ["A global variable", "target_fixture makes the return value a fixture", "The context object", "It can't"], answer: 1, why: "target_fixture registers the return value under a fixture name." },
      { q: "Where do behave's before/after hooks live?", options: ["conftest.py", "features/environment.py", "pytest.ini", "steps/__init__.py"], answer: 1, why: "behave reads hooks from environment.py." },
    ],
  },
  {
    slug: "sharing-state-between-steps-safely",
    title: "Sharing state between steps safely",
    minutes: 9,
    objectives: ["Explain why static or global state breaks BDD suites", "Use a per-scenario context", "See the bug a shared context causes"],
    blocks: [
      { type: "p", text: "Steps in one scenario need to share things: the driver, a created order id, the last API response. The rule: **one fresh context per scenario**, never a global that every scenario writes to." },
      { type: "p", text: "This small Python simulation runs two scenarios with a global dictionary, then with a fresh context each time. Watch the second scenario pick up the first one's order." },
      { type: "code", lang: "python", code: py`SHARED = {}                       # the mistake: one dict for every scenario


def create_order(ctx, item):
    ctx["order"] = f"order for {item}"


def check_no_order_yet(ctx):
    return "no order" if "order" not in ctx else f"leftover: {ctx['order']}"


# Scenario A creates an order; scenario B expects a clean start.
create_order(SHARED, "headphones")
print("shared:", check_no_order_yet(SHARED))

# The fix: each scenario gets a brand-new context.
for name in ["A", "B"]:
    ctx = {}
    if name == "A":
        create_order(ctx, "headphones")
    else:
        print("fresh:", check_no_order_yet(ctx))` },
      { type: "code", lang: "text", caption: "Output", code: "shared: leftover: order for headphones\nfresh: no order" },
      { type: "list", items: [
        "**Java Cucumber**: a TestContext class injected by PicoContainer (or Spring) per scenario.",
        "**pytest-bdd**: function-scoped fixtures and target_fixture.",
        "**behave**: attributes on `context` set in steps are cleared after each scenario.",
        "**Robot Framework**: `Set Test Variable` for one test, `Set Suite Variable` only when you mean it.",
      ] },
      { type: "callout", tone: "warn", title: "Parallel makes it worse", text: "A shared global already makes tests depend on order. With parallel runs, two scenarios write to it at the same time and failures become random. Per-scenario context is what makes BDD suites parallel-safe." },
    ],
    keyPoints: ["Share state within a scenario, never across scenarios.", "Each tool has a per-scenario mechanism: injected context, fixtures, behave context, test variables.", "Global state causes order-dependent and parallel-only failures."],
    quiz: [
      { q: "Scenario B fails only when it runs after scenario A. What's the likely cause?", options: ["Slow network", "State shared across scenarios", "A typo in Gherkin", "Too many tags"], answer: 1, why: "Leftover state from A leaks into B." },
    ],
  },

  /* ─────────────── Module 5: Robot Framework ─────────────── */
  {
    slug: "robot-framework-basics-install-syntax-and-first-test",
    title: "Robot Framework basics: install, syntax and first test",
    minutes: 12,
    objectives: ["Install Robot Framework and SeleniumLibrary", "Read the sections of a .robot file", "Write and run a first test"],
    blocks: [
      { type: "p", text: "**Robot Framework** is an open-source, keyword-driven framework written in Python. Tests are plain-text tables of keywords, so manual testers can read and write them, while engineers extend it with Python libraries. It's widely used for web (SeleniumLibrary or Browser library), API (RequestsLibrary) and mobile (AppiumLibrary) testing." },
      { type: "code", lang: "bash", caption: "Install", code: "python3 -m venv .venv && source .venv/bin/activate\npip install robotframework robotframework-seleniumlibrary robotframework-requests" },
      { type: "h", text: "A .robot file has sections" },
      { type: "table", head: ["Section", "Holds"], rows: [
        ["*** Settings ***", "Libraries, resource files, suite setup and teardown, tags"],
        ["*** Variables ***", "Values like ${URL} and @{USERS}"],
        ["*** Test Cases ***", "The tests: each is a list of keywords"],
        ["*** Keywords ***", "Your own keywords, built from other keywords"],
      ] },
      { type: "code", lang: "text", caption: "tests/login.robot", needs: "Robot Framework + SeleniumLibrary", code: "*** Settings ***\nLibrary           SeleniumLibrary\nSuite Setup       Open Browser    ${URL}    ${BROWSER}\nSuite Teardown    Close All Browsers\n\n*** Variables ***\n${URL}        https://qa.shop.example.com/login\n${BROWSER}    chrome\n\n*** Test Cases ***\nValid Login Shows Welcome\n    [Tags]    smoke\n    Input Text        id:email       priya@example.com\n    Input Password    id:password    Secret123!\n    Click Button      css:button[type='submit']\n    Element Text Should Be    tag:h1    Welcome, Priya" },
      { type: "p", text: "Separate keywords and their arguments with **at least two spaces** (or a tab). A single space is part of the name, so `Input Text` is one keyword, and `Input Text    id:email` is a keyword plus an argument." },
      { type: "code", lang: "bash", caption: "Run it", code: "robot tests/login.robot\n# writes output.xml, log.html and report.html in the current folder" },
      { type: "callout", tone: "tip", title: "Variables syntax", text: "`${NAME}` is a single value, `@{NAME}` a list, `&{NAME}` a dictionary. Override any variable from the command line: `robot --variable BROWSER:firefox tests/`." },
      { type: "callout", tone: "interview", title: "What is Robot Framework?", text: "“A generic, keyword-driven test framework in Python. Tests are readable keyword tables; libraries like SeleniumLibrary, RequestsLibrary and AppiumLibrary provide the keywords; and it produces log and report HTML out of the box.”" },
    ],
    keyPoints: ["Robot Framework is keyword-driven and written in Python.", "Sections: Settings, Variables, Test Cases, Keywords.", "Two or more spaces separate a keyword from its arguments.", "Every run produces output.xml, log.html and report.html."],
    quiz: [
      { q: "What separates a keyword from its arguments in a .robot file?", options: ["A comma", "Two or more spaces or a tab", "A semicolon", "Parentheses"], answer: 1, why: "A single space is part of the keyword's name." },
      { q: "Which section declares SeleniumLibrary?", options: ["*** Variables ***", "*** Settings ***", "*** Test Cases ***", "*** Keywords ***"], answer: 1, why: "Libraries and resources are imported in Settings." },
    ],
  },
  {
    slug: "robot-framework-keywords-resources-and-page-objects",
    title: "Robot Framework keywords, resources and page objects",
    minutes: 12,
    objectives: ["Write user keywords with arguments", "Organise them into resource files per page", "Keep test cases business-readable"],
    blocks: [
      { type: "p", text: "Low-level keywords (`Input Text`, `Click Button`) in every test are Robot's version of copy-paste. Wrap them into **user keywords** that speak the business language, and put each page's keywords and locators in its own **resource file**: Robot's page objects." },
      { type: "code", lang: "text", caption: "Project layout", code: "robot-shop/\n├── resources/\n│   ├── common.resource          browser setup, config variables\n│   ├── login_page.resource      locators + keywords for login\n│   └── cart_page.resource\n├── libraries/\n│   └── DataHelper.py            custom Python keywords\n├── data/\n│   └── users.csv\n└── tests/\n    ├── login.robot\n    └── cart.robot" },
      { type: "code", lang: "text", caption: "resources/login_page.resource", needs: "Robot Framework + SeleniumLibrary", code: "*** Settings ***\nLibrary    SeleniumLibrary\n\n*** Variables ***\n${EMAIL_FIELD}       id:email\n${PASSWORD_FIELD}    id:password\n${LOGIN_BUTTON}      css:button[type='submit']\n${ERROR_BOX}         css:[role='alert']\n\n*** Keywords ***\nLog In As\n    [Arguments]    ${email}    ${password}\n    Input Text        ${EMAIL_FIELD}       ${email}\n    Input Password    ${PASSWORD_FIELD}    ${password}\n    Click Button      ${LOGIN_BUTTON}\n\nLogin Error Should Be\n    [Arguments]    ${expected}\n    Wait Until Element Is Visible    ${ERROR_BOX}\n    Element Text Should Be    ${ERROR_BOX}    ${expected}" },
      { type: "code", lang: "text", caption: "tests/login.robot now reads like a test case document", needs: "Robot Framework + SeleniumLibrary", code: "*** Settings ***\nResource          ../resources/common.resource\nResource          ../resources/login_page.resource\nTest Setup        Open Shop At Login Page\nTest Teardown     Close Browser\n\n*** Test Cases ***\nValid Login Shows Welcome\n    [Tags]    smoke\n    Log In As    priya@example.com    Secret123!\n    Page Heading Should Be    Welcome, Priya\n\nWrong Password Shows Error\n    Log In As    priya@example.com    wrong\n    Login Error Should Be    Invalid email or password" },
      { type: "h", text: "Data-driven tests with a template" },
      { type: "code", lang: "text", caption: "One keyword, many rows", needs: "Robot Framework + SeleniumLibrary", code: "*** Test Cases ***\nInvalid Logins\n    [Template]    Login Should Fail With\n    priya@example.com    wrong         Invalid email or password\n    ${EMPTY}             Secret123!    Email is required\n\n*** Keywords ***\nLogin Should Fail With\n    [Arguments]    ${email}    ${password}    ${message}\n    Log In As    ${email}    ${password}\n    Login Error Should Be    ${message}" },
      { type: "callout", tone: "tip", title: "Waits", text: "SeleniumLibrary keywords don't all wait. Use `Wait Until Element Is Visible` before reading, or set `Set Selenium Implicit Wait` once. The newer **Browser library** (Playwright-based) waits automatically, like Playwright itself." },
    ],
    keyPoints: ["User keywords wrap low-level steps into business language.", "Resource files per page hold locators and keywords: Robot's page objects.", "[Template] runs one keyword for many data rows.", "Wait explicitly with SeleniumLibrary, or use the Browser library."],
    quiz: [
      { q: "What's the Robot Framework equivalent of a page object?", options: ["A test case", "A resource file with a page's locators and keywords", "output.xml", "A tag"], answer: 1, why: "Resource files group a page's variables and keywords." },
      { q: "What does [Template] do in a test case?", options: ["Formats the report", "Runs the named keyword once per data row", "Imports a library", "Skips the test"], answer: 1, why: "Templates turn a test into data-driven rows." },
    ],
  },
  {
    slug: "extending-robot-framework-with-python-libraries",
    title: "Extending Robot Framework with Python libraries",
    minutes: 10,
    objectives: ["Write a custom keyword library in Python", "Import it into a suite", "Know when to write Python instead of more keywords"],
    blocks: [
      { type: "p", text: "Any Python function can become a Robot keyword. Put it in a class or module, import it under `Library`, and its function names become keywords (`create_unique_email` → `Create Unique Email`). Use Python for logic that's awkward in keyword tables: calculations, parsing, database calls, generating data." },
      { type: "code", lang: "python", caption: "libraries/DataHelper.py: plain Python, so you can unit-test it", code: py`import random
import string


class DataHelper:
    """Keywords: Create Unique Email, Price Should Include Tax."""

    def __init__(self, seed=None):
        self._rand = random.Random(seed)

    def create_unique_email(self, prefix="qa"):
        tag = "".join(self._rand.choices(string.ascii_lowercase + string.digits, k=6))
        return f"{prefix}.{tag}@example.com"

    def price_should_include_tax(self, net, total, rate="0.20"):
        expected = round(float(net) * (1 + float(rate)), 2)
        if round(float(total), 2) != expected:
            raise AssertionError(f"Expected total {expected:.2f} but was {float(total):.2f}")


helper = DataHelper(seed=7)
email = helper.create_unique_email("shopper")
print(email.startswith("shopper.") and email.endswith("@example.com"))
helper.price_should_include_tax("50.00", "60.00")
try:
    helper.price_should_include_tax("50.00", "59.00")
except AssertionError as e:
    print(e)` },
      { type: "code", lang: "text", caption: "Output", code: "True\nExpected total 60.00 but was 59.00" },
      { type: "code", lang: "text", caption: "Using it in a suite", needs: "Robot Framework", code: "*** Settings ***\nLibrary    ../libraries/DataHelper.py\n\n*** Test Cases ***\nNew Shopper Can Register\n    ${email}=    Create Unique Email    shopper\n    Register With    ${email}    Secret123!\n    Price Should Include Tax    50.00    60.00" },
      { type: "list", items: [
        "Raise `AssertionError` (or any exception) to fail the keyword; its message appears in log.html.",
        "Arguments arrive as strings unless you add type hints (`def f(self, net: float)`), which Robot converts for you.",
        "Keep libraries free of Robot imports where possible so you can test them with pytest.",
      ] },
      { type: "callout", tone: "interview", title: "Custom keywords: Robot or Python?", text: "“Robot keywords for readable flows built from existing keywords; a Python library for logic, data generation, parsing or anything with loops and conditions, because it's easier to write, debug and unit-test.”" },
    ],
    keyPoints: ["Python functions become keywords; underscores become spaces.", "Import with Library path/to/File.py.", "Raise exceptions to fail; messages appear in the log.", "Put logic in Python, flows in keywords."],
    quiz: [
      { q: "A Python method `create_unique_email` in a library is called from Robot as…", options: ["createUniqueEmail", "Create Unique Email", "create-unique-email()", "It can't be called"], answer: 1, why: "Robot matches keyword names ignoring case, spaces and underscores." },
      { q: "How does a Python keyword make a Robot test fail?", options: ["Return False", "Raise an exception such as AssertionError", "Print FAIL", "Call sys.exit(0)"], answer: 1, why: "An exception fails the keyword and the test." },
    ],
  },
  {
    slug: "robot-framework-for-api-and-mobile-tests",
    title: "Robot Framework for API and mobile tests",
    minutes: 10,
    objectives: ["Test REST APIs with RequestsLibrary", "Drive mobile apps with AppiumLibrary", "Combine API setup with UI checks"],
    blocks: [
      { type: "p", text: "The same keyword style works beyond the browser. **RequestsLibrary** wraps Python's requests; **AppiumLibrary** talks to an Appium server for Android and iOS apps." },
      { type: "code", lang: "text", caption: "tests/api/products.robot", needs: "Robot Framework + RequestsLibrary", code: "*** Settings ***\nLibrary    RequestsLibrary\nSuite Setup    Create Session    shop    ${API}    verify=True\n\n*** Variables ***\n${API}    https://api.qa.shop.example.com\n\n*** Test Cases ***\nList Products Returns Items\n    ${resp}=    GET On Session    shop    /products    params=limit=5\n    Status Should Be    200    ${resp}\n    Length Should Be    ${resp.json()}[items]    5\n\nCreate Order Needs Auth\n    ${resp}=    POST On Session    shop    /orders    json={\"sku\": \"HP-1\"}    expected_status=401\n    Should Be Equal    ${resp.json()}[error]    unauthorized" },
      { type: "code", lang: "text", caption: "tests/mobile/login.robot", needs: "Robot Framework + AppiumLibrary + Appium server", code: "*** Settings ***\nLibrary    AppiumLibrary\nTest Setup       Open Application    http://127.0.0.1:4723\n...    platformName=Android    appium:automationName=UiAutomator2\n...    appium:app=${CURDIR}/../../apps/shop.apk\nTest Teardown    Close Application\n\n*** Test Cases ***\nLogin On Android\n    Input Text       accessibility_id=email       priya@example.com\n    Input Text       accessibility_id=password    Secret123!\n    Click Element    accessibility_id=login\n    Wait Until Page Contains    Welcome, Priya" },
      { type: "callout", tone: "tip", title: "API for setup, UI for the check", text: "Create the user and cart through RequestsLibrary in Test Setup, then use SeleniumLibrary only for the behaviour under test. The suite gets faster and less flaky, exactly as in a Java or pytest framework." },
    ],
    keyPoints: ["RequestsLibrary: sessions, GET/POST On Session, status and JSON checks.", "AppiumLibrary: Open Application with capabilities, then element keywords.", "`...` continues a long line.", "Use API keywords for setup and UI keywords for the behaviour under test."],
    quiz: [
      { q: "Which library adds REST API keywords to Robot Framework?", options: ["SeleniumLibrary", "RequestsLibrary", "AppiumLibrary", "Collections"], answer: 1, why: "RequestsLibrary wraps the Python requests package." },
    ],
  },
  {
    slug: "running-robot-tags-variables-reports-and-pabot",
    title: "Running Robot: tags, variables, reports and pabot",
    minutes: 9,
    objectives: ["Select tests by tag", "Override variables per environment", "Run suites in parallel with pabot"],
    blocks: [
      { type: "code", lang: "bash", caption: "Everyday commands", code: "robot --include smoke tests/                       # only tests tagged smoke\nrobot --exclude wip tests/                         # skip work in progress\nrobot --variable ENV:staging --variable BROWSER:firefox tests/\nrobot --variablefile config/staging.py tests/      # many variables from a file\nrobot --outputdir results --rerunfailed results/output.xml tests/\npabot --processes 4 --outputdir results tests/     # parallel (pip install robotframework-pabot)" },
      { type: "list", items: [
        "**report.html**: the summary: pass/fail by suite and tag, for managers.",
        "**log.html**: every keyword, argument, screenshot and message, for debugging.",
        "**output.xml**: the raw results; `rebot` merges several into one report and CI plugins read it.",
        "SeleniumLibrary takes a screenshot automatically when a keyword fails (`Run-on-failure`).",
      ] },
      { type: "code", lang: "python", caption: "config/staging.py: a variable file is just Python", needs: "Robot Framework", code: py`URL = "https://staging.shop.example.com"
BROWSER = "chrome"
TIMEOUT = "15s"` },
      { type: "callout", tone: "warn", title: "pabot and shared data", text: "pabot runs suites in separate processes. Tests that rely on the same user or cart will collide; give each suite its own data, as in any parallel framework." },
      { type: "callout", tone: "interview", title: "Robot vs pytest", text: "“Robot for keyword-driven, readable suites that manual testers can contribute to, with great logs for free. pytest when the team writes Python and wants fixtures, plugins and full control. Many teams use Robot for acceptance tests and pytest for API and lower-level checks.”" },
    ],
    keyPoints: ["--include/--exclude select by tag.", "--variable or a variable file switches environments.", "log.html for debugging, report.html for summaries, output.xml for tools.", "pabot runs suites in parallel; isolate test data."],
    quiz: [
      { q: "Which file shows every keyword and its arguments for debugging?", options: ["report.html", "log.html", "output.xml", "robot.yaml"], answer: 1, why: "log.html has the full keyword-level detail." },
      { q: "What does pabot add?", options: ["Mobile keywords", "Parallel execution", "Excel support", "API mocking"], answer: 1, why: "pabot runs Robot suites in parallel processes." },
    ],
  },

  /* ─────────────── Module 6: API and mobile layers ─────────────── */
  {
    slug: "adding-an-api-layer-to-the-framework",
    title: "Adding an API layer to the framework",
    minutes: 12,
    objectives: ["Write a small API client class used by tests", "Use the API for fast test setup", "Structure API tests in Java and Python"],
    blocks: [
      { type: "p", text: "An API layer gives the framework two things: **API tests** in their own right, and **fast setup** for UI tests (create a user or order by API, then check the screen). Wrap HTTP calls in client classes so tests never build URLs or headers themselves." },
      { type: "p", text: "This runnable example starts a tiny fake shop API on your machine, then uses a client class against it, the same shape you'd use with the real service." },
      { type: "code", lang: "python", file: "shop_client.py", code: py`import json
import urllib.request


class ShopClient:
    """All HTTP details live here; tests call methods with business names."""

    def __init__(self, base_url, token=None):
        self.base_url = base_url.rstrip("/")
        self.token = token

    def _call(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.base_url + path, data=data, method=method)
        req.add_header("Content-Type", "application/json")
        if self.token:
            req.add_header("Authorization", f"Bearer {self.token}")
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read() or b"null")

    def create_cart(self, items):
        return self._call("POST", "/carts", {"items": items})

    def get_cart(self, cart_id):
        return self._call("GET", f"/carts/{cart_id}")
` },
      { type: "code", lang: "python", file: "conftest.py", code: py`import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest
from shop_client import ShopClient

CARTS = {}


class FakeShop(BaseHTTPRequestHandler):
    def _send(self, status, body):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        cart_id = str(len(CARTS) + 1)
        CARTS[cart_id] = body["items"]
        self._send(201, {"id": cart_id, "count": len(body["items"])})

    def do_GET(self):
        cart_id = self.path.rsplit("/", 1)[-1]
        self._send(200, {"id": cart_id, "items": CARTS[cart_id]})

    def log_message(self, *args):
        pass


@pytest.fixture(scope="session")
def api():
    server = HTTPServer(("127.0.0.1", 0), FakeShop)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield ShopClient(f"http://127.0.0.1:{server.server_port}")
    server.shutdown()
` },
      { type: "code", lang: "python", file: "test_cart_api.py", command: "pytest -q test_cart_api.py", code: py`def test_create_cart_returns_id_and_count(api):
    status, body = api.create_cart(["HP-1", "MS-2"])
    assert status == 201
    assert body["count"] == 2


def test_cart_can_be_read_back(api):
    _, created = api.create_cart(["KB-9"])
    status, body = api.get_cart(created["id"])
    assert status == 200
    assert body["items"] == ["KB-9"]
` },
      { type: "code", lang: "text", caption: "Output", code: "..                                                                       [100%]\n2 passed in 0.52s" },
      { type: "h", text: "The Java shape with Rest Assured" },
      { type: "code", lang: "java", caption: "CartClient.java", needs: "Rest Assured 5 + Java 17", code: java`public class CartClient {
    private final RequestSpecification spec;

    public CartClient(Config cfg, String token) {
        spec = new RequestSpecBuilder()
            .setBaseUri(cfg.get("apiUrl"))
            .setContentType(ContentType.JSON)
            .addHeader("Authorization", "Bearer " + token)
            .build();
    }

    public Response createCart(List<String> items) {
        return given().spec(spec).body(Map.of("items", items)).post("/carts");
    }
}

// In a UI test: set up through the API, check through the UI
String cartId = new CartClient(CFG, token).createCart(List.of("HP-1")).then().statusCode(201)
    .extract().path("id");
new CartPage(DriverManager.get()).open(cartId);` },
      { type: "callout", tone: "interview", title: "Why an API layer in a UI framework?", text: "“Setting up data through the API takes milliseconds instead of a minute of clicking, and it's not flaky. We keep the UI for the behaviour we're actually testing, which made our suite several times faster.”" },
    ],
    keyPoints: ["Client classes hide URLs, headers and auth from tests.", "Use the API for setup and the UI for the behaviour under test.", "Rest Assured RequestSpecification in Java, a requests/urllib client in Python.", "API tests and UI tests share config and data builders."],
    quiz: [
      { q: "Why create test data through the API in a UI test?", options: ["APIs are more fun", "It's faster and less flaky than clicking through screens", "The UI can't create data", "To skip assertions"], answer: 1, why: "API setup is quick and reliable." },
    ],
  },
  {
    slug: "adding-mobile-with-appium-to-the-same-framework",
    title: "Adding mobile with Appium to the same framework",
    minutes: 11,
    objectives: ["Reuse config, data and reporting for mobile tests", "Build a driver factory that creates Appium sessions", "Write screen objects for Android and iOS"],
    blocks: [
      { type: "p", text: "Mobile tests slot into the same structure: the config says which platform and device; the driver factory builds an **Appium** session instead of a browser; **screen objects** replace page objects. Data, reporting and CI stay the same." },
      { type: "code", lang: "java", caption: "Mobile branch of the driver factory", needs: "Appium java-client 9 + Appium server", code: java`public static AppiumDriver createMobile(Config cfg) throws MalformedURLException {
    URL server = new URL(cfg.get("appiumUrl"));          // http://127.0.0.1:4723
    if (cfg.get("platform").equals("android")) {
        UiAutomator2Options o = new UiAutomator2Options()
            .setDeviceName(cfg.get("device"))
            .setApp(cfg.get("app"));
        return new AndroidDriver(server, o);
    }
    XCUITestOptions o = new XCUITestOptions()
        .setDeviceName(cfg.get("device"))
        .setApp(cfg.get("app"));
    return new IOSDriver(server, o);
}` },
      { type: "code", lang: "python", caption: "screens/login_screen.py: one class, both platforms", needs: "Appium-Python-Client + Appium server", code: py`from appium.webdriver.common.appiumby import AppiumBy


class LoginScreen:
    # accessibility ids are shared by both apps, so one locator works on both
    EMAIL = (AppiumBy.ACCESSIBILITY_ID, "email")
    PASSWORD = (AppiumBy.ACCESSIBILITY_ID, "password")
    LOGIN = (AppiumBy.ACCESSIBILITY_ID, "login")

    def __init__(self, driver):
        self.driver = driver

    def login_as(self, email, password):
        self.driver.find_element(*self.EMAIL).send_keys(email)
        self.driver.find_element(*self.PASSWORD).send_keys(password)
        self.driver.find_element(*self.LOGIN).click()` },
      { type: "list", items: [
        "Ask developers for **accessibility ids** on key elements: one locator for Android and iOS.",
        "Where platforms differ, keep two locators in the screen object and pick by `platform`.",
        "Run on emulators and simulators in CI; use a device cloud (BrowserStack, Sauce Labs, LambdaTest) for real devices.",
        "Keep mobile suites smaller: mobile runs are slower, so push detailed checks down to the API.",
      ] },
      { type: "callout", tone: "tip", title: "Practise without a device", text: "The Mobile Testing Lab and the mobile element playground in QA Arena let you practise locators, swipes and popups in the browser before setting up Appium." },
    ],
    keyPoints: ["Config picks platform and device; the factory builds an Appium session.", "Screen objects are page objects for apps.", "Accessibility ids give one locator for both platforms.", "Reuse data, reporting and CI from the web framework."],
    quiz: [
      { q: "Which locator strategy most often works unchanged on Android and iOS?", options: ["Absolute XPath", "Accessibility id", "Screen coordinates", "Class name"], answer: 1, why: "Apps can expose the same accessibility id on both platforms." },
    ],
  },

  /* ─────────────── Module 7: Running and growing ─────────────── */
  {
    slug: "running-the-framework-in-ci-jenkins-and-github-actions",
    title: "Running the framework in CI: Jenkins and GitHub Actions",
    minutes: 11,
    objectives: ["Run the suite on every pull request and nightly", "Pass environment and secrets from CI", "Publish reports as build artifacts"],
    blocks: [
      { type: "p", text: "A framework proves its value in CI: **smoke tests on every pull request**, **full regression nightly**, reports attached to every run. CI passes the environment and secrets; the framework reads them through config." },
      { type: "code", lang: "yaml", caption: ".github/workflows/tests.yml (Python framework)", code: "name: tests\non:\n  pull_request:\n  schedule:\n    - cron: \"0 2 * * *\"          # nightly regression at 02:00 UTC\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: \"3.12\"\n      - run: pip install -r requirements.txt\n      - name: Run tests\n        env:\n          SHOP_HEADLESS: \"true\"\n          SHOP_ADMIN_PASSWORD: ${{ secrets.SHOP_ADMIN_PASSWORD }}\n        run: |\n          MARK=$([ \"${{ github.event_name }}\" = \"schedule\" ] && echo regression || echo smoke)\n          pytest -m \"$MARK\" -n 4 --env staging --alluredir=allure-results\n      - uses: actions/upload-artifact@v4\n        if: always()\n        with:\n          name: allure-results\n          path: allure-results" },
      { type: "code", lang: "groovy", caption: "Jenkinsfile (Java framework)", code: "pipeline {\n  agent any\n  parameters {\n    choice(name: 'ENV', choices: ['qa', 'staging'])\n    choice(name: 'SUITE', choices: ['testng-smoke.xml', 'testng-regression.xml'])\n  }\n  triggers { cron('H 2 * * *') }\n  stages {\n    stage('Test') {\n      steps {\n        withCredentials([string(credentialsId: 'shop-admin', variable: 'SHOP_ADMIN_PASSWORD')]) {\n          sh \"mvn -B test -Denv=${params.ENV} -Dsuite=${params.SUITE} -Dheadless=true\"\n        }\n      }\n    }\n  }\n  post {\n    always {\n      allure results: [[path: 'target/allure-results']]\n      junit 'target/surefire-reports/*.xml'\n    }\n  }\n}" },
      { type: "list", items: [
        "Run headless in CI; keep the window size fixed so layouts match.",
        "`if: always()` / `post { always }` keeps reports even when tests fail, which is when you need them.",
        "Fail the build on test failures; don't let a red suite become normal.",
        "Robot Framework: run `robot` or `pabot` and publish `output.xml` with the Robot Framework Jenkins plugin.",
      ] },
      { type: "callout", tone: "tip", title: "More detail", text: "The CI/CD course covers pipelines, triggers, Docker and Selenium Grid in depth. This lesson shows only what the framework needs from CI." },
    ],
    keyPoints: ["Smoke on pull requests, regression nightly.", "CI passes environment and secrets; config reads them.", "Always publish reports, especially on failure.", "Headless, fixed window size, fail the build on red."],
    quiz: [
      { q: "Why upload reports with `if: always()`?", options: ["To save storage", "So reports exist even when tests fail", "It's required by GitHub", "To run tests twice"], answer: 1, why: "Failed runs are exactly when the report matters." },
    ],
  },
  {
    slug: "parallel-runs-and-selenium-grid",
    title: "Parallel runs and Selenium Grid",
    minutes: 10,
    objectives: ["Run tests in parallel in TestNG and pytest", "Point the driver factory at a Selenium Grid", "Know what makes tests parallel-safe"],
    blocks: [
      { type: "p", text: "Parallel runs cut a two-hour suite to twenty minutes, but only if the framework is ready: one driver per thread or process, no shared data, and no test that depends on another." },
      { type: "table", head: ["", "Java + TestNG", "Python + pytest", "Robot Framework"], rows: [
        ["Turn it on", "parallel=\"methods\" thread-count=\"4\" in testng.xml", "pytest -n 4 (pytest-xdist)", "pabot --processes 4"],
        ["Isolation", "Threads: ThreadLocal driver", "Processes: each has its own fixtures", "Processes per suite"],
        ["Data", "Unique data per test", "Unique data per test", "Unique data per suite"],
      ] },
      { type: "h", text: "Selenium Grid: many browsers on other machines" },
      { type: "code", lang: "bash", caption: "A local Grid with Docker", code: "docker run -d -p 4444:4444 --shm-size=2g selenium/standalone-chrome:latest\n# then set gridUrl=http://localhost:4444 in config" },
      { type: "code", lang: "java", caption: "Driver factory: local or remote", needs: "Selenium 4", code: java`String grid = cfg.getOptional("gridUrl");
if (grid != null) {
    return new RemoteWebDriver(new URL(grid), options);   // same options, runs on the Grid
}
return new ChromeDriver(options);` },
      { type: "code", lang: "python", caption: "The pytest fixture, local or remote", needs: "Selenium 4", code: py`from selenium import webdriver


def make_driver(settings):
    options = webdriver.ChromeOptions()
    if settings.headless:
        options.add_argument("--headless=new")
    if settings.grid_url:
        return webdriver.Remote(command_executor=settings.grid_url, options=options)
    return webdriver.Chrome(options=options)` },
      { type: "callout", tone: "warn", title: "Parallel-safe checklist", text: "No static driver, no shared login account that tests change, no test that needs another to run first, unique names for created data, and files written to per-test paths." },
    ],
    keyPoints: ["TestNG threads, pytest-xdist processes, pabot processes.", "ThreadLocal or per-process drivers; unique data per test.", "RemoteWebDriver / webdriver.Remote point the same code at a Grid.", "A Grid in Docker is one command."],
    quiz: [
      { q: "What change lets the same tests run on Selenium Grid?", options: ["Rewrite them in BDD", "Create a RemoteWebDriver with the Grid URL in the driver factory", "Add Thread.sleep", "Use Excel data"], answer: 1, why: "Only driver creation changes; tests stay the same." },
    ],
  },
  {
    slug: "framework-best-practices-and-common-mistakes",
    title: "Framework best practices and common mistakes",
    minutes: 10,
    objectives: ["Spot the mistakes that make frameworks hard to maintain", "Apply a short checklist when reviewing framework code", "Keep the framework healthy as it grows"],
    blocks: [
      { type: "table", head: ["Mistake", "Why it hurts", "Do instead"], rows: [
        ["Thread.sleep / time.sleep", "Slow when the app is fast, flaky when it's slow", "Explicit waits in BasePage"],
        ["Assertions inside page objects", "Pages can't be reused for negative tests", "Pages return data; tests assert"],
        ["Static or global driver", "Breaks in parallel", "ThreadLocal or fixtures"],
        ["Tests depending on each other", "One failure cascades; can't run alone", "Each test creates its own data"],
        ["Huge utility classes", "Nobody knows where anything is", "Small helpers grouped by purpose"],
        ["Hard-coded URLs and passwords", "Can't switch env; secrets leak", "Config files and env variables"],
        ["Every check through the UI", "Slow suite", "API for setup and many checks"],
        ["Retrying everything", "Hides real bugs", "Retry once, only infrastructure, and track it"],
        ["Absolute XPath", "Breaks on any layout change", "ids, data-testid, accessible names"],
        ["No one owns the framework", "It rots", "Code review and a small backlog of framework work"],
      ] },
      { type: "h", text: "Review checklist for a new test" },
      { type: "list", ordered: true, items: [
        "Can it run alone, in any order, in parallel?",
        "Does it create and clean up its own data?",
        "Are locators and waits only in page or screen objects?",
        "Does the name say what behaviour it checks?",
        "Does a failure message tell you what went wrong without opening the code?",
      ] },
      { type: "callout", tone: "interview", title: "“What would you improve in your framework?”", text: "Pick a real, measurable one: “Moved test-data setup to the API, which cut the regression run from 90 to 35 minutes” or “Replaced sleeps with waits in BasePage, which took flaky failures from about 8% to under 1%.”" },
    ],
    keyPoints: ["No sleeps, no static drivers, no assertions in pages.", "Independent tests with their own data.", "Config for environments, env vars for secrets.", "Review new tests with a short checklist."],
    quiz: [
      { q: "Which practice most improves parallel safety?", options: ["Longer sleeps", "Each test creating its own data and its own driver", "Running tests alphabetically", "One shared admin account"], answer: 1, why: "Isolation lets tests run at the same time." },
    ],
  },
  {
    slug: "explaining-your-framework-in-an-interview",
    title: "Explaining your framework in an interview",
    minutes: 9,
    objectives: ["Explain a framework in two minutes, outside in", "Prepare for the common follow-up questions", "Back claims with numbers"],
    blocks: [
      { type: "p", text: "“Explain your framework” is asked in nearly every automation interview. Interviewers want to hear structure, reasons and results, not a list of tools." },
      { type: "h", text: "A two-minute structure" },
      { type: "list", ordered: true, items: [
        "**Context**: what the app is and what the suite covers (“an e-commerce web app and its REST API; about 600 tests”).",
        "**Type and stack**: “a hybrid framework: Java 17, Selenium 4, TestNG, Rest Assured, Cucumber for the business-facing suites, Maven, Allure, Jenkins.”",
        "**Layers**: config per environment → driver factory with ThreadLocal → page objects with a BasePage of waits → data from JSON and builders, API for setup → tests and step definitions → listeners for screenshots and retries.",
        "**Execution**: TestNG groups, smoke on pull requests, regression nightly, 4–8 threads on Selenium Grid in Docker.",
        "**Reporting**: Allure with screenshots and logs, results posted to the team channel.",
        "**Your contribution and a number**: what you built or improved and what it changed.",
      ] },
      { type: "h", text: "Follow-ups to prepare" },
      { type: "table", head: ["Question", "Short answer to have ready"], rows: [
        ["How do you handle synchronisation?", "Explicit waits wrapped in BasePage; no sleeps"],
        ["How do you run in parallel?", "TestNG parallel methods / pytest-xdist with a driver per thread or process"],
        ["How do you manage test data?", "Builders and JSON files, unique data per test, API for setup and cleanup"],
        ["How do you switch environments?", "Properties/YAML per environment, chosen with -Denv or --env; secrets from env vars"],
        ["How do you deal with flaky tests?", "Find the cause (waits, data, environment), quarantine if needed, retry once only for infrastructure"],
        ["Why hybrid and not pure BDD?", "BDD only where business people read the scenarios; plain tests elsewhere are faster to write"],
        ["Robot Framework or pytest?", "Robot when non-coders contribute; pytest when engineers own the suite"],
      ] },
      { type: "callout", tone: "tip", title: "Draw it", text: "If there's a whiteboard or shared screen, draw the layers as boxes: Tests on top, Pages/Steps, then Driver, Config, Data and Utilities underneath, Reports and CI on the side. It makes the explanation easy to follow." },
    ],
    keyPoints: ["Context → type and stack → layers → execution → reporting → your impact.", "Prepare short answers on waits, parallel, data, environments and flakiness.", "Always finish with a measurable result."],
    quiz: [
      { q: "What's the best way to end your framework explanation?", options: ["List more tools", "A measurable improvement you made", "Say it has no problems", "Ask the interviewer's framework"], answer: 1, why: "A concrete result shows impact." },
    ],
  },
  {
    slug: "project-build-a-hybrid-framework-from-scratch",
    title: "Project: build a hybrid framework from scratch",
    minutes: 20,
    objectives: ["Build a working hybrid framework end to end", "Cover web, API and data-driven tests in one repo", "Have something real to show in interviews"],
    blocks: [
      { type: "p", text: "Put the course together by building your own framework against a public practice site (for example QA Arena's element playground, or any demo shop you're allowed to test). Pick **Java** or **Python**; the steps are the same. Push it to GitHub so you can link it on your CV." },
      { type: "h", text: "Milestones" },
      { type: "list", ordered: true, items: [
        "**Skeleton**: Maven or venv project, folders from this course, one passing dummy test, README with how to run.",
        "**Config**: qa and staging files, -Denv / --env, browser and headless overridable, a missing-key error.",
        "**Driver**: factory for Chrome and Firefox, headless option, ThreadLocal (Java) or a function fixture (Python).",
        "**Pages**: BasePage with waits, 3 page objects, one shared component (header or menu).",
        "**Tests**: 5 UI tests that read like user journeys, with assertions only in tests.",
        "**Data-driven**: one test fed from CSV or JSON with at least 4 rows, readable names per row.",
        "**API**: a client class and 3 API tests; one UI test that creates its data through the API.",
        "**BDD or keywords**: either 2 Cucumber/pytest-bdd scenarios on top of the pages, or a small Robot Framework suite for the same flows.",
        "**Evidence**: screenshot on failure, logs, an Allure or HTML report.",
        "**Execution**: smoke and regression groups or markers, parallel run, a GitHub Actions workflow that runs smoke on every push and uploads the report.",
      ] },
      { type: "h", text: "Definition of done" },
      { type: "list", items: [
        "`mvn test -Dsuite=testng-smoke.xml` or `pytest -m smoke` passes from a fresh clone, following only the README.",
        "Tests pass in parallel with 4 workers, twice in a row.",
        "Breaking one locator on purpose fails exactly the tests that use it, with a screenshot and a clear message.",
        "No sleeps, no hard-coded URLs or passwords, no assertions in page objects.",
      ] },
      { type: "callout", tone: "tip", title: "Write it up", text: "Add a short ARCHITECTURE section to the README with the layer diagram and three design decisions you made and why. That page is what you'll talk through in interviews." },
      { type: "callout", tone: "interview", title: "Use it in interviews", text: "Being able to say “here's a framework I built, here's why it's structured this way, and here's what broke and how I fixed it” is stronger than any list of tools on a CV." },
    ],
    keyPoints: ["Build it in milestones: skeleton, config, driver, pages, tests, data, API, BDD/keywords, evidence, CI.", "Done means a fresh clone runs, parallel runs pass, failures carry evidence.", "Document the architecture and your decisions."],
    quiz: [
      { q: "Which check best proves the framework is parallel-safe?", options: ["It passes once on your laptop", "It passes with 4 workers twice in a row", "It has many tests", "It uses BDD"], answer: 1, why: "Repeated parallel passes show isolation works." },
    ],
  },
];

import type { Lesson } from "../types";

const java = String.raw;
const CUKE = "Cucumber 7 + TestNG + Selenium (Maven project)";

export const bddLessons: Lesson[] = [
  {
    slug: "bdd-vs-tdd",
    title: "BDD vs TDD",
    minutes: 10,
    objectives: ["Explain TDD's red-green-refactor cycle", "Explain BDD and the “three amigos”", "Know when BDD helps and when it's overhead"],
    blocks: [
      { type: "h", text: "TDD: test-driven development" },
      { type: "p", text: "A **developer** practice: write a failing unit test (**red**), write just enough code to pass it (**green**), then clean up the code (**refactor**). Repeat in small steps. The tests are code, written for developers." },
      { type: "h", text: "BDD: behaviour-driven development" },
      { type: "p", text: "A **team** practice that grew out of TDD. Before building a feature, the business (product owner), development and testing (the **three amigos**) agree on concrete **examples** of how it should behave, written in plain language everyone can read. Those examples become automated acceptance tests." },
      { type: "code", lang: "gherkin", code: `Feature: Free delivery

  Scenario: Orders of ₹500 or more ship free
    Given my cart total is ₹500
    When I go to checkout
    Then the delivery charge is ₹0` },
      { type: "table", head: ["", "TDD", "BDD"], rows: [
        ["Focus", "Code correctness (units)", "Business behaviour (features)"],
        ["Written by", "Developers", "Product, dev and QA together"],
        ["Language", "Programming language", "Gherkin (Given/When/Then) + code behind it"],
        ["Readers", "Developers", "Everyone, including non-technical stakeholders"],
        ["Tools", "JUnit, TestNG, pytest", "Cucumber, SpecFlow, Behave, pytest-bdd"],
      ] },
      { type: "callout", tone: "warn", title: "BDD isn't “tests in Gherkin”", text: "The value is the **conversation** that produces shared examples. If testers write feature files alone after development, you get the cost of an extra layer (feature files + step definitions) without the collaboration benefit." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“BDD vs TDD?” TDD is a developer design technique (red-green-refactor); BDD is a collaboration practice producing living documentation in Gherkin, automated with Cucumber. “Which have you used?” Be honest about how your team actually worked." },
    ],
    keyPoints: ["TDD: red → green → refactor, developer-focused.", "BDD: shared examples agreed by the three amigos, written in Gherkin.", "Cucumber automates Gherkin scenarios.", "Without the conversation, BDD is just an extra layer."],
    quiz: [
      { q: "The “three amigos” are…", options: ["Three testers", "Business, development and testing", "Three browsers", "Given, When, Then"], answer: 1, why: "The perspectives that agree on examples." },
    ],
  },
  {
    slug: "gherkin-feature-scenario-given-when-then",
    title: "Gherkin: Feature, Scenario, Given–When–Then",
    minutes: 12,
    objectives: ["Write feature files with correct Gherkin keywords", "Use Background, And/But and data tables", "Write declarative, business-level steps"],
    blocks: [
      { type: "code", lang: "gherkin", file: "src/test/resources/features/login.feature", code: `Feature: Login
  As a registered customer
  I want to sign in
  So that I can see my orders

  Background:
    Given I am on the login page

  Scenario: Successful login
    Given I am a registered customer
    When I sign in with valid credentials
    Then I see my dashboard
    And I see a welcome message with my name

  Scenario: Locked account
    Given my account is locked
    When I sign in with valid credentials
    Then I see the message "Your account is locked. Contact support."
    But I am not signed in

  Scenario: Register with details
    When I register with:
      | name  | Asha              |
      | email | asha@example.com  |
      | city  | Pune              |
    Then my profile shows city "Pune"` },
      { type: "table", head: ["Keyword", "Meaning"], rows: [
        ["`Feature`", "The capability, plus an optional user-story description"],
        ["`Scenario` (or `Example`)", "One concrete example of behaviour"],
        ["`Given`", "Context: the state before the action"],
        ["`When`", "The action or event"],
        ["`Then`", "The expected outcome"],
        ["`And` / `But`", "Continue the previous step type"],
        ["`Background`", "Steps run before **every** scenario in the file"],
        ["`| table |`", "Data table passed to a step"],
        ["`\"\"\"`", "Doc string: a multi-line text argument"],
        ["`#`", "Comment"],
      ] },
      { type: "h", text: "Declarative, not imperative" },
      { type: "code", lang: "gherkin", caption: "✗ Imperative: UI clicks in Gherkin", code: `Scenario: Login
  Given I open "https://shop.example.com/login"
  When I type "asha@example.com" into the "email" field
  And I type "Valid#123" into the "password" field
  And I click the button with id "submit"
  Then the element ".dashboard-header" is visible` },
      { type: "code", lang: "gherkin", caption: "✓ Declarative: behaviour in business language", code: `Scenario: Login
  Given I am a registered customer
  When I sign in with valid credentials
  Then I see my dashboard` },
      { type: "p", text: "The declarative version survives UI redesigns, reads like a requirement, and pushes the “how” into step definitions and page objects where it belongs." },
      { type: "callout", tone: "tip", title: "Good scenario habits", text: "One behaviour per scenario. Three to seven steps. One `When`. Write in the first person or about a named persona, consistently. Keep Background short, or readers forget it's there." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What is Background?” Common Given steps for every scenario in the file. “Declarative vs imperative steps?” Show the two examples above. Interviewers love candidates who keep UI details out of Gherkin." },
    ],
    keyPoints: ["Feature → Scenarios → Given/When/Then (And/But).", "Background runs before each scenario; data tables and doc strings pass data.", "Write declarative steps about behaviour, not clicks.", "One behaviour and one When per scenario."],
    quiz: [
      { q: "Which keyword describes the action?", options: ["Given", "When", "Then", "Background"], answer: 1, why: "When = the event or action." },
      { q: "Steps shared by every scenario in a file go in…", options: ["Examples", "Background", "Hooks only", "Feature description"], answer: 1, why: "Background runs before each scenario." },
    ],
  },
  {
    slug: "scenario-outline-and-examples",
    title: "Scenario Outline and Examples",
    minutes: 9,
    objectives: ["Run one scenario with many data rows", "Use multiple Examples tables with tags", "Know when a data table fits better"],
    blocks: [
      { type: "code", lang: "gherkin", code: `Scenario Outline: Password rules
  When I register with password "<password>"
  Then I see "<message>"

  Examples: valid
    | password   | message                  |
    | Valid#123  | Account created          |
    | Abcdef#12  | Account created          |

  @negative
  Examples: invalid
    | password   | message                                   |
    | short#1    | Password must be at least 8 characters    |
    | alllower#1 | Password needs an uppercase letter        |
    | NoDigits#  | Password needs a number                   |` },
      { type: "p", text: "Cucumber runs the outline **once per row** (five times here), replacing each `<placeholder>` with the row's value. Reports show each row as its own scenario." },
      { type: "list", items: [
        "Tags on an `Examples` block apply to its rows, so `--tags \"not @negative\"` runs only the valid ones.",
        "Column names must match the placeholders exactly.",
        "Use outlines for the **same behaviour with different data** (boundary values, equivalence classes).",
        "If rows describe genuinely different behaviours, write separate scenarios: readability beats brevity.",
      ] },
      { type: "table", head: ["", "Scenario Outline + Examples", "Data table in a step"], rows: [
        ["Runs", "Whole scenario once per row", "Once; the table is one argument"],
        ["Use for", "Repeating a test with different data", "Passing structured input (a form, a list of items)"],
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Scenario vs Scenario Outline?” An outline is a template run once per Examples row. “Examples vs data table?” Examples repeat the scenario; a data table is input to one step." },
    ],
    keyPoints: ["Scenario Outline + Examples = one run per row.", "<placeholders> must match column names.", "Tag Examples blocks to filter rows.", "Data tables pass structured input to a single step."],
    quiz: [
      { q: "An outline has 2 Examples tables with 3 and 4 rows. How many scenario runs?", options: ["2", "7", "12", "1"], answer: 1, why: "3 + 4 = 7." },
    ],
  },
  {
    slug: "step-definitions-and-glue",
    title: "Step definitions and glue",
    minutes: 13,
    objectives: ["Write step definitions with Cucumber expressions", "Share state between steps with dependency injection", "Connect steps to page objects"],
    blocks: [
      { type: "p", text: "A **step definition** is a Java method whose annotation matches a Gherkin step. The **glue** setting tells Cucumber which packages to scan for them." },
      { type: "code", lang: "java", file: "src/test/java/com/acme/steps/LoginSteps.java", needs: CUKE, code: java`public class LoginSteps {
    private final TestContext ctx;                 // injected by cucumber-picocontainer
    private LoginPage login;

    public LoginSteps(TestContext ctx) {
        this.ctx = ctx;
    }

    @Given("I am on the login page")
    public void onLoginPage() {
        login = new LoginPage(ctx.driver()).open();
    }

    @Given("I am a registered customer")
    public void registeredCustomer() {
        ctx.user = TestData.registeredUser();
    }

    @When("I sign in with valid credentials")
    public void signInValid() {
        login.loginAs(ctx.user.email(), ctx.user.password());
    }

    @Then("I see the message {string}")
    public void iSeeMessage(String expected) {
        Assert.assertEquals(login.flashMessage(), expected);
    }

    @When("I add {int} {string} to the cart")          // When I add 2 "Wireless Mouse" to the cart
    public void addToCart(int qty, String product) {
        new ProductPage(ctx.driver()).add(product, qty);
    }

    @When("I register with:")
    public void registerWith(Map<String, String> details) {   // vertical data table → Map
        new RegisterPage(ctx.driver()).register(details.get("name"), details.get("email"), details.get("city"));
    }
}` },
      { type: "table", head: ["Cucumber expression", "Matches", "Java type"], rows: [
        ["`{string}`", "`\"Pune\"` (quoted)", "String"],
        ["`{int}`", "`42`", "int / Integer"],
        ["`{float}` / `{double}`", "`19.99`", "float / double"],
        ["`{word}`", "`Pune` (one word, no quotes)", "String"],
        ["`I have (a|an) item`", "Alternatives in a regex-style group", "—"],
      ] },
      { type: "h", text: "Sharing state between step classes" },
      { type: "code", lang: "java", file: "src/test/java/com/acme/steps/TestContext.java", needs: CUKE + " + cucumber-picocontainer", code: java`public class TestContext {                 // one new instance per scenario
    public User user;
    public String orderId;

    public WebDriver driver() {
        return DriverManager.get();
    }
}` },
      { type: "p", text: "With `cucumber-picocontainer` (or Spring/Guice) on the classpath, Cucumber creates one `TestContext` per scenario and passes it into every step class's constructor. Never use static fields to share state: they leak between scenarios and break parallel runs." },
      { type: "callout", tone: "warn", title: "Common errors", text: "**Undefined step**: no annotation matches (Cucumber prints a snippet to paste). **Ambiguous step**: two definitions match the same text; make one more specific. **Glue not found**: check the `glue` package in the runner." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you share data between steps in different classes?” Dependency injection with PicoContainer and a context object, never statics. “What happens with duplicate step definitions?” AmbiguousStepDefinitionsException." },
    ],
    keyPoints: ["@Given/@When/@Then methods match Gherkin steps via Cucumber expressions.", "{string}, {int}, {float}, {word} capture parameters.", "Share state with a DI context object (PicoContainer), not statics.", "Steps delegate to page objects; keep them thin."],
    quiz: [
      { q: "Matches `\"Pune\"` including the quotes in the step text:", options: ["{word}", "{string}", "{int}", "{text}"], answer: 1, why: "{string} matches a quoted string." },
    ],
  },
  {
    slug: "hooks-and-tags",
    title: "Hooks and tags",
    minutes: 10,
    objectives: ["Use @Before, @After and step hooks", "Attach screenshots to Cucumber reports on failure", "Select scenarios with tag expressions"],
    blocks: [
      { type: "code", lang: "java", file: "src/test/java/com/acme/steps/Hooks.java", needs: CUKE, code: java`public class Hooks {

    @Before(order = 0)
    public void startBrowser() {
        DriverManager.start(System.getProperty("browser", "chrome"));
    }

    @Before(value = "@api", order = 1)          // only for scenarios tagged @api
    public void apiToken() {
        TokenManager.token();
    }

    @After
    public void tearDown(Scenario scenario) {
        if (scenario.isFailed()) {
            byte[] png = ((TakesScreenshot) DriverManager.get()).getScreenshotAs(OutputType.BYTES);
            scenario.attach(png, "image/png", scenario.getName());   // shows in the Cucumber report
        }
        DriverManager.quit();
    }

    @AfterStep
    public void afterEachStep(Scenario scenario) {
        // e.g. log the URL, or screenshot every step in debug mode
    }
}` },
      { type: "list", items: [
        "`@Before` / `@After` run around **each scenario**; `@BeforeStep` / `@AfterStep` around each step.",
        "`order`: lower runs first for Before, last for After.",
        "`@BeforeAll` / `@AfterAll` (static methods) run once for the whole run.",
        "Hooks can be filtered by tag expression, e.g. `@Before(\"@ui and not @headless\")`.",
      ] },
      { type: "h", text: "Tags" },
      { type: "code", lang: "gherkin", code: `@checkout @regression
Feature: Checkout

  @smoke
  Scenario: Pay with saved card
    ...

  @wip
  Scenario: Pay with UPI
    ...` },
      { type: "table", head: ["Tag expression", "Runs"], rows: [
        ["`@smoke`", "Scenarios tagged smoke (tags on a Feature apply to all its scenarios)"],
        ["`@smoke and @checkout`", "Both tags"],
        ["`@smoke or @sanity`", "Either"],
        ["`not @wip`", "Everything except wip"],
        ["`(@smoke or @regression) and not @flaky`", "Grouped logic"],
      ] },
      { type: "code", lang: "bash", needs: CUKE, code: "mvn test -Dcucumber.filter.tags=\"@smoke and not @wip\"" },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you take screenshots on failure in Cucumber?” An `@After` hook with `Scenario`, `scenario.isFailed()` and `scenario.attach(...)`. “How do you run only smoke tests?” Tags with `cucumber.filter.tags`, including and/or/not expressions." },
    ],
    keyPoints: ["@Before/@After per scenario, @BeforeStep/@AfterStep per step, @BeforeAll/@AfterAll once.", "Conditional hooks via tag expressions; order controls sequence.", "scenario.attach adds screenshots to reports.", "Tag expressions: and, or, not, parentheses."],
    quiz: [
      { q: "Run smoke scenarios except work-in-progress:", options: ["@smoke or @wip", "@smoke and not @wip", "not @smoke", "@wip"], answer: 1, why: "Combine with and + not." },
    ],
  },
  {
    slug: "runner-options-and-parallel-runs",
    title: "Runner options and parallel runs",
    minutes: 11,
    objectives: ["Configure a TestNG Cucumber runner", "Generate reports and rerun failures", "Run scenarios in parallel"],
    blocks: [
      { type: "code", lang: "java", file: "src/test/java/com/acme/runners/TestRunner.java", needs: CUKE, code: java`@CucumberOptions(
        features = "src/test/resources/features",
        glue = {"com.acme.steps"},
        tags = "not @wip",
        plugin = {
                "pretty",
                "html:target/cucumber-report.html",
                "json:target/cucumber.json",
                "rerun:target/failed.txt",                                  // failed scenarios list
                "io.qameta.allure.cucumber7jvm.AllureCucumber7Jvm"
        },
        monochrome = true,
        dryRun = false                                                     // true = check steps exist without running
)
public class TestRunner extends AbstractTestNGCucumberTests {

    @Override
    @DataProvider(parallel = true)                                         // scenarios run in parallel
    public Object[][] scenarios() {
        return super.scenarios();
    }
}` },
      { type: "table", head: ["Option", "Purpose"], rows: [
        ["`features`", "Where feature files live (folder, file, or `file.feature:12` for one scenario)"],
        ["`glue`", "Packages with step definitions and hooks"],
        ["`tags`", "Default tag filter (override with `-Dcucumber.filter.tags`)"],
        ["`plugin`", "Report formats: pretty, html, json, junit, rerun, Allure"],
        ["`dryRun`", "Find undefined steps quickly without opening browsers"],
        ["`monochrome`", "Readable console output"],
      ] },
      { type: "h", text: "Re-running only failures" },
      { type: "code", lang: "java", file: "FailedRunner.java", needs: CUKE, code: java`@CucumberOptions(features = "@target/failed.txt", glue = {"com.acme.steps"})
public class FailedRunner extends AbstractTestNGCucumberTests {}` },
      { type: "h", text: "Parallel execution" },
      { type: "list", items: [
        "With the TestNG runner, `@DataProvider(parallel = true)` runs scenarios in parallel; the pool size comes from `dataproviderthreadcount` (Surefire config or testng.xml).",
        "JUnit 5 Platform runner: set `cucumber.execution.parallel.enabled=true` in `junit-platform.properties`.",
        "Requirements: ThreadLocal drivers, a DI context per scenario, unique test data, no statics.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Explain the Cucumber runner options.” features, glue, tags, plugin, dryRun, monochrome. “How do you rerun failed scenarios?” The rerun plugin writes failed.txt, and a second runner uses `@target/failed.txt`. “How do you run in parallel?” Override `scenarios()` with `parallel = true`." },
    ],
    keyPoints: ["@CucumberOptions: features, glue, tags, plugin, dryRun, monochrome.", "Reports: html, json, junit, Allure; rerun plugin + @failed.txt for retries.", "Parallel: DataProvider(parallel = true) with thread-safe drivers and context.", "dryRun quickly finds undefined steps."],
    quiz: [
      { q: "Check every step has a definition without running tests:", options: ["monochrome = true", "dryRun = true", "strict = false", "tags = \"@all\""], answer: 1, why: "dryRun validates glue without executing." },
    ],
  },
];

import type { Lesson } from "../types";

const sh = String.raw;
const GIT = "Git 2.30+";
const JENKINS = "Jenkins with the Pipeline plugin";
const D = "$";   // lets Groovy ${...} appear inside template strings

/** Git: stash, cherry-pick, tags and squashing. */
export const gitMore: Lesson[] = [
  {
    slug: "stash-and-cherry-pick",
    title: "Stash and cherry-pick",
    minutes: 8,
    objectives: [
      "Park unfinished work with git stash and bring it back",
      "Copy a single commit to another branch with cherry-pick",
    ],
    blocks: [
      { type: "h", text: "git stash: put work aside" },
      { type: "p", text: "You're halfway through a new test when someone asks you to fix a broken one on `main`. Your changes aren't ready to commit. **Stash** saves them and gives you a clean working folder." },
      { type: "code", lang: "bash", needs: GIT, code: sh`git stash push -m "half-done checkout tests"   # save changes, clean the folder
git switch main                                 # fix the urgent thing
# … commit and push the fix …
git switch feature/checkout-tests
git stash list                                  # stash@{0}: On feature/…: half-done checkout tests
git stash pop                                   # re-apply and remove from the stash list` },
      { type: "table", head: ["Command", "Does"], rows: [
        ["`git stash` / `git stash push -m \"msg\"`", "Save tracked changes (add `-u` for new, untracked files too)"],
        ["`git stash list`", "Show saved stashes"],
        ["`git stash pop`", "Re-apply the latest and drop it"],
        ["`git stash apply stash@{1}`", "Re-apply a specific stash and keep it"],
        ["`git stash drop` / `clear`", "Delete one / all stashes"],
      ] },
      { type: "callout", tone: "warn", title: "New files aren't stashed by default", text: "A brand-new test file that was never added stays behind. Use `git stash -u` to include untracked files." },
      { type: "h", text: "git cherry-pick: copy one commit" },
      { type: "p", text: "A fix was committed on a feature branch, but the release branch needs it **now**, without the rest of the feature. Cherry-pick copies that one commit onto your current branch as a new commit." },
      { type: "code", lang: "bash", needs: GIT, code: sh`git log --oneline feature/payments      # find the fix: e.g. 4f2a9c1 Fix flaky card-decline test
git switch release/2.4
git cherry-pick 4f2a9c1
# conflicts? fix the files, then:
git add . && git cherry-pick --continue      # or: git cherry-pick --abort` },
      { type: "callout", tone: "interview", title: "When to use cherry-pick", text: "Hotfixes and back-porting a fix to a release branch. Don't use it to move whole features: the same change then exists as two different commits, which confuses later merges." },
    ],
    keyPoints: [
      "git stash saves uncommitted work; stash pop brings it back. Use -u for untracked files.",
      "git cherry-pick <hash> copies one commit onto the current branch.",
      "Cherry-pick for hotfixes and back-ports, not for moving features.",
    ],
    quiz: [
      { q: "You stash, but your new untracked test file is still in the folder. Why?", options: ["Stash is broken", "Untracked files need git stash -u", "The file is too big", "You must commit first"], answer: 1, why: "By default stash only saves tracked changes." },
      { q: "Which applies one specific commit from another branch to the current branch?", options: ["git merge", "git rebase", "git cherry-pick", "git stash apply"], answer: 2, why: "cherry-pick copies a single commit." },
    ],
  },
  {
    slug: "tags-and-squashing-commits",
    title: "Tags and squashing commits",
    minutes: 7,
    objectives: [
      "Mark releases with annotated tags",
      "Squash several commits into one before merging",
    ],
    blocks: [
      { type: "h", text: "Tags: names for important commits" },
      { type: "p", text: "A **tag** permanently names a commit, usually a release: `v2.4.0`. Testers use tags to know exactly which code a test run or bug report refers to, and to check out an old release to reproduce a bug." },
      { type: "code", lang: "bash", needs: GIT, code: sh`git tag -a v2.4.0 -m "Release 2.4.0"   # annotated tag: author, date, message
git push origin v2.4.0                  # tags aren't pushed by default
git tag --list "v2.*"
git switch --detach v2.3.1              # look at an old release to reproduce a bug` },
      { type: "h", text: "Squashing: tidy history before merging" },
      { type: "p", text: "A feature branch often ends with commits like “wip”, “fix typo”, “try again”. **Squashing** combines them into one meaningful commit, so `main`'s history reads as a list of real changes." },
      { type: "list", items: [
        "**Squash and merge** button on GitHub/GitLab pull requests: the simplest and most common way.",
        "**Interactive rebase** locally: `git rebase -i main` opens a list of your commits; change `pick` to `squash` (or `s`) on the ones to fold into the commit above.",
        "**Soft reset:** `git reset --soft main` then one `git commit` turns all branch changes into a single commit.",
      ] },
      { type: "code", lang: "text", caption: "git rebase -i main", code: sh`pick 1a2b3c4 Add checkout page object
squash 5d6e7f8 wip
squash 9a8b7c6 fix locator typo
squash 3c2b1a0 address review comments` },
      { type: "callout", tone: "warn", title: "Squashing rewrites history", text: "Like any rebase, only squash commits on your own branch that nobody else has built on, and push with `--force-with-lease`." },
    ],
    keyPoints: [
      "Annotated tags (git tag -a) mark releases; push them explicitly.",
      "Squash combines small commits into one before merging; squash-and-merge on the PR is easiest.",
      "Squashing rewrites history: only on branches nobody else uses.",
    ],
    quiz: [
      { q: "You create a tag locally. Do teammates see it after `git push`?", options: ["Yes, always", "No: push the tag explicitly (git push origin <tag>)", "Only if it's annotated", "Only on main"], answer: 1, why: "Plain git push doesn't send tags." },
      { q: "In `git rebase -i`, which word folds a commit into the one above it?", options: ["pick", "squash", "drop", "edit"], answer: 1, why: "squash (s) combines it with the previous commit." },
    ],
  },
];

/** Jenkins triggers, parameters and job types. */
export const ciMore: Lesson[] = [
  {
    slug: "jenkins-triggers-parameters-and-job-types",
    title: "Jenkins triggers, parameters and job types",
    minutes: 10,
    objectives: [
      "Choose between freestyle, pipeline and multibranch jobs",
      "Trigger suites on push, on a schedule, or after another job",
      "Parameterise runs by suite, environment and browser",
    ],
    blocks: [
      { type: "h", text: "Job types" },
      { type: "table", head: ["Type", "Configured", "Use it for"], rows: [
        ["Freestyle", "Clicking through the web UI", "Quick, simple jobs; hard to review or version"],
        ["Pipeline", "A Jenkinsfile (code)", "Most test jobs today: versioned with the tests"],
        ["Multibranch pipeline", "Jenkinsfile in every branch", "Runs automatically for each branch and pull request"],
      ] },
      { type: "h", text: "Triggers" },
      { type: "code", lang: "groovy", needs: JENKINS, code: sh`pipeline {
  agent any
  triggers {
    cron('H 2 * * 1-5')                       // nightly regression, weekdays around 2 am
    pollSCM('H/15 * * * *')                    // check Git every 15 min (webhooks are better)
    upstream(upstreamProjects: 'shop-api-deploy', threshold: hudson.model.Result.SUCCESS)
  }
  stages { /* … */ }
}` },
      { type: "list", items: [
        "**Webhook on push / pull request:** GitHub or GitLab notifies Jenkins immediately. Best for smoke and PR checks.",
        "**Schedule (cron):** nightly full regression. `H` spreads jobs out so they don't all start at the same minute.",
        "**Upstream job:** run API tests after the deploy job succeeds.",
        "**Manual / remote:** “Build with Parameters”, or a URL call with a token from another system.",
      ] },
      { type: "h", text: "Parameterised builds" },
      { type: "code", lang: "groovy", needs: JENKINS, code: sh`pipeline {
  agent any
  parameters {
    choice(name: 'SUITE', choices: ['smoke', 'regression'], description: 'Which suite')
    choice(name: 'ENV', choices: ['qa', 'staging'], description: 'Target environment')
    string(name: 'BROWSER', defaultValue: 'chrome')
    booleanParam(name: 'HEADLESS', defaultValue: true)
  }
  stages {
    stage('Test') {
      steps {
        sh "mvn -B test -Dsuite=${D}{params.SUITE} -Denv=${D}{params.ENV} -Dbrowser=${D}{params.BROWSER} -Dheadless=${D}{params.HEADLESS}"
      }
    }
  }
  post { always { junit 'target/surefire-reports/*.xml' } }
}` },
      { type: "callout", tone: "interview", title: "“How do you run your suite in CI?”", text: "Describe the trigger (PR webhook for smoke, nightly cron for regression), the parameters (suite, environment, browser), where results go (JUnit + HTML report in post always), and who is notified. That covers what interviewers want to hear." },
    ],
    keyPoints: [
      "Freestyle is UI-configured; pipeline and multibranch jobs are code in a Jenkinsfile.",
      "Trigger by webhook (PRs), cron (nightly), upstream job (after deploy) or manually.",
      "parameters { choice / string / booleanParam } feed -D properties to the test run.",
    ],
    quiz: [
      { q: "Which job type automatically builds every branch and pull request?", options: ["Freestyle", "Multibranch pipeline", "Upstream job", "Matrix"], answer: 1, why: "Multibranch scans the repository and creates a pipeline per branch/PR." },
      { q: "What does `H` mean in a Jenkins cron expression like `H 2 * * 1-5`?", options: ["Hourly", "A hashed minute, spreading jobs out", "Holiday", "Headless"], answer: 1, why: "H picks a consistent but spread-out value to avoid load spikes." },
    ],
  },
];

/** BDD: Background, data tables and doc strings. */
export const bddMore: Lesson[] = [
  {
    slug: "background-data-tables-and-doc-strings",
    title: "Background, data tables and doc strings",
    minutes: 9,
    objectives: [
      "Remove repeated Given steps with Background",
      "Pass tables of data into a step",
      "Pass multi-line text such as JSON with doc strings",
    ],
    blocks: [
      { type: "h", text: "Background" },
      { type: "p", text: "When every scenario in a feature starts with the same steps, move them into a **Background**. It runs before each scenario in that file." },
      { type: "code", lang: "gherkin", code: sh`Feature: Shopping cart

  Background:
    Given I am logged in as "buyer@example.com"
    And my cart is empty

  Scenario: Add one item
    When I add "Wireless Mouse" to the cart
    Then the cart shows 1 item

  Scenario: Remove the only item
    Given I have added "Wireless Mouse" to the cart
    When I remove "Wireless Mouse"
    Then the cart is empty` },
      { type: "callout", tone: "warn", title: "Keep Backgrounds short", text: "Two or three Givens at most. If a reader has to scroll up to understand a scenario, the Background is hiding too much." },
      { type: "h", text: "Data tables" },
      { type: "p", text: "A **data table** passes structured data into **one** step. (A Scenario Outline runs the whole scenario once per row; a data table is just input for a single step.)" },
      { type: "code", lang: "gherkin", code: sh`Scenario: Register with full details
  When I register with:
    | field    | value             |
    | name     | Asha Rao          |
    | email    | asha@example.com  |
    | city     | Pune              |
  Then I see "Welcome, Asha"` },
      { type: "code", lang: "java", needs: "Cucumber 7 + Java", code: sh`@When("I register with:")
public void iRegisterWith(DataTable table) {
    Map<String, String> data = table.asMap(String.class, String.class);
    registrationPage.fill(data.get("name"), data.get("email"), data.get("city"));
}` },
      { type: "p", text: "Other conversions: `asList()` for a single column, `asMaps()` for a header row plus several rows (a list of records)." },
      { type: "h", text: "Doc strings" },
      { type: "p", text: "Multi-line text (a JSON body, an email's content) goes between triple quotes and arrives in the step as one String." },
      { type: "code", lang: "gherkin", code: sh`When I send a POST to "/orders" with body:
  """
  { "productId": 2, "qty": 3 }
  """
Then the response status is 201` },
      { type: "code", lang: "java", needs: "Cucumber 7 + Java", code: sh`@When("I send a POST to {string} with body:")
public void post(String path, String body) {
    response = given().contentType("application/json").body(body).post(path);
}` },
    ],
    keyPoints: [
      "Background holds Given steps shared by every scenario in a feature; keep it short.",
      "Data tables feed one step; convert with asMap, asList or asMaps.",
      "Doc strings (\"\"\") pass multi-line text like JSON as a single String.",
      "Scenario Outline repeats a scenario; a data table doesn't.",
    ],
    quiz: [
      { q: "When does a Background run?", options: ["Once per feature file", "Before each scenario in that feature", "After each scenario", "Only for tagged scenarios"], answer: 1, why: "Background steps run before every scenario in the file." },
      { q: "Data table vs Scenario Outline?", options: ["Identical", "A data table is input for one step; an outline repeats the whole scenario per Examples row", "Data tables only work in Java", "Outlines can't have tables"], answer: 1, why: "They solve different problems." },
    ],
  },
];

/** SDET: unit testing knowledge every automation engineer needs. */
export const sdetUnit: Lesson[] = [
  {
    slug: "unit-testing-for-testers-aaa-test-doubles-and-coverage",
    title: "Unit testing for testers: AAA, test doubles and coverage",
    minutes: 12,
    objectives: [
      "Structure tests with Arrange–Act–Assert",
      "Tell dummies, stubs, spies, mocks and fakes apart",
      "Read code coverage numbers without being fooled by them",
    ],
    blocks: [
      { type: "p", text: "Developers write most unit tests, but SDETs review them, write them for framework code, and are asked about them in interviews. The same ideas make UI and API tests better too." },
      { type: "h", text: "Arrange–Act–Assert" },
      { type: "p", text: "Every good test has three visible parts: **Arrange** the inputs and state, **Act** once, **Assert** the outcome. One behaviour per test, and a name that says which." },
      { type: "code", lang: "python", code: sh`def shipping_fee(total, is_member):
    if is_member or total >= 50:
        return 0
    return 5

def test_member_ships_free():
    # Arrange
    total, member = 20, True
    # Act
    fee = shipping_fee(total, member)
    # Assert
    assert fee == 0

def test_non_member_under_50_pays():
    assert shipping_fee(49.99, False) == 5

for t in (test_member_ships_free, test_non_member_under_50_pays):
    t()
    print("PASS", t.__name__)` },
      { type: "code", lang: "text", caption: "Output", code: `PASS test_member_ships_free
PASS test_non_member_under_50_pays` },
      { type: "h", text: "Test doubles" },
      { type: "p", text: "A unit test should test one unit, not the database, payment provider and email server behind it. **Test doubles** stand in for those dependencies:" },
      { type: "table", head: ["Double", "What it does", "Example"], rows: [
        ["Dummy", "Fills a parameter; never used", "`None` for a logger the code path doesn't touch"],
        ["Stub", "Returns canned answers", "Payment gateway that always returns “declined”"],
        ["Spy", "Records how it was called", "Count how many emails were sent"],
        ["Mock", "Pre-programmed expectations, verified in the test", "Assert `send` was called once with these arguments"],
        ["Fake", "A working, simplified implementation", "An in-memory database instead of Postgres"],
      ] },
      { type: "code", lang: "python", code: sh`from unittest.mock import Mock

class OrderService:
    def __init__(self, payments, email):
        self.payments = payments
        self.email = email

    def place(self, order_id, amount):
        if not self.payments.charge(order_id, amount):
            return "DECLINED"
        self.email.send(order_id, "Order confirmed")
        return "PLACED"

payments = Mock()                        # stub: we decide what it returns
payments.charge.return_value = False
email = Mock()                           # mock: we check how it was called

service = OrderService(payments, email)
print(service.place("ORD-7", 25.0))
email.send.assert_not_called()           # a declined payment must not email

payments.charge.return_value = True
print(service.place("ORD-8", 40.0))
email.send.assert_called_once_with("ORD-8", "Order confirmed")
print("calls to charge:", payments.charge.call_count)` },
      { type: "code", lang: "text", caption: "Output", code: `DECLINED
PLACED
calls to charge: 2` },
      { type: "p", text: "In Java the same roles are played by **Mockito**: `when(payments.charge(any(), anyDouble())).thenReturn(false)` and `verify(email, never()).send(any(), any())`." },
      { type: "h", text: "Code coverage" },
      { type: "p", text: "Coverage tools (coverage.py, JaCoCo, Istanbul) report which lines and branches ran during the tests. Useful for finding **untested** code; misleading as a quality score." },
      { type: "list", items: [
        "**Line/statement coverage:** which lines ran. **Branch coverage:** whether each `if` went both ways. Branch is stricter (see *White-box techniques* in Manual Testing).",
        "100% coverage with weak assertions proves nothing: a test that calls every function and asserts nothing scores 100%.",
        "Look at **what** is uncovered: error handling and edge cases are where bugs hide.",
        "**Mutation testing** (PIT, mutmut) changes the code slightly and checks whether a test fails, measuring how good the assertions are.",
      ] },
    ],
    keyPoints: [
      "Arrange–Act–Assert, one behaviour per test, a name that states it.",
      "Dummy, stub, spy, mock, fake: replace dependencies so the unit is tested alone.",
      "Coverage shows untested code; it doesn't prove tests are good. Mutation testing checks assertions.",
    ],
    quiz: [
      { q: "A test double that returns canned answers and isn't verified is a…", options: ["Mock", "Stub", "Spy", "Dummy"], answer: 1, why: "Stubs provide answers; mocks also verify interactions." },
      { q: "A suite has 100% line coverage. Which is true?", options: ["The code is bug-free", "Every line ran, but the assertions may still be weak", "Branch coverage is also 100%", "No more tests are needed"], answer: 1, why: "Coverage measures execution, not checking." },
    ],
  },
];

/** AI testing: agents and MCP. */
export const aiMore: Lesson[] = [
  {
    slug: "ai-agents-and-mcp-in-test-automation",
    title: "AI agents and MCP in test automation",
    minutes: 10,
    objectives: [
      "Explain what an AI agent is and how it uses tools",
      "Describe the Model Context Protocol (MCP) and a browser MCP server",
      "Use agents in testing without giving up control or evidence",
    ],
    blocks: [
      { type: "p", text: "An **AI agent** is a language model that works in a loop: it reads a goal, chooses a **tool** to call (open a page, click, run a command, query an API), looks at the result, and decides the next step until the goal is met. In testing, agents can explore an app, draft tests, and investigate failures." },
      { type: "h", text: "MCP: a standard plug for tools" },
      { type: "p", text: "The **Model Context Protocol (MCP)** is an open standard, introduced by Anthropic in 2024, for connecting AI applications to tools and data. A tool provider writes an **MCP server** once, and any MCP-capable client (an IDE assistant, a desktop chat app, a CLI agent) can use it." },
      { type: "table", head: ["MCP server", "Gives the agent", "Testing use"], rows: [
        ["Browser automation (e.g. Playwright MCP)", "Navigate, click, type, read the page's accessibility snapshot", "Explore a feature, reproduce a bug, draft a test from what it did"],
        ["Issue tracker", "Read and create tickets", "Turn a failure into a well-formed bug report"],
        ["Database", "Run read-only queries", "Check what the UI saved"],
        ["CI system", "Read pipeline logs", "Summarise why last night's run failed"],
      ] },
      { type: "h", text: "Where agents help testers" },
      { type: "list", items: [
        "**Exploration:** “try to check out with an expired card and report anything odd”, with every step logged.",
        "**Test drafting:** the agent performs a flow, then writes a Playwright or Selenium test for it, which you review.",
        "**Failure triage:** read the trace, logs and diff, and propose the likely cause.",
        "**Maintenance:** suggest fixes for broken locators after a UI change.",
      ] },
      { type: "h", text: "Guardrails" },
      { type: "list", items: [
        "**Keep deterministic tests deterministic.** Agents are great for exploring and drafting; the regression suite that gates releases should still be plain, reviewable code.",
        "**Least privilege:** test accounts, read-only database access, no production credentials, a sandboxed environment.",
        "**Evidence:** require logs, screenshots and traces for anything the agent claims. An agent's “it passed” is not a test result.",
        "**Prompt injection:** pages and documents the agent reads can contain instructions. Treat them as data, as covered in *Prompt injection and safety testing*.",
        "**Review everything** it writes, exactly like code from a new teammate.",
      ] },
      { type: "callout", tone: "interview", title: "“Will AI replace automation testers?”", text: "A balanced answer: agents speed up exploration, drafting and triage, but someone still decides what to test, judges whether behaviour is correct, keeps the suite trustworthy and owns quality. Testers who can direct and check agents become more valuable, not less." },
    ],
    keyPoints: [
      "Agents loop: goal → choose a tool → observe → next step.",
      "MCP is an open standard connecting AI clients to tool servers such as browser automation.",
      "Use agents to explore, draft and triage; keep release-gating tests as reviewed, deterministic code.",
      "Least privilege, evidence for every claim, and treat page content as untrusted data.",
    ],
    quiz: [
      { q: "What is MCP?", options: ["A Selenium plugin", "An open protocol for connecting AI applications to tools and data", "A load-testing tool", "A mobile emulator"], answer: 1, why: "MCP standardises how AI clients talk to tool servers." },
      { q: "An agent reports “checkout test passed”. What should you require?", options: ["Nothing", "Evidence: steps, assertions, screenshots or a trace", "A second agent's opinion", "A higher model temperature"], answer: 1, why: "Claims need evidence, the same as from any tester." },
    ],
  },
];

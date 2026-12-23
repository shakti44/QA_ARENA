import type { Lesson } from "../types";
import { applySplits } from "../split";
import { ciSplits } from "../splits/devops";

const ciCdLessonsRaw: Lesson[] = [
  {
    slug: "what-ci-cd-is-and-where-tests-run",
    title: "What CI/CD is and where tests run",
    minutes: 11,
    objectives: ["Define continuous integration, delivery and deployment", "Place each kind of test in a pipeline stage", "Explain why fast feedback matters"],
    blocks: [
      { type: "p", text: "**Continuous integration (CI)** means every change pushed to the repository is automatically built and tested. **Continuous delivery (CD)** keeps the product always releasable: each passing build can be deployed with one click. **Continuous deployment** goes further and releases every passing change to production automatically." },
      { type: "h", text: "A typical pipeline" },
      { type: "table", head: ["Stage", "Runs", "Target time", "Blocks the merge?"], rows: [
        ["1. Build", "Compile, lint, static analysis", "< 2 min", "Yes"],
        ["2. Unit tests", "Thousands of fast tests", "< 5 min", "Yes"],
        ["3. API / integration tests", "Service and contract tests against a test environment", "< 10 min", "Yes"],
        ["4. Deploy to QA/staging", "Automated deployment", "minutes", "–"],
        ["5. UI smoke suite", "10–30 critical end-to-end flows", "< 15 min", "Yes, for deployment"],
        ["6. Full regression (nightly)", "Complete UI + API suites, cross-browser", "Hours", "Reported, triaged next morning"],
        ["7. Performance / security", "Load tests, dependency and DAST scans", "Scheduled", "Gate before release"],
      ] },
      { type: "callout", tone: "tip", title: "Fast feedback is the point", text: "A developer who learns about a broken test in 8 minutes fixes it while the code is fresh. One who learns 2 days later has moved on, and the fix costs far more. That's why slow UI suites are split: a quick smoke set on every PR, the rest nightly." },
      { type: "h", text: "Triggers" },
      { type: "list", items: [
        "**On push / pull request:** build, unit, API and smoke tests.",
        "**Scheduled (cron):** nightly regression, weekly performance runs.",
        "**On deployment:** post-deploy smoke tests in the new environment.",
        "**Manual:** on-demand runs with parameters (browser, environment, tags).",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How are your tests integrated with CI/CD?” Name the tool (Jenkins, GitHub Actions, GitLab CI, Azure DevOps), the trigger (PR, nightly), the command (`mvn test -Dgroups=smoke`, `pytest -m smoke`), where reports go, and what happens on failure (the merge is blocked and the team is notified)." },
    ],
    keyPoints: ["CI = build and test every change; CD = always releasable (or auto-released).", "Fast tests on every PR, slow suites nightly.", "Know your pipeline's stages, triggers, commands, reports and failure policy."],
    quiz: [
      { q: "Which suite belongs on every pull request?", options: ["Full 6-hour regression", "Fast unit, API and smoke tests", "48-hour soak test", "None"], answer: 1, why: "PR checks must be fast." },
      { q: "Continuous deployment means…", options: ["Manual weekly releases", "Every passing change goes to production automatically", "Only CI", "Deploying to QA only"], answer: 1, why: "No manual release step." },
    ],
  },
  {
    slug: "maven-lifecycle-for-test-projects",
    title: "Maven lifecycle for test projects",
    minutes: 13,
    objectives: ["Read a pom.xml for a test project", "Run tests with Maven lifecycle phases", "Select suites, groups and properties from the command line"],
    blocks: [
      { type: "p", text: "**Maven** is the standard build tool for Java test frameworks. It downloads dependencies (Selenium, TestNG, Rest Assured), compiles the code and runs the tests, with exactly the same command on your laptop and on the CI server." },
      { type: "h", text: "A minimal pom.xml" },
      { type: "code", lang: "xml", file: "pom.xml", needs: "Maven 3.9+ and JDK 17+", code: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.acme</groupId>
  <artifactId>qa-framework</artifactId>
  <version>1.0.0</version>

  <properties>
    <maven.compiler.release>17</maven.compiler.release>
    <env>qa</env>                                  <!-- default; override with -Denv=staging -->
  </properties>

  <dependencies>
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
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.5.2</version>
        <configuration>
          <suiteXmlFiles>
            <suiteXmlFile>\${suite}</suiteXmlFile>
          </suiteXmlFiles>
          <systemPropertyVariables>
            <env>\${env}</env>
          </systemPropertyVariables>
        </configuration>
      </plugin>
    </plugins>
  </build>
</project>` },
      { type: "list", items: [
        "**Coordinates** (groupId, artifactId, version) identify your project and every dependency.",
        "`<scope>test</scope>`: needed only to compile and run tests.",
        "**Surefire** is the plugin that runs tests in the `test` phase.",
        "Version numbers change often; check Maven Central for current ones.",
      ] },
      { type: "h", text: "The lifecycle" },
      { type: "table", head: ["Phase", "Does", "Running it also runs"], rows: [
        ["`validate`", "Checks the project is correct", "–"],
        ["`compile`", "Compiles `src/main/java`", "validate"],
        ["`test`", "Compiles and runs tests in `src/test/java` (Surefire)", "validate, compile"],
        ["`package`", "Builds the JAR", "…, test"],
        ["`verify`", "Runs integration-test checks (Failsafe)", "…, package"],
        ["`install`", "Copies the JAR to your local `~/.m2` repository", "…, verify"],
      ] },
      { type: "h", text: "Commands you'll use in CI" },
      { type: "code", lang: "bash", needs: "Maven and a project like the pom above", code: "mvn clean test                                   # clean build, run all tests\nmvn test -Dsuite=testng-smoke.xml                # a specific TestNG suite\nmvn test -Dtest=LoginTest                        # one class\nmvn test -Dtest=LoginTest#validLogin             # one method\nmvn test -Dgroups=smoke                          # TestNG groups / JUnit 5 tags\nmvn test -Denv=staging -Dbrowser=firefox         # your own properties\nmvn test -DskipTests                             # build without running tests" },
      { type: "callout", tone: "tip", title: "Reading properties in Java", text: "`System.getProperty(\"env\", \"qa\")` reads `-Denv=staging` with `qa` as the default. That's how one suite targets different environments and browsers without code changes." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What happens when you run `mvn test`?” Maven runs every phase up to `test`: validate, compile, compile the tests, then Surefire runs them and writes reports to `target/surefire-reports`. Also expect: “Difference between Surefire and Failsafe?” (unit/`test` phase vs integration/`verify` phase)." },
    ],
    keyPoints: ["pom.xml declares coordinates, dependencies and plugins.", "Running a phase runs every phase before it.", "Surefire runs tests; reports land in target/surefire-reports.", "-D passes properties: suite, groups, env, browser."],
    quiz: [
      { q: "`mvn package` also runs…", options: ["Only package", "validate, compile and test", "install", "deploy"], answer: 1, why: "Phases run in order up to the one requested." },
      { q: "Which plugin runs unit tests in the test phase?", options: ["Failsafe", "Surefire", "Shade", "Compiler"], answer: 1, why: "Surefire runs tests; Failsafe runs integration tests." },
    ],
  },
  {
    slug: "jenkins-jobs-and-pipelines",
    title: "Jenkins jobs and pipelines",
    minutes: 14,
    objectives: ["Describe Jenkins' building blocks", "Read and write a declarative Jenkinsfile for a test suite", "Publish reports and parameterise runs"],
    blocks: [
      { type: "p", text: "**Jenkins** is a self-hosted automation server and still the most common CI tool in QA job descriptions. Modern Jenkins uses **pipelines as code**: a `Jenkinsfile` committed to the repository next to your tests." },
      { type: "table", head: ["Concept", "Meaning"], rows: [
        ["Job / project", "A configured task; a Pipeline job reads a Jenkinsfile"],
        ["Build", "One run of a job, numbered #1, #2…"],
        ["Agent / node", "The machine that executes the build"],
        ["Stage / step", "Named phase of a pipeline / a single command"],
        ["Plugin", "Adds features: Git, JUnit reports, Allure, Slack, HTML Publisher"],
        ["Trigger", "SCM webhook, cron schedule, upstream job, manual"],
      ] },
      { type: "h", text: "A declarative Jenkinsfile" },
      { type: "code", lang: "groovy", file: "Jenkinsfile", needs: "Jenkins with the Pipeline, Git and JUnit plugins", code: `pipeline {
    agent any

    parameters {
        choice(name: 'ENV', choices: ['qa', 'staging'], description: 'Target environment')
        choice(name: 'SUITE', choices: ['testng-smoke.xml', 'testng-regression.xml'])
        choice(name: 'BROWSER', choices: ['chrome', 'firefox'])
    }

    triggers {
        cron('H 1 * * *')            // nightly around 01:00
    }

    stages {
        stage('Checkout') {
            steps { checkout scm }
        }
        stage('Run tests') {
            steps {
                sh "mvn -B clean test -Dsuite=\${params.SUITE} -Denv=\${params.ENV} -Dbrowser=\${params.BROWSER}"
            }
        }
    }

    post {
        always {
            junit 'target/surefire-reports/*.xml'          // trend graphs and per-test results
            archiveArtifacts artifacts: 'target/screenshots/**', allowEmptyArchive: true
        }
        failure {
            echo "Tests failed on \${params.ENV}: notify the team"
        }
    }
}` },
      { type: "list", items: [
        "`parameters` add a **Build with Parameters** form: run any suite against any environment.",
        "`triggers { cron(...) }` schedules the nightly run; `H` spreads load across the hour.",
        "`post { always { … } }` publishes results **even when tests fail**, which is exactly when you need them.",
        "A failed test makes Maven exit non-zero, so the build turns red. That's the signal.",
      ] },
      { type: "callout", tone: "tip", title: "Credentials", text: "Store passwords and tokens in the Jenkins **Credentials** store and inject them with `withCredentials([...])`, never in the Jenkinsfile. Jenkins masks them in console logs." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you run your suite from Jenkins?” Pipeline job from SCM → Jenkinsfile → `mvn test` with parameters → JUnit/Allure report in post → notifications. Freestyle vs pipeline: freestyle is configured in the UI; pipelines are code, versioned and reviewable." },
    ],
    keyPoints: ["Jenkinsfile = pipeline as code, versioned with the tests.", "Parameters + -D properties choose suite, environment and browser.", "Publish reports in post { always }.", "Secrets come from the credentials store."],
    quiz: [
      { q: "Why publish JUnit results in `post { always }`?", options: ["Speed", "So reports exist even when tests fail", "It's required syntax", "To skip failures"], answer: 1, why: "Failures are when you most need the report." },
    ],
  },
  {
    slug: "github-actions-for-test-suites",
    title: "GitHub Actions for test suites",
    minutes: 13,
    objectives: ["Read a GitHub Actions workflow", "Run a pytest or Maven suite on every pull request", "Use matrices, secrets and artifacts"],
    blocks: [
      { type: "p", text: "**GitHub Actions** runs workflows defined in YAML files under `.github/workflows/`, on GitHub-hosted machines (runners). No server to maintain, which makes it very popular for new projects." },
      { type: "code", lang: "yaml", file: ".github/workflows/tests.yml", needs: "a GitHub repository with Actions enabled", code: `name: tests

on:
  pull_request:                 # every PR
  push:
    branches: [main]
  schedule:
    - cron: "0 1 * * *"         # nightly 01:00 UTC
  workflow_dispatch:            # manual "Run workflow" button

jobs:
  api-and-smoke:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        python-version: ["3.12", "3.13"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: \${{ matrix.python-version }}
          cache: pip
      - run: pip install -r requirements.txt
      - name: Run smoke tests
        env:
          BASE_URL: https://staging.example.com
          API_TOKEN: \${{ secrets.STAGING_API_TOKEN }}
        run: pytest -m smoke --junitxml=reports/junit.xml --html=reports/report.html
      - name: Upload report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: report-py\${{ matrix.python-version }}
          path: reports/` },
      { type: "table", head: ["Key", "Meaning"], rows: [
        ["`on`", "Triggers: PRs, pushes, schedules, manual runs"],
        ["`jobs` → `runs-on`", "A job and the runner OS"],
        ["`strategy.matrix`", "Run the job once per combination (Python versions, browsers, OSes)"],
        ["`uses:`", "A reusable action (checkout, setup-python, setup-java, upload-artifact)"],
        ["`run:`", "A shell command"],
        ["`${{ secrets.X }}`", "Encrypted repository secret, masked in logs"],
        ["`if: always()`", "Run this step even if earlier steps failed"],
      ] },
      { type: "h", text: "The Java version" },
      { type: "code", lang: "yaml", caption: "Steps for a Maven project", needs: "a GitHub repository with Actions enabled", code: `      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "21"
          cache: maven
      - run: mvn -B test -Dgroups=smoke` },
      { type: "callout", tone: "tip", title: "Make it a required check", text: "In the repository's branch-protection rules, mark the test job as a **required status check**. Then a PR with failing tests can't be merged, and the pipeline becomes a real quality gate rather than a suggestion." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Jenkins or GitHub Actions?” Jenkins: self-hosted, endlessly configurable, plugins, common in enterprises. Actions: hosted, YAML in the repo, tight PR integration, a marketplace of actions. The test commands inside are the same." },
    ],
    keyPoints: ["Workflows live in .github/workflows/*.yml.", "on = triggers; jobs run on runners; steps use actions or run commands.", "Matrix for versions/browsers; secrets for tokens; upload reports with if: always().", "Make the test job a required check."],
    quiz: [
      { q: "Where do GitHub Actions workflow files go?", options: ["/workflows", ".github/workflows/", "src/test/ci", "Jenkinsfile"], answer: 1, why: "GitHub only reads that folder." },
      { q: "What does `strategy.matrix` do?", options: ["Encrypts secrets", "Runs the job for each combination of values", "Caches pip", "Schedules runs"], answer: 1, why: "E.g. one run per Python version or browser." },
    ],
  },
  {
    slug: "parallel-runs-reports-and-notifications",
    title: "Parallel runs, reports and notifications",
    minutes: 13,
    objectives: ["Cut suite time with parallel execution", "Produce reports people actually read", "Notify the right people without noise"],
    blocks: [
      { type: "h", text: "Running in parallel" },
      { type: "table", head: ["Framework", "How"], rows: [
        ["pytest", "`pytest -n 4` (pytest-xdist): 4 worker processes"],
        ["TestNG", "`<suite parallel=\"methods\" thread-count=\"4\">` in testng.xml"],
        ["JUnit 5", "`junit.jupiter.execution.parallel.enabled=true` in junit-platform.properties"],
        ["Playwright Test", "Parallel by default; `workers` in the config; `--shard=1/4` across machines"],
        ["CI", "Split the suite across several jobs or machines (sharding)"],
      ] },
      { type: "callout", tone: "warn", title: "Parallel needs independent tests", text: "Tests that share a user account, a static `WebDriver`, or depend on execution order will start failing randomly in parallel. Use a driver per thread (`ThreadLocal`), unique test data per test, and no ordering assumptions." },
      { type: "h", text: "Reports" },
      { type: "table", head: ["Report", "Good for"], rows: [
        ["JUnit XML", "Machine-readable; every CI tool shows pass/fail and trends from it"],
        ["Allure", "Rich HTML: steps, screenshots, history, categories of failures"],
        ["Extent Reports", "HTML dashboards, popular with TestNG"],
        ["pytest-html / Playwright HTML report", "Simple self-contained HTML with traces and screenshots"],
      ] },
      { type: "list", items: [
        "On failure, attach **evidence**: screenshot, page source, browser console log, API request/response, Playwright trace.",
        "Group failures by **reason** (product bug, test bug, environment) so triage is fast.",
        "Keep **history**: a test that failed 4 of the last 10 nights is flaky, not newly broken.",
      ] },
      { type: "h", text: "Notifications" },
      { type: "list", items: [
        "Notify on **state change** (green → red, red → green), not every run.",
        "Send to the team channel (Slack/Teams) with a summary and a link to the report.",
        "PR checks notify the PR author directly through the PR page.",
        "Include the essentials: suite, environment, passed/failed/skipped counts, duration, report link.",
      ] },
      { type: "code", lang: "text", caption: "A useful notification", code: "❌ Nightly regression · staging · build #412\n1,184 passed · 7 failed · 12 skipped · 38 min\nNew failures: checkout_saved_card, refund_partial (since #411)\nReport: https://ci.example.com/job/regression/412/allure" },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Your suite takes 3 hours. How do you speed it up?” Parallelise (threads plus sharding across machines), move checks down the pyramid to the API level, remove duplicate UI tests, replace sleeps with waits, set up data through APIs instead of the UI, and run only smoke on PRs." },
    ],
    keyPoints: ["Parallelise with xdist, TestNG/JUnit config, Playwright workers or CI sharding.", "Parallel runs require independent tests and per-thread drivers.", "Reports need evidence, failure categories and history.", "Notify on state changes with counts and a report link."],
    quiz: [
      { q: "Tests pass alone but fail in parallel. First suspect?", options: ["CPU speed", "Shared state: static driver or shared test data", "Network", "Report plugin"], answer: 1, why: "Parallelism exposes hidden dependencies." },
    ],
  },
  {
    slug: "quality-gates-and-flaky-test-policies",
    title: "Quality gates and flaky-test policies",
    minutes: 12,
    objectives: ["Define quality gates for a pipeline", "Find, quarantine and fix flaky tests", "Keep trust in the test suite"],
    blocks: [
      { type: "p", text: "A **quality gate** is an automated pass/fail rule that a build must satisfy to move on. Gates turn quality expectations into something the pipeline enforces, not something people remember." },
      { type: "table", head: ["Gate", "Example rule"], rows: [
        ["Tests", "All PR checks pass; smoke suite 100% green before deploying"],
        ["Coverage", "New code ≥ 80% unit-test line coverage"],
        ["Static analysis", "No new critical issues (SonarQube quality gate)"],
        ["Security", "No high/critical vulnerabilities in dependencies"],
        ["Performance", "p95 response time didn't regress more than 10%"],
      ] },
      { type: "h", text: "Flaky tests" },
      { type: "p", text: "A **flaky test** passes and fails on the same code. Flakiness is poisonous: once people learn that red “probably doesn't mean anything”, they ignore real failures too." },
      { type: "table", head: ["Common cause", "Fix"], rows: [
        ["Fixed sleeps / missing waits", "Explicit waits on a specific condition"],
        ["Shared or leftover test data", "Unique data per test; clean setup"],
        ["Test order dependency", "Make every test independent"],
        ["Animations, async rendering", "Wait for the final state; disable animations in test environments"],
        ["Unstable environment / third parties", "Mock external services; monitor the environment"],
        ["Time zones, dates, randomness", "Fix the clock or seed; avoid date-boundary assumptions"],
      ] },
      { type: "h", text: "A team policy that works" },
      { type: "list", ordered: true, items: [
        "**Detect:** track pass/fail history per test; flag tests that flip on unchanged code.",
        "**Quarantine:** move a confirmed flaky test out of the blocking suite (tag it `@flaky`) so it stops blocking merges, but keep running and reporting it.",
        "**Ticket and owner:** every quarantined test gets a ticket and a deadline.",
        "**Fix the root cause:** don't just add retries.",
        "**Retries** (e.g. `--reruns 1`) only as a temporary measure, and always report that a retry happened.",
      ] },
      { type: "callout", tone: "warn", title: "Retries hide bugs", text: "Some “flakiness” is a real race condition in the product, the kind that hits customers under load. Investigate before assuming the test is wrong." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you handle flaky tests?” Give the policy: detect with history, quarantine with an owner, fix the root cause (waits, data, independence), limited reported retries, and treat suite trust as a metric the team cares about." },
    ],
    keyPoints: ["Quality gates are automated pass/fail rules in the pipeline.", "Flaky tests destroy trust, so treat them as defects.", "Detect, quarantine with an owner, fix the root cause; retries only temporarily.", "Some flakiness is a real product race condition."],
    quiz: [
      { q: "Best first response to a newly identified flaky test?", options: ["Delete it", "Add 5 retries permanently", "Quarantine it with a ticket and investigate the cause", "Ignore it"], answer: 2, why: "Keep the pipeline trustworthy and still fix it." },
      { q: "Which is a quality gate?", options: ["A daily stand-up", "“No new critical SonarQube issues” blocking the merge", "A test plan", "A bug report"], answer: 1, why: "It's an automated pass/fail rule." },
    ],
  },
];

export const ciCdLessons: Lesson[] = applySplits(ciCdLessonsRaw, ciSplits);

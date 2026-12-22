import type { Lesson, LessonRef, Module, Stage, Track } from "./types";
import { manualFundamentals } from "./lessons/manual-fundamentals";
import { manualTestDesign } from "./lessons/manual-test-design";
import { manualLevels } from "./lessons/manual-levels";
import { manualArtifacts } from "./lessons/manual-artifacts";
import { manualDefectsAgile } from "./lessons/manual-defects-agile";
import { pythonGettingStarted } from "./lessons/python-getting-started";
import { pythonBasics } from "./lessons/python-basics";
import { pythonDecisions } from "./lessons/python-decisions";
import { pythonLoops } from "./lessons/python-loops";
import { pythonFunctions } from "./lessons/python-functions";
import { pythonCollections } from "./lessons/python-collections";
import { pythonCollectionsMore } from "./lessons/python-collections-more";
import { pythonErrorsFiles } from "./lessons/python-errors-files";
import { pythonOop } from "./lessons/python-oop";
import { pythonBeyond } from "./lessons/python-beyond";
import { pythonFrameworks } from "./lessons/python-frameworks";
import { pythonPytest } from "./lessons/python-pytest";
import { javaGettingStarted } from "./lessons/java-getting-started";
import { sqlLessons } from "./lessons/sql";
import { gitLessons } from "./lessons/git";
import { seleniumBasics } from "./lessons/selenium-basics";
import { seleniumInteractions } from "./lessons/selenium-interactions";
import { seleniumTestngGrid } from "./lessons/selenium-testng-grid";
import { playwrightLessons } from "./lessons/playwright";
import { apiHttp } from "./lessons/api-http";
import { sdetFramework } from "./lessons/sdet-framework";
import { sdetStrategy } from "./lessons/sdet-strategy";
import { sdetModern } from "./lessons/sdet-modern";
import { aiTestingLessons } from "./lessons/ai-testing";
import { bddLessons } from "./lessons/bdd-cucumber";
import { appiumLessons } from "./lessons/appium";
import { performanceLessons } from "./lessons/performance";
import { apiPostmanRestAssured } from "./lessons/api-postman-restassured";
import { ciCdLessons } from "./lessons/ci-cd";
import { javaControlMethods } from "./lessons/java-control-methods";
import { javaStringsArrays } from "./lessons/java-strings-arrays";
import { javaOop } from "./lessons/java-oop";
import { javaCollections } from "./lessons/java-collections";
import { javaCodingRound } from "./lessons/java-coding-round";

/** Written lessons per track. Slugs only need to be unique within a track (Java and Python share titles). */
const writtenByTrack: Record<string, Lesson[]> = {
  "manual-testing": [...manualFundamentals, ...manualLevels, ...manualTestDesign, ...manualArtifacts, ...manualDefectsAgile],
  "python-for-testers": [
    ...pythonGettingStarted, ...pythonBasics, ...pythonDecisions, ...pythonLoops, ...pythonCollections,
    ...pythonCollectionsMore, ...pythonFunctions, ...pythonErrorsFiles, ...pythonOop, ...pythonBeyond, ...pythonFrameworks, ...pythonPytest,
  ],
  "sql-for-testers": sqlLessons,
  git: gitLessons,
  playwright: playwrightLessons,
  "sdet-engineering": [...sdetFramework, ...sdetStrategy, ...sdetModern],
  "ai-testing": aiTestingLessons,
  "bdd-cucumber": bddLessons,
  appium: appiumLessons,
  "performance-testing": performanceLessons,
  "api-testing": [...apiHttp, ...apiPostmanRestAssured],
  "selenium-webdriver": [...seleniumBasics, ...seleniumInteractions, ...seleniumTestngGrid],
  "ci-cd": ciCdLessons,
  "java-for-testers": [...javaGettingStarted, ...javaControlMethods, ...javaStringsArrays, ...javaOop, ...javaCollections, ...javaCodingRound],
};

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Build a module from lesson titles; attaches the written lesson body when one exists. */
function mod(title: string, summary: string, lessonTitles: string[]): Module {
  const lessons: LessonRef[] = lessonTitles.map((t) => {
    const slug = slugify(t);
    return { slug, title: t };      // lesson bodies are attached per track below
  });
  return { slug: slugify(title), title, summary, lessons };
}

export const tracks: Track[] = [
  /* ───────────────────────── MANUAL ───────────────────────── */
  {
    slug: "manual-testing", stage: 1, title: "Manual Testing Foundations", icon: "ClipboardCheck", level: "Beginner", audience: "Manual",
    summary: "From “what is testing” to writing test cases and bug reports a lead would sign off.",
    practiceCategory: "manual-testing",
    modules: [
      mod("Testing fundamentals", "Why testing exists and where it fits in delivery.", [
        "What software testing is and why it matters",
        "Errors, defects and failures",
        "The seven testing principles",
        "SDLC and STLC",
        "Verification vs validation",
      ]),
      mod("Levels and types of testing", "Know which test answers which question.", [
        "Test levels: unit, integration, system, acceptance",
        "Black-box, white-box and grey-box testing",
        "Functional vs non-functional testing",
        "Smoke, sanity, regression and retesting",
        "Exploratory and ad-hoc testing",
      ]),
      mod("Test design techniques", "Find the most bugs with the fewest tests.", [
        "Equivalence partitioning",
        "Boundary value analysis",
        "Decision table testing",
        "State transition testing",
        "Error guessing and checklists",
      ]),
      mod("Test artifacts", "The documents real QA teams produce and review.", [
        "Test strategy vs test plan",
        "Writing test scenarios",
        "Writing effective test cases",
        "Requirement traceability matrix",
        "Test data management",
      ]),
      mod("Defect management", "From finding a bug to getting it fixed.", [
        "The defect life cycle",
        "Severity vs priority",
        "Writing a bug report developers act on",
        "Defect triage and rejected bugs",
      ]),
      mod("QA in Agile teams", "How testing works inside a sprint.", [
        "Scrum roles and ceremonies for testers",
        "Testing inside a sprint",
        "Shift-left testing and three amigos",
        "Test metrics and reporting",
      ]),
    ],
  },
  /* ─────────────────────── PROGRAMMING ─────────────────────── */
  {
    slug: "java-for-testers", stage: 2, title: "Java from Scratch", icon: "Coffee", level: "Beginner", audience: "Foundations",
    summary: "Learn Java from zero, the way automation engineers use it, and finish ready for the coding round.",
    practiceCategory: "java-automation",
    modules: [
      mod("Getting started", "Install, run and understand your first program.", ["Installing the JDK and an IDE", "How Java runs: JDK, JRE and JVM", "Your first Java program, line by line", "Variables and data types", "Operators", "Reading input and printing output"]),
      mod("Control flow", "Make decisions and repeat work.", ["if, else and switch", "for, while and do-while loops", "break and continue", "Practice: number and pattern programs"]),
      mod("Methods", "Package logic into reusable blocks.", ["Writing and calling methods", "Parameters, return values and pass-by-value", "Method overloading"]),
      mod("Strings and arrays", "The data you'll handle most.", ["Strings and immutability", "StringBuilder and common String methods", "Arrays", "Practice: string and array programs"]),
      mod("Object-oriented programming", "The four pillars, built up one step at a time.", ["Classes and objects", "Constructors", "this and super", "static and final", "Inheritance", "Polymorphism: overloading vs overriding", "Abstract classes", "Interfaces", "Encapsulation and access modifiers", "Packages and imports"]),
      mod("Collections and exceptions", "Handle data and failures.", ["List, Set and Map", "Generics", "HashMap internals for interviews", "Exception handling: checked vs unchecked", "Custom exceptions in frameworks"]),
      mod("Coding round practice", "The programs interviewers ask testers.", ["String problems: reverse, palindrome, anagram", "Array problems: largest, second largest, missing number", "Counting characters and words", "Tricky Java output questions"]),
    ],
  },
  {
    slug: "python-for-testers", stage: 2, title: "Python from Scratch", icon: "FileCode2", level: "Beginner", audience: "Foundations",
    summary: "Start from zero and build up to classes, files and pytest, with practice after every lesson.",
    practiceCategory: "python-automation",
    modules: [
      mod("Getting started", "Install Python and write real programs on day one.", ["Installing Python and VS Code", "Your first Python program", "Variables and naming rules", "Numbers, strings and booleans", "String indexing and slicing", "Type conversion", "Input and output"]),
      mod("Operators and decisions", "Compare values and branch.", ["Arithmetic, comparison and logical operators", "if, elif and else", "Practice: decision problems"]),
      mod("Loops", "Repeat work without repeating code.", ["for loops and range", "Looping over strings", "break, continue and loop else", "while loops", "Practice: loop problems"]),
      mod("Data structures", "Python's four built-in collections.", ["Lists", "Tuples", "Sets", "Dictionaries", "Practice: collection problems"]),
      mod("Functions", "Name and reuse your logic.", ["Defining and calling functions", "Positional, keyword and default arguments", "Return values and scope", "*args and **kwargs", "lambda, map and filter"]),
      mod("Errors and files", "Handle failures and test data.", ["Exceptions and try/except", "Reading and writing files", "JSON and CSV test data"]),
      mod("Object-oriented Python", "From blueprint to framework-ready classes.", ["Classes and objects", "Constructors and self", "Instance, class and static methods", "Inheritance and method resolution order", "Polymorphism and duck typing", "Encapsulation: protected and private", "Abstraction with abstract base classes", "Mini project: a page object in Python"]),
      mod("Beyond the basics", "Tools every automation engineer uses.", ["Decorators", "Modules and packages", "Virtual environments and pip"]),
      mod("Python for frameworks", "The language features senior SDET interviews probe.", ["Iterators and generators", "Context managers and the with statement", "Copies, dataclasses and type hints", "Logging for test frameworks", "Threads, processes, asyncio and the GIL"]),
      mod("Pytest", "Write, organise and scale tests.", ["Writing your first pytest test", "Fixtures and scopes", "conftest.py and sharing fixtures", "Parametrize and markers", "Plugins: xdist, rerunfailures, html reports"]),
    ],
  },

  {
    slug: "sql-for-testers", stage: 2, title: "SQL for Testers", icon: "Database", level: "Beginner", audience: "Foundations",
    summary: "Query, join and verify data the way back-end testers do every day.",
    practiceCategory: "sql",
    modules: [
      mod("Querying data", "Read data confidently.", ["SELECT, WHERE and ORDER BY", "Aggregates and GROUP BY", "Joins explained with test data", "Subqueries"]),
      mod("SQL in testing", "Use the database as a test oracle.", ["Validating UI and API results in the database", "Classic interview queries: nth highest salary, duplicates", "Constraints, keys and data integrity checks"]),
    ],
  },

  /* ─────────────────────── AUTOMATION ─────────────────────── */
  {
    slug: "selenium-webdriver", stage: 3, title: "Selenium WebDriver", icon: "MousePointerClick", level: "Intermediate", audience: "Automation",
    summary: "Build reliable browser automation from your first script to a full framework.",
    practiceCategory: "selenium",
    modules: [
      mod("Getting started", "Architecture and first script.", ["How WebDriver works", "Project setup with Maven", "Your first test: open, find, act, assert"]),
      mod("Locating elements", "Locators that survive UI changes.", ["The eight locator strategies", "XPath from basic to axes", "CSS selectors", "Choosing stable locators"]),
      mod("Synchronisation", "Kill flaky waits.", ["Implicit, explicit and fluent waits", "ExpectedConditions you'll actually use", "StaleElementReferenceException and how to fix it"]),
      mod("Interactions", "Everything beyond click and type.", ["Dropdowns, checkboxes and radio buttons", "Alerts, frames and multiple windows", "Actions class: hover, drag and drop, keyboard", "JavascriptExecutor: scroll, click, read values", "File upload and download", "Screenshots on failure"]),
      mod("Page Object Model", "Structure that scales.", ["Page Object Model explained", "PageFactory and @FindBy", "Base page and base test classes"]),
      mod("TestNG", "Run, group and report.", ["Annotations and execution order", "testng.xml, groups and priorities", "DataProvider for data-driven tests", "Listeners and retry analyzer", "Parallel execution"]),
      mod("Selenium Grid and CI", "Scale and automate the runs.", ["Selenium Grid and cloud providers", "Headless and cross-browser runs", "Running suites from Jenkins"]),
    ],
  },
  {
    slug: "playwright", stage: 3, title: "Playwright", icon: "Theater", level: "Intermediate", audience: "Automation",
    summary: "Modern, auto-waiting browser automation with TypeScript and the Playwright test runner.",
    practiceCategory: "playwright",
    modules: [
      mod("Core concepts", "Why Playwright behaves differently.", ["Browsers, contexts and pages", "Locators and auto-waiting", "Web-first assertions"]),
      mod("Test runner", "Organise and scale.", ["Fixtures and test hooks", "Page objects in Playwright", "Configuration, projects and parallelism", "Authentication state reuse"]),
      mod("Advanced", "The features interviewers ask about.", ["Network interception and mocking", "API testing with request context", "Tracing, debugging and the UI mode", "Handling iframes, popups and downloads", "Scenario-based Playwright questions"]),
    ],
  },
  {
    slug: "api-testing", stage: 3, title: "API Testing", icon: "Webhook", level: "Intermediate", audience: "Automation",
    summary: "HTTP fundamentals, Postman, and automated API suites with Rest Assured.",
    practiceCategory: "api-testing",
    modules: [
      mod("HTTP and REST fundamentals", "The protocol under every API test.", ["What an API is; REST vs SOAP", "HTTP methods and idempotency", "Status codes that matter", "Headers, query params and path params", "JSON and schema basics"]),
      mod("Manual API testing with Postman", "Explore and verify APIs by hand.", ["Requests, environments and variables", "Writing Postman tests and chaining requests", "Authentication: API keys, Basic, Bearer, OAuth 2.0", "Negative and security checks", "Collections and Newman in CI"]),
      mod("Rest Assured", "Automate APIs in Java.", ["Given–when–then with Rest Assured", "Request and response specifications", "Validating JSON: JsonPath and schema", "Serialization with POJOs", "Building an API framework"]),
    ],
  },
  {
    slug: "bdd-cucumber", stage: 3, title: "BDD with Cucumber", icon: "Leaf", level: "Intermediate", audience: "Automation",
    summary: "Write behaviour in Gherkin and wire it to Selenium step definitions.",
    practiceCategory: "java-automation",
    modules: [
      mod("Cucumber essentials", "From feature file to green run.", ["BDD vs TDD", "Gherkin: Feature, Scenario, Given–When–Then", "Scenario Outline and Examples", "Step definitions and glue", "Hooks and tags", "Runner options and parallel runs"]),
    ],
  },
  {
    slug: "appium", stage: 3, title: "Mobile Testing with Appium", icon: "Smartphone", level: "Advanced", audience: "Automation",
    summary: "Android and iOS automation: architecture, capabilities, gestures and device strategy.",
    practiceCategory: "appium",
    modules: [
      mod("Appium fundamentals", "How mobile automation works.", ["Appium architecture and drivers", "Desired capabilities", "Locating mobile elements", "Gestures with W3C actions", "Native, hybrid and webview contexts", "Real devices, emulators and device farms"]),
    ],
  },
  {
    slug: "performance-testing", stage: 3, title: "Performance Testing with JMeter", icon: "Gauge", level: "Advanced", audience: "Automation",
    summary: "Model load, run JMeter tests and read results like a performance engineer.",
    practiceCategory: "performance-testing",
    modules: [
      mod("Performance concepts", "What you're measuring and why.", ["Load, stress, spike and soak tests", "Response time, throughput and percentiles", "Workload modelling"]),
      mod("JMeter", "Build and run a load test.", ["Thread groups, samplers and listeners", "Correlation and parameterization", "Assertions and timers", "Reading results and finding bottlenecks", "Running JMeter in non-GUI mode and CI"]),
    ],
  },
  {
    slug: "git", stage: 4, title: "Git for Testers", icon: "GitBranch", level: "Beginner", audience: "Automation",
    summary: "Version-control your test code and collaborate through branches and pull requests.",
    practiceCategory: "automation-tooling",
    modules: [
      mod("Git essentials", "Daily workflow.", ["Why version control", "Core Git commands", "Branching, merging and rebasing", "Resolving merge conflicts", "Pull requests and code review", "Undoing mistakes: restore, reset and revert"]),
    ],
  },
  {
    slug: "ci-cd", stage: 5, title: "CI/CD for Testers", icon: "Workflow", level: "Intermediate", audience: "Automation",
    summary: "Run your suites automatically on every change and report results to the team.",
    practiceCategory: "automation-tooling",
    modules: [
      mod("Pipelines", "Tests in the delivery pipeline.", ["What CI/CD is and where tests run", "Maven lifecycle for test projects", "Jenkins jobs and pipelines", "GitHub Actions for test suites", "Parallel runs, reports and notifications", "Quality gates and flaky-test policies"]),
    ],
  },

  /* ─────────────────────────── SDET ─────────────────────────── */
  {
    slug: "sdet-engineering", stage: 6, title: "SDET: Framework & Strategy", icon: "Layers", level: "Expert", audience: "SDET",
    summary: "Design frameworks, own test strategy and lead quality engineering.",
    practiceCategory: "career",
    modules: [
      mod("Framework architecture", "Design it, don't just use it.", ["Hybrid framework anatomy and folder structure", "Design patterns: Singleton, Factory, Builder", "Configuration and environment management", "Logging and reporting (Extent, Allure)", "API framework folder structure"]),
      mod("Quality strategy", "Decide what to automate and why.", ["The test pyramid and automation ROI", "Choosing what to automate", "Flaky tests: causes and cures", "Test data strategy at scale", "Automation code review"]),
      mod("Modern SDET topics", "Containers, distributed systems, security and observability.", ["Docker for test automation", "Testing microservices and event-driven systems", "Security testing basics for SDETs", "Observability and failure triage"]),
      mod("Leading quality", "The senior and managerial rounds.", ["A day in the life of an automation tester", "Estimating testing effort", "Handling deadlines and risk-based testing", "Managerial round scenarios"]),
    ],
  },
  {
    slug: "ai-testing", stage: 6, title: "AI Quality Engineering", icon: "Sparkles", level: "Advanced", audience: "SDET",
    summary: "Test AI features and use AI to test: evals, hallucinations, prompt injection and agents.",
    practiceCategory: "ai-testing",
    modules: [
      mod("Testing AI systems", "New failure modes, new techniques.", ["How testing AI differs from testing code", "Evaluation sets and golden data", "Hallucination and grounding checks", "Prompt injection and safety testing", "Testing tool-using agents"]),
      mod("AI-assisted testing", "Use AI in your own workflow.", ["AI for test design and data generation", "Self-healing locators: promise and limits", "Reviewing AI-generated test code"]),
    ],
  },
];

// Attach each track's written lessons to its outline.
for (const track of tracks) {
  const bySlug = new Map((writtenByTrack[track.slug] ?? []).map((l) => [l.slug, l]));
  for (const m of track.modules) for (const ref of m.lessons) ref.lesson = bySlug.get(ref.slug);
}

export const stages: Stage[] = [
  { n: 1, title: "Manual testing", summary: "Think like a tester: design tests, find and report bugs." },
  { n: 2, title: "Programming", summary: "Learn one language from scratch (Java or Python) plus SQL." },
  { n: 3, title: "Automation", summary: "Automate web, mobile and API testing, then BDD and performance." },
  { n: 4, title: "Git", summary: "Version-control your test code and work in a team repo." },
  { n: 5, title: "CI/CD", summary: "Run your tests automatically on every change." },
  { n: 6, title: "SDET & AI quality", summary: "Design frameworks, own strategy, and test AI systems." },
];

/* ───────────── helpers ───────────── */

export const getTrack = (slug: string) => tracks.find((t) => t.slug === slug);

export function flatLessons(track: Track) {
  return track.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m })));
}

export function findLesson(trackSlug: string, lessonSlug: string) {
  const track = getTrack(trackSlug);
  if (!track) return null;
  const flat = flatLessons(track);
  const idx = flat.findIndex((l) => l.slug === lessonSlug);
  if (idx < 0 || !flat[idx].lesson) return null;
  const writtenOnly = flat.filter((l) => l.lesson);
  const wIdx = writtenOnly.findIndex((l) => l.slug === lessonSlug);
  return { track, ref: flat[idx], lesson: flat[idx].lesson!, prev: writtenOnly[wIdx - 1], next: writtenOnly[wIdx + 1] };
}

export const trackStats = (t: Track) => {
  const all = flatLessons(t);
  return { total: all.length, written: all.filter((l) => l.lesson).length, minutes: all.reduce((n, l) => n + (l.lesson?.minutes ?? 0), 0) };
};

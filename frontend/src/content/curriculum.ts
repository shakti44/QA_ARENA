import type { Lesson, LessonRef, Module, Stage, Track } from "./types";
import { manualFundamentals } from "./lessons/manual-fundamentals";
import { manualTestDesign } from "./lessons/manual-test-design";
import { manualLevels } from "./lessons/manual-levels";
import { manualArtifacts } from "./lessons/manual-artifacts";
import { manualDefectsAgile } from "./lessons/manual-defects-agile";
import { javaModern } from "./lessons/java-modern";
import { javaIntro } from "./lessons/java-intro";
import { pythonOperators } from "./lessons/python-operators";
import { pythonIntro } from "./lessons/python-intro";
import { pythonStrings } from "./lessons/python-strings";
import { pythonFunctionsMore, pythonStdlib } from "./lessons/python-stdlib";
import { manualQualityProcess, manualTestDesignExtra } from "./lessons/manual-quality-process";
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
import { sqlIntro, sqlChanging, sqlMore } from "./lessons/sql-basics";
import { manualSpecialised } from "./lessons/manual-specialised";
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
import { frameworkJava } from "./lessons/framework-java";
import { frameworkPython } from "./lessons/framework-python";
import { frameworkMore } from "./lessons/framework-more";
import { appiumLessons } from "./lessons/appium";
import { appiumMore } from "./lessons/appium-more";
import { seleniumModern } from "./lessons/selenium-modern";
import { playwrightStart, playwrightMore } from "./lessons/playwright-start";
import { apiRest, apiMore } from "./lessons/api-more";
import { performanceLessons } from "./lessons/performance";
import { apiPostmanRestAssured } from "./lessons/api-postman-restassured";
import { ciCdLessons } from "./lessons/ci-cd";
import { gitMore, ciMore, bddMore, sdetUnit, aiMore } from "./lessons/devops-more";
import { aiExtra } from "./lessons/ai-more";
import { promptEngineeringLessons } from "./lessons/prompt-engineering";
import { javaControlMethods } from "./lessons/java-control-methods";
import { javaStringsArrays } from "./lessons/java-strings-arrays";
import { javaOop } from "./lessons/java-oop";
import { javaCollections } from "./lessons/java-collections";
import { javaCodingRound } from "./lessons/java-coding-round";

/** Written lessons per track. Slugs only need to be unique within a track (Java and Python share titles). */
const writtenByTrack: Record<string, Lesson[]> = {
  "manual-testing": [...manualFundamentals, ...manualQualityProcess, ...manualLevels, ...manualTestDesign, ...manualTestDesignExtra, ...manualArtifacts, ...manualDefectsAgile, ...manualSpecialised],
  "python-for-testers": [
    ...pythonIntro, ...pythonGettingStarted, ...pythonBasics, ...pythonStrings, ...pythonOperators, ...pythonDecisions, ...pythonLoops, ...pythonCollections,
    ...pythonCollectionsMore, ...pythonFunctions, ...pythonFunctionsMore, ...pythonErrorsFiles, ...pythonStdlib, ...pythonOop, ...pythonBeyond, ...pythonFrameworks, ...pythonPytest,
  ],
  "sql-for-testers": [...sqlIntro, ...sqlLessons, ...sqlChanging, ...sqlMore],
  git: [...gitLessons, ...gitMore],
  playwright: [...playwrightStart, ...playwrightLessons, ...playwrightMore],
  "sdet-engineering": [...sdetFramework, ...sdetStrategy, ...sdetUnit, ...sdetModern],
  "ai-testing": [...aiTestingLessons, ...aiMore, ...aiExtra],
  "prompt-engineering": promptEngineeringLessons,
  "bdd-cucumber": [...bddLessons, ...bddMore],
  appium: [...appiumLessons, ...appiumMore],
  "performance-testing": performanceLessons,
  "framework-development": [...frameworkJava, ...frameworkPython, ...frameworkMore],
  "api-testing": [...apiHttp, ...apiRest, ...apiPostmanRestAssured, ...apiMore],
  "selenium-webdriver": [...seleniumBasics, ...seleniumInteractions, ...seleniumTestngGrid, ...seleniumModern],
  "ci-cd": [...ciCdLessons, ...ciMore],
  "java-for-testers": [...javaIntro, ...javaGettingStarted, ...javaControlMethods, ...javaStringsArrays, ...javaOop, ...javaCollections, ...javaModern, ...javaCodingRound],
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
    intro: {
      forWho: "Anyone starting in software testing, with no technical background needed. Also useful for developers and BAs who want to think like testers.",
      before: [{ text: "A computer and curiosity: no coding, no tools to install" }],
      outcomes: ["Explain what testing is and where it fits in the SDLC and Agile", "Design tests with equivalence partitioning, boundary values, decision tables and more", "Write test scenarios, test cases and bug reports a lead would approve", "Talk confidently in a manual testing interview"],
    },
    practiceCategory: "manual-testing",
    modules: [
      mod("Testing fundamentals", "Why testing exists and where it fits in delivery.", [
        "What software testing is and why it matters",
        "Errors, defects and failures",
        "The seven testing principles",
        "SDLC and STLC",
        "SDLC models compared: Waterfall, V-model, iterative, spiral, Agile",
        "Verification vs validation",
        "QA vs QC vs testing", "Requirement documents: BRD, SRS and user stories",
        "Static testing: reviews, walkthroughs and inspections",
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
        "White-box techniques: statement and branch coverage",
        "Use case testing", "Pairwise testing",
      ]),
      mod("Test artifacts", "The documents real QA teams produce and review.", [
        "Test strategy vs test plan",
        "Product risk vs project risk",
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
      mod("Specialised testing", "Usability, accessibility, compatibility, localization and mobile.", [
        "Usability and accessibility testing",
        "Compatibility and cross-browser testing",
        "Localization and globalization testing",
        "Mobile app testing checklist",
      ]),
    ],
  },
  /* ─────────────────────── PROGRAMMING ─────────────────────── */
  {
    slug: "java-for-testers", stage: 2, title: "Java from Scratch", icon: "Coffee", level: "Beginner", audience: "Foundations",
    summary: "Learn Java from zero, the way automation engineers use it, and finish ready for the coding round.",
    intro: {
      forWho: "Testers who want to automate with Java and Selenium, and anyone preparing for a Java coding round. No programming experience needed.",
      before: [{ text: "Manual Testing Foundations (recommended first)", track: "manual-testing" }, { text: "A computer where you can install the JDK and an IDE" }],
      outcomes: ["Write and run Java programs from scratch", "Use OOP, collections, exceptions, streams and threads the way frameworks do", "Solve the string and array programs asked in tester interviews", "Be ready for Selenium with Java"],
    },
    practiceCategory: "java-automation",
    modules: [
      mod("Getting started", "What Java is, how to install it and how a program runs.", ["What is Java and why testers use it", "Installing the JDK and an IDE", "How Java runs: JDK, JRE and JVM", "Your first Java program, line by line", "Java syntax: comments, keywords and naming conventions"]),
      mod("Variables, operators and I/O", "Store values, calculate, compare, print and read input.", ["Variables and primitive data types", "Type casting and wrapper classes", "Arithmetic, assignment and increment operators", "Comparison, logical and ternary operators", "Printing and formatted output", "Reading input with Scanner"]),
      mod("Control flow", "Make decisions and repeat work.", ["if, else if and else", "switch statements and switch expressions", "for and for-each loops", "while and do-while loops", "break and continue", "Practice: number and pattern programs"]),
      mod("Methods", "Package logic into reusable blocks.", ["Writing and calling methods", "Pass-by-value: primitives, arrays and objects", "Returning several values and varargs", "Method overloading"]),
      mod("Strings and arrays", "The data you'll handle most.", ["Strings and immutability", "Common String methods", "StringBuilder", "Arrays", "Practice: string and array programs"]),
      mod("Classes and objects", "Model things in code: fields, constructors and keywords.", ["Classes and objects", "Constructors", "this and super", "The static keyword", "The final keyword"]),
      mod("The four pillars of OOP", "Inheritance, polymorphism, abstraction and encapsulation.", ["Inheritance", "Polymorphism: overloading vs overriding", "Abstract classes", "Interfaces", "Encapsulation and access modifiers", "Packages and imports"]),
      mod("Collections", "Lists, sets and maps, and how they work inside.", ["The Collections Framework and ArrayList", "Sets: HashSet, LinkedHashSet and TreeSet", "Maps: HashMap, LinkedHashMap and TreeMap", "Generics", "Choosing collections: ArrayList vs LinkedList, HashMap vs TreeMap", "Sorting with Comparable and Comparator", "HashMap internals for interviews"]),
      mod("Exceptions", "Handle failures cleanly.", ["Exception handling: checked vs unchecked", "Custom exceptions in frameworks"]),
      mod("Modern Java", "Lambdas, streams, enums and the rest of the interview syllabus.", ["Lambdas and functional interfaces", "The Stream API", "Nested and inner classes", "Enums", "Serialization"]),
      mod("Concurrency", "Threads and parallel test runs.", ["Creating threads: Runnable, Thread and ExecutorService", "Race conditions and thread safety"]),
      mod("Coding round practice", "The programs interviewers ask testers.", ["String problems: reverse, palindrome, anagram", "Array problems: largest, second largest, missing number", "Counting characters and words", "Tricky Java output questions"]),
    ],
  },
  {
    slug: "python-for-testers", stage: 2, title: "Python from Scratch", icon: "FileCode2", level: "Beginner", audience: "Foundations",
    summary: "Start from zero and build up to classes, files and pytest, with practice after every lesson.",
    intro: {
      forWho: "Testers who want to automate with Python, pytest or Playwright. Starts at zero: you run your first program within the first three lessons.",
      before: [{ text: "Manual Testing Foundations (recommended first)", track: "manual-testing" }, { text: "A browser: every example runs right on the page" }],
      outcomes: ["Write Python programs with variables, loops, functions and classes", "Read and write test data in files, JSON and CSV", "Write and organise tests with pytest fixtures and parametrize", "Be ready for Selenium, Playwright or API automation in Python"],
    },
    practiceCategory: "python-automation",
    modules: [
      mod("Getting started", "What Python is, how to install it and the rules every program follows.", ["What is Python and why testers use it", "Installing Python and VS Code", "Your first Python program", "Python syntax: indentation, comments and keywords"]),
      mod("Variables and data types", "Store values, know their types and convert between them.", ["Variables and naming rules", "Numbers, strings and booleans", "Type conversion", "Input and output"]),
      mod("Strings", "Slice, clean, search and format text.", ["String indexing and slicing", "String methods", "String formatting and escape characters"]),
      mod("Operators", "The symbols that calculate, compare and combine values.", ["Arithmetic and assignment operators", "Comparison operators", "Logical operators and short-circuiting", "Membership and identity operators", "Operator precedence"]),
      mod("Decisions", "Make your code choose a path.", ["if, elif and else", "Practice: decision problems"]),
      mod("Loops", "Repeat work without repeating code.", ["for loops and range", "Looping over strings", "break, continue and loop else", "while loops", "Practice: loop problems"]),
      mod("Data structures", "Python's four built-in collections.", ["Lists", "Tuples", "Sets", "Dictionaries", "Practice: collection problems"]),
      mod("Functions", "Name and reuse your logic.", ["Defining and calling functions", "Positional, keyword and default arguments", "Return values and scope", "*args and **kwargs", "lambda, map and filter", "Built-in functions you'll use every day", "Recursion"]),
      mod("Errors and files", "Handle failures and test data.", ["Exceptions and try/except", "Reading and writing files", "JSON and CSV test data"]),
      mod("Object-oriented Python", "From blueprint to framework-ready classes.", ["Classes and objects", "Constructors and self", "Instance, class and static methods", "Inheritance and method resolution order", "Polymorphism and duck typing", "Encapsulation: protected and private", "Abstraction with abstract base classes", "Mini project: a page object in Python"]),
      mod("Beyond the basics", "Tools every automation engineer uses.", ["Modules and packages", "Standard library tour: math, random, datetime and os", "Regular expressions for testers", "Decorators", "Virtual environments and pip"]),
      mod("Python for frameworks", "The language features senior SDET interviews probe.", ["Iterators and generators", "Context managers and the with statement", "Copies, dataclasses and type hints", "Logging for test frameworks", "Threads, processes, asyncio and the GIL"]),
      mod("Pytest", "Write, organise and scale tests.", ["Writing your first pytest test", "Fixtures and scopes", "conftest.py and sharing fixtures", "Parametrize and markers", "Plugins: xdist, rerunfailures, html reports"]),
    ],
  },

  {
    slug: "sql-for-testers", stage: 2, title: "SQL for Testers", icon: "Database", level: "Beginner", audience: "Foundations",
    summary: "Query, join and verify data the way back-end testers do every day.",
    intro: {
      forWho: "Testers who need to check data behind the UI and API, and anyone facing SQL questions in a QA interview.",
      before: [{ text: "Manual Testing Foundations", track: "manual-testing" }, { text: "No database install needed: queries run in your browser" }],
      outcomes: ["Query, filter, sort and group data", "Join tables to compare what the UI shows with what was stored", "Write the classic interview queries (nth highest, duplicates)", "Spot data-integrity bugs with constraint checks"],
    },
    practiceCategory: "sql",
    modules: [
      mod("Getting started", "What databases are and how to read a table.", ["What is a database and SQL", "The sample database and SELECT"]),
      mod("Filtering and sorting", "Ask for exactly the rows you need.", ["Filtering rows with WHERE", "NULL values", "Sorting, limiting and DISTINCT"]),
      mod("Summarising data", "Counts, totals and groups.", ["Aggregate functions: COUNT, SUM, AVG, MIN and MAX", "GROUP BY and HAVING"]),
      mod("Combining tables", "Joins, subqueries and set operations.", ["INNER JOIN", "LEFT JOIN and finding missing rows", "Joining several tables and self joins", "Subqueries: single values and IN lists", "EXISTS, correlated subqueries and derived tables", "UNION, UNION ALL and EXCEPT"]),
      mod("Changing data", "Insert, update and delete safely.", ["INSERT, UPDATE and DELETE", "CASE, string and date functions", "Views, indexes and transactions"]),
      mod("SQL in testing", "Use the database as a test oracle.", ["Validating UI and API results in the database", "Constraints, keys and data integrity checks", "Second and nth highest salary", "Finding and deleting duplicates"]),
    ],
  },

  /* ─────────────────────── AUTOMATION ─────────────────────── */
  {
    slug: "selenium-webdriver", stage: 3, title: "Selenium WebDriver", icon: "MousePointerClick", level: "Intermediate", audience: "Automation",
    summary: "Build reliable browser automation from your first script to a full framework.",
    intro: {
      forWho: "Testers who know Java basics and want to automate browsers with the most widely used tool in the industry.",
      before: [{ text: "Java from Scratch, at least up to OOP and collections", track: "java-for-testers" }, { text: "Manual Testing Foundations", track: "manual-testing" }],
      outcomes: ["Write stable Selenium tests with good locators and explicit waits", "Handle frames, windows, alerts, dropdowns, uploads and actions", "Build a Page Object framework with TestNG", "Run suites in parallel, on Grid and from Jenkins"],
    },
    practiceCategory: "selenium",
    modules: [
      mod("Getting started", "Architecture and first script.", ["How WebDriver works", "Project setup with Maven", "Your first test: open, find, act, assert"]),
      mod("Locating elements", "Locators that survive UI changes.", ["The eight locator strategies", "XPath from basic to axes", "CSS selectors", "Choosing stable locators"]),
      mod("Synchronisation", "Kill flaky waits.", ["Why tests need waits: implicit waits", "Explicit and fluent waits", "ExpectedConditions you'll actually use", "StaleElementReferenceException and how to fix it"]),
      mod("Interactions", "Everything beyond click and type.", ["Dropdowns with the Select class", "Checkboxes and radio buttons", "JavaScript alerts", "Frames and iframes", "Multiple windows and tabs", "Actions class: hover, drag and drop, keyboard", "JavascriptExecutor: scroll, click, read values", "File upload and download", "Screenshots on failure"]),
      mod("Page Object Model", "Structure that scales.", ["Page Object Model explained", "PageFactory and @FindBy", "Base page and base test classes"]),
      mod("TestNG", "Run, group and report.", ["TestNG annotations and execution order", "Hard and soft assertions", "testng.xml, groups and priorities", "DataProvider for data-driven tests", "Listeners and retry analyzer", "Parallel execution"]),
      mod("Selenium Grid and CI", "Scale and automate the runs.", ["Selenium Grid and cloud providers", "Headless and cross-browser runs", "Running suites from Jenkins", "Selenium 4 features you should know"]),
    ],
  },
  {
    slug: "playwright", stage: 3, title: "Playwright", icon: "Theater", level: "Intermediate", audience: "Automation",
    summary: "Modern, auto-waiting browser automation with TypeScript and the Playwright test runner.",
    intro: {
      forWho: "Testers who want modern, auto-waiting browser automation with TypeScript and the Playwright test runner.",
      before: [{ text: "Basic programming in any language (Python or Java track)", track: "python-for-testers" }, { text: "Manual Testing Foundations", track: "manual-testing" }],
      outcomes: ["Write reliable tests with role-based locators and web-first assertions", "Use fixtures, page objects, projects and parallel runs", "Mock the network, reuse login state and test APIs", "Debug with traces and the UI mode"],
    },
    practiceCategory: "playwright",
    modules: [
      mod("Getting started", "Install Playwright and learn the language it's written in.", ["What is Playwright and how to install it", "Your first Playwright test", "JavaScript and TypeScript essentials for Playwright"]),
      mod("Core concepts", "Why Playwright behaves differently.", ["Browsers, contexts and pages", "Locators: getByRole, getByLabel and friends", "Auto-waiting and actionability", "Web-first assertions"]),
      mod("Test runner", "Organise and scale.", ["Built-in fixtures, hooks and grouping", "Custom fixtures", "Page objects in Playwright", "Configuration, projects and parallelism", "Global setup, annotations and reporters", "Authentication state reuse"]),
      mod("Browser features", "Frames, popups, files and visuals.", ["Working with iframes", "Popups, new tabs and dialogs", "Downloads and file uploads", "Visual comparisons and screenshots"]),
      mod("Advanced", "The features interviewers ask about.", ["Network interception and mocking", "API testing with request context", "Tracing, debugging and the UI mode", "Scenario-based Playwright questions"]),
    ],
  },
  {
    slug: "api-testing", stage: 3, title: "API Testing", icon: "Webhook", level: "Intermediate", audience: "Automation",
    summary: "HTTP fundamentals, Postman, and automated API suites with Rest Assured.",
    intro: {
      forWho: "Testers moving beyond the UI. Covers manual API testing with Postman and automation with Rest Assured.",
      before: [{ text: "Manual Testing Foundations", track: "manual-testing" }, { text: "Java basics for the Rest Assured lessons", track: "java-for-testers" }],
      outcomes: ["Explain HTTP methods, status codes, headers and JSON", "Test APIs by hand in Postman with variables, scripts and chaining", "Automate API checks with Rest Assured and schema validation", "Test pagination, caching, contracts and authentication"],
    },
    practiceCategory: "api-testing",
    modules: [
      mod("HTTP and REST fundamentals", "The protocol under every API test.", ["What an API is", "REST vs SOAP", "REST principles, statelessness and versioning", "HTTP methods and idempotency", "Status codes that matter", "Headers, query params and path params", "JSON and schema basics"]),
      mod("Manual API testing with Postman", "Explore and verify APIs by hand.", ["Requests, environments and variables", "Writing Postman tests and chaining requests", "API keys, Basic auth and bearer tokens", "OAuth 2.0 and testing authentication", "Negative API testing", "API security checks testers can run", "Collections and Newman in CI"]),
      mod("Beyond the basics", "Paging, caching, contracts, mocks and GraphQL.", ["Pagination, filtering, sorting and caching", "Contract testing, mock servers and OpenAPI", "GraphQL basics for testers"]),
      mod("Rest Assured", "Automate APIs in Java.", ["Given–when–then with Rest Assured", "Request and response specifications", "Validating JSON: JsonPath and schema", "Serialization with POJOs", "Building an API framework"]),
    ],
  },
  {
    slug: "bdd-cucumber", stage: 3, title: "BDD with Cucumber", icon: "Leaf", level: "Intermediate", audience: "Automation",
    summary: "Write behaviour in Gherkin and wire it to Selenium step definitions.",
    intro: {
      forWho: "Automation testers whose teams write behaviour in plain English and want it wired to real tests.",
      before: [{ text: "Selenium WebDriver basics", track: "selenium-webdriver" }, { text: "Java from Scratch", track: "java-for-testers" }],
      outcomes: ["Write clear Gherkin features and scenario outlines", "Connect steps to code with step definitions and glue", "Organise runs with hooks, tags and runners"],
    },
    practiceCategory: "java-automation",
    modules: [
      mod("Cucumber essentials", "From feature file to green run.", ["BDD vs TDD", "Gherkin: Feature, Scenario, Given–When–Then", "Scenario Outline and Examples", "Step definitions and glue", "Background, data tables and doc strings", "Hooks and tags", "Runner options and parallel runs"]),
    ],
  },
  {
    slug: "appium", stage: 3, title: "Mobile Testing with Appium", icon: "Smartphone", level: "Advanced", audience: "Automation",
    summary: "Android and iOS automation: architecture, capabilities, gestures and device strategy.",
    intro: {
      forWho: "Testers who need to automate Android and iOS apps.",
      before: [{ text: "Selenium WebDriver (Appium uses the same WebDriver ideas)", track: "selenium-webdriver" }, { text: "Java or Python basics", track: "java-for-testers" }],
      outcomes: ["Explain Appium's architecture, drivers and capabilities", "Locate mobile elements and perform gestures", "Work with hybrid apps, real devices and device farms", "Debug Android issues with adb and logcat"],
    },
    practiceCategory: "appium",
    modules: [
      mod("Appium fundamentals", "How mobile automation works.", ["Appium architecture and drivers", "Desired capabilities", "Locating mobile elements", "Gestures with W3C actions", "Native, hybrid and webview contexts", "Real devices, emulators and device farms"]),
      mod("Debugging and app state", "adb, logcat, interruptions, permissions and deep links.", ["Debugging Android with adb and logcat", "App lifecycle, permissions and deep links"]),
    ],
  },
  {
    slug: "performance-testing", stage: 3, title: "Performance Testing with JMeter", icon: "Gauge", level: "Advanced", audience: "Automation",
    summary: "Model load, run JMeter tests and read results like a performance engineer.",
    intro: {
      forWho: "Testers asked to find out whether a system copes with real traffic.",
      before: [{ text: "API Testing basics (most load tests drive APIs)", track: "api-testing" }],
      outcomes: ["Choose between load, stress, spike and soak tests", "Read response times, throughput and percentiles correctly", "Build, parameterize and correlate a JMeter test", "Run JMeter in CI and find bottlenecks from the results"],
    },
    practiceCategory: "performance-testing",
    modules: [
      mod("Performance concepts", "What you're measuring and why.", ["Load, stress, spike and soak tests", "Response time, throughput and percentiles", "Workload modelling"]),
      mod("JMeter", "Build and run a load test.", ["Thread groups, samplers and listeners", "Correlation and parameterization", "Assertions and timers", "Reading results and finding bottlenecks", "Running JMeter in non-GUI mode and CI"]),
    ],
  },
  {
    slug: "framework-development", stage: 3, title: "Framework Development from Scratch", icon: "Blocks", level: "Advanced", audience: "Automation",
    summary: "Build hybrid, data-driven, keyword-driven, BDD and Robot Framework test frameworks in Java and Python, step by step.",
    intro: {
      forWho: "Automation testers who can write tests and now want to design and build the framework around them, in Java or Python.",
      before: [{ text: "Java or Python from Scratch", track: "java-for-testers" }, { text: "Selenium or Playwright", track: "selenium-webdriver" }, { text: "API Testing helps", track: "api-testing" }],
      outcomes: ["Explain linear, modular, data-driven, keyword-driven, BDD and hybrid frameworks", "Build a hybrid framework in Java (Maven, TestNG) and in Python (pytest), layer by layer", "Add Cucumber, pytest-bdd, behave and Robot Framework layers, plus API and mobile", "Run it in parallel and in CI, and explain it confidently in interviews"],
    },
    practiceCategory: "frameworks",
    modules: [
      mod("Framework foundations", "What a framework is and which kind to build.", ["What a test automation framework is", "Framework types: linear to hybrid", "Choosing your stack: Java or Python"]),
      mod("Build it in Java", "Maven, TestNG and Selenium, one layer at a time.", ["Java project setup: Maven, folders and dependencies", "Java config and environments", "Java driver factory and ThreadLocal", "Java page objects with a BasePage", "Java data-driven tests: DataProvider, JSON and CSV", "Java keyword-driven layer", "Java listeners, screenshots, retry and reports"]),
      mod("Build it in Python", "pytest, fixtures and Selenium, the same layers.", ["Python project setup: venv, folders and pytest.ini", "Python config and environments", "Python fixtures and conftest layers", "Python page objects", "Python data-driven tests: parametrize, JSON and CSV", "Python keyword-driven layer", "Python logging, screenshots and reports"]),
      mod("BDD frameworks", "Cucumber, pytest-bdd and behave on top of page objects.", ["BDD framework in Java: Cucumber with TestNG", "BDD framework in Python: pytest-bdd and behave", "Sharing state between steps safely"]),
      mod("Robot Framework", "Keyword-driven testing for web, API and mobile.", ["Robot Framework basics: install, syntax and first test", "Robot Framework keywords, resources and page objects", "Extending Robot Framework with Python libraries", "Robot Framework for API and mobile tests", "Running Robot: tags, variables, reports and pabot"]),
      mod("Beyond the browser", "API and mobile layers in the same framework.", ["Adding an API layer to the framework", "Adding mobile with Appium to the same framework"]),
      mod("Running and growing", "CI, parallel runs, good habits and interviews.", ["Running the framework in CI: Jenkins and GitHub Actions", "Parallel runs and Selenium Grid", "Framework best practices and common mistakes", "Explaining your framework in an interview"]),
      mod("Project", "Put it all together.", ["Project: build a hybrid framework from scratch"]),
    ],
  },
  {
    slug: "git", stage: 4, title: "Git for Testers", icon: "GitBranch", level: "Beginner", audience: "Automation",
    summary: "Version-control your test code and collaborate through branches and pull requests.",
    intro: {
      forWho: "Every tester who writes or reviews test code.",
      before: [{ text: "Any automation course, so you have code to manage", track: "selenium-webdriver" }],
      outcomes: ["Use the daily Git loop: status, add, commit, push, pull", "Branch, merge, rebase and resolve conflicts", "Work through pull requests and code review", "Undo mistakes safely, stash work and cherry-pick fixes"],
    },
    practiceCategory: "automation-tooling",
    modules: [
      mod("Git basics", "Save and share your work.", ["Why version control", "Setting up Git and creating a repository", "The everyday loop: status, add, commit and diff", "Working with remotes: push, pull and fetch"]),
      mod("Working in a team", "Branches, merges and reviews.", ["Branches and merging", "Rebase vs merge", "Resolving merge conflicts", "Pull requests and code review"]),
      mod("Fixing and tidying", "Undo, park, copy and label work.", ["Undoing mistakes: restore, reset and revert", "Stash and cherry-pick", "Tags and squashing commits"]),
    ],
  },
  {
    slug: "ci-cd", stage: 5, title: "CI/CD for Testers", icon: "Workflow", level: "Intermediate", audience: "Automation",
    summary: "Run your suites automatically on every change and report results to the team.",
    intro: {
      forWho: "Automation testers who want their suites to run on every change, not just on their laptop.",
      before: [{ text: "Git for Testers", track: "git" }, { text: "One automation course", track: "selenium-webdriver" }],
      outcomes: ["Explain CI/CD and where each kind of test runs", "Run test suites from Maven, Jenkins and GitHub Actions", "Publish reports, run in parallel and send notifications", "Set quality gates and a policy for flaky tests"],
    },
    practiceCategory: "automation-tooling",
    modules: [
      mod("Pipelines", "Tests in the delivery pipeline.", ["What CI/CD is and where tests run", "Maven lifecycle for test projects", "Jenkins jobs and pipelines", "Jenkins triggers, parameters and job types", "GitHub Actions for test suites", "Running tests in parallel in CI", "Test reports and notifications", "Quality gates and flaky-test policies"]),
    ],
  },

  /* ─────────────────────────── SDET ─────────────────────────── */
  {
    slug: "sdet-engineering", stage: 6, title: "SDET: Framework & Strategy", icon: "Layers", level: "Expert", audience: "SDET",
    summary: "Design frameworks, own test strategy and lead quality engineering.",
    intro: {
      forWho: "Automation engineers aiming for SDET, lead or senior roles.",
      before: [{ text: "At least one automation course", track: "selenium-webdriver" }, { text: "Git and CI/CD", track: "ci-cd" }],
      outcomes: ["Design a framework's architecture and patterns", "Decide what to automate and measure its value", "Handle flaky tests, test data, Docker and microservices", "Answer senior, lead and managerial round questions"],
    },
    practiceCategory: "career",
    modules: [
      mod("Framework architecture", "Design it, don't just use it.", ["Hybrid framework anatomy and folder structure", "Design patterns: Singleton, Factory, Builder", "Configuration and environment management", "Logging and reporting (Extent, Allure)", "API framework folder structure"]),
      mod("Quality strategy", "Decide what to automate and why.", ["The test pyramid and automation ROI", "Choosing what to automate", "Flaky tests: causes and cures", "Test data strategy at scale", "Unit testing for testers: AAA, test doubles and coverage", "Automation code review"]),
      mod("Modern SDET topics", "Containers, distributed systems, security and observability.", ["Docker for test automation", "Testing microservices and event-driven systems", "Security testing basics for SDETs", "Observability and failure triage"]),
      mod("Leading quality", "The senior and managerial rounds.", ["A day in the life of an automation tester", "Estimating testing effort", "Handling deadlines and risk-based testing", "Managerial round scenarios"]),
    ],
  },
  {
    slug: "prompt-engineering", stage: 6, title: "Prompt Engineering", icon: "MessageSquareText", level: "Beginner", audience: "Foundations",
    summary: "Write prompts that give accurate, well-shaped answers: zero-shot, few-shot, CRAFT, chain of thought and more.",
    intro: {
      forWho: "Anyone who uses ChatGPT, Claude, Gemini or Copilot at work, from first prompts to reusable, tested prompts for QA tasks.",
      before: [{ text: "No coding needed; a few lessons show optional Python" }],
      outcomes: ["Write clear prompts with context, role, action, format and tone (CRAFT)", "Use zero-shot, few-shot, structured, constraint and chain-of-thought prompting", "Reduce hallucinations and keep prompts safe from injection and data leaks", "Build, test and share prompts for test design, code, bug reports and logs"],
    },
    practiceCategory: "ai-testing",
    modules: [
      mod("Getting started", "What prompts are and how models read them.", ["What prompt engineering is", "How a model reads your prompt", "From keywords to clear instructions"]),
      mod("Core techniques", "The everyday toolkit.", ["Zero-shot prompting", "Few-shot prompting", "Role prompting and system prompts", "Structured prompts and delimiters", "Asking for structured output", "Constraint-based prompting", "The CRAFT framework"]),
      mod("Reasoning and complex tasks", "Multi-step problems.", ["Chain-of-thought prompting", "Task decomposition and prompt chaining", "Asking the model to check its own work"]),
      mod("Reliable and safe prompts", "Fewer mistakes, no leaks.", ["Reducing hallucinations with grounding", "Testing and improving prompts", "Prompt security: injection and sensitive data"]),
      mod("Prompts for QA work", "Ready-to-use prompts for testers.", ["Prompts for test design and test data", "Prompts for automation code and review", "Prompts for bug reports, logs and summaries", "Building a team prompt library"]),
      mod("Project", "Put it all together.", ["Project: design, test and ship a prompt"]),
    ],
  },
  {
    slug: "ai-testing", stage: 6, title: "AI Quality Engineering", icon: "Sparkles", level: "Advanced", audience: "SDET",
    summary: "Test AI features and use AI to test: evals, hallucinations, prompt injection and agents.",
    intro: {
      forWho: "Testers working on AI features, and anyone who wants to use AI in their own testing safely.",
      before: [{ text: "Manual Testing Foundations", track: "manual-testing" }, { text: "Some automation experience helps", track: "python-for-testers" }],
      outcomes: ["Explain LLM basics: tokens, context windows and temperature", "Build eval sets, calibrate LLM judges and gate releases in CI", "Test RAG retrieval, hallucinations, injection, bias and agents", "Use AI for test design, visual checks and failure triage, while reviewing its output"],
    },
    practiceCategory: "ai-testing",
    modules: [
      mod("AI basics for testers", "The words and ideas you need first.", ["AI and LLM basics for testers", "Prompting for testers", "How testing AI differs from testing code"]),
      mod("Evaluating AI features", "Evals, judges, RAG and regressions.", ["Evaluation sets and golden data", "LLM-as-judge and human review", "Hallucination and grounding checks", "Testing RAG: retrieval and citations", "Consistency and regression after model changes", "Evals in CI: tools and score gates"]),
      mod("Safety, fairness and agents", "Try to break it on purpose.", ["Prompt injection and safety testing", "Bias and fairness testing", "Latency, cost and messy input", "Testing tool-using agents"]),
      mod("Testing ML models", "Classifiers and predictions.", ["Testing ML models: metrics, data and drift"]),
      mod("AI-assisted testing", "Use AI in your own workflow.", ["AI for test design and data generation", "Self-healing locators: promise and limits", "Visual AI testing", "Using AI to triage test failures", "Reviewing AI-generated test code", "AI agents and MCP in test automation"]),
      mod("Project", "Put it all together.", ["Your first AI eval project, step by step"]),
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

/** Plain, numbered table of contents for the lesson sidebar (no lesson bodies). */
export function outlineData(track: Track) {
  let n = 0;
  const modules = track.modules.map((m) => ({
    slug: m.slug, title: m.title,
    lessons: m.lessons.map((l) => ({ slug: l.slug, title: l.title, n: ++n, written: !!l.lesson })),
  }));
  return { track: { slug: track.slug, title: track.title, icon: track.icon }, modules, total: n };
}

export const trackStats = (t: Track) => {
  const all = flatLessons(t);
  return { total: all.length, written: all.filter((l) => l.lesson).length, minutes: all.reduce((n, l) => n + (l.lesson?.minutes ?? 0), 0) };
};

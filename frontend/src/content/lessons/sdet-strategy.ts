import type { Lesson } from "../types";

const py = String.raw;

export const sdetStrategy: Lesson[] = [
  /* ───────────── Quality strategy ───────────── */
  {
    slug: "the-test-pyramid-and-automation-roi",
    title: "The test pyramid and automation ROI",
    minutes: 12,
    objectives: ["Explain the test pyramid and its anti-pattern (ice-cream cone)", "Calculate a simple automation return on investment", "Argue for the right mix of test levels"],
    blocks: [
      { type: "code", lang: "text", caption: "The test pyramid", code: "            /\\\n           /UI\\         few: slow, costly, brittle, but test real user journeys\n          /----\\\n         / API  \\       more: fast, stable, test business rules and integration\n        /--------\\\n       /  Unit    \\     most: milliseconds, pinpoint failures, written by developers\n      /------------\\" },
      { type: "p", text: "Push each check to the **lowest level that can catch the bug**. A discount rule can be tested with a unit or API test in milliseconds; a UI test for each discount combination would take minutes and break with every redesign." },
      { type: "table", head: ["", "Pyramid", "Ice-cream cone (anti-pattern)"], rows: [
        ["Shape", "Many unit, some API, few UI", "Mostly manual and UI, few unit"],
        ["Feedback", "Minutes", "Hours or days"],
        ["Flakiness", "Low", "High"],
        ["Cost of change", "Low", "High"],
      ] },
      { type: "h", text: "A simple ROI calculation" },
      { type: "code", lang: "python", code: py`manual_minutes_per_run = 240      # regression by hand
runs_per_month = 8                # two per week
build_hours = 120                 # to automate the suite
maintain_hours_per_month = 10

manual_hours_per_month = manual_minutes_per_run / 60 * runs_per_month
saved_per_month = manual_hours_per_month - maintain_hours_per_month
breakeven_months = build_hours / saved_per_month

print(f"Manual effort: {manual_hours_per_month:.0f} h/month")
print(f"Net saving: {saved_per_month:.0f} h/month")
print(f"Break-even after {breakeven_months:.1f} months")` },
      { type: "code", lang: "text", caption: "Output", code: "Manual effort: 32 h/month\nNet saving: 22 h/month\nBreak-even after 5.5 months" },
      { type: "p", text: "Time saved is only part of the return. Automation also gives **faster feedback** (bugs found the same day are cheaper to fix), **more frequent runs** (every PR instead of every release), and frees testers for exploratory testing, which finds the bugs scripts miss." },
      { type: "callout", tone: "warn", title: "Automation isn't free", text: "Maintenance, flaky-test triage, infrastructure and onboarding are real costs. A suite nobody trusts has negative ROI: people rerun it, ignore it, and still test manually." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Explain the test pyramid.” Levels, why each is that size, the ice-cream-cone anti-pattern, and an example of moving a UI test down to the API level. “How do you justify automation?” Break-even plus feedback speed and quality benefits, minus maintenance." },
    ],
    keyPoints: ["Many unit, some API, few UI tests.", "Test at the lowest level that catches the bug.", "ROI = saved effort − build and maintenance, plus faster feedback.", "Flaky, untrusted suites destroy ROI."],
    quiz: [
      { q: "A pricing rule has 30 combinations. Best level for most of them?", options: ["UI", "Unit/API", "Manual", "Load test"], answer: 1, why: "Fast, stable and precise at lower levels." },
    ],
  },
  {
    slug: "choosing-what-to-automate",
    title: "Choosing what to automate",
    minutes: 11,
    objectives: ["Score candidate tests for automation", "Know what not to automate", "Build an automation backlog"],
    blocks: [
      { type: "h", text: "Good candidates" },
      { type: "list", items: [
        "**Repeated often**: regression, smoke, every-build checks.",
        "**High business risk**: login, payment, checkout, data integrity.",
        "**Stable** features whose behaviour won't change next sprint.",
        "**Data-heavy**: the same steps with many inputs.",
        "**Hard or slow by hand**: many browsers, big calculations, API combinations.",
      ] },
      { type: "h", text: "Poor candidates" },
      { type: "list", items: [
        "Features still being designed or changing every sprint.",
        "One-off checks run once.",
        "Usability, look-and-feel and exploratory testing, which need human judgement.",
        "Tests needing hardware or third parties you can't control (unless you can stub them).",
        "Anything where building and maintaining the test costs more than running it manually.",
      ] },
      { type: "h", text: "A scoring model" },
      { type: "code", lang: "python", code: py`candidates = {
    "Checkout with card":    {"frequency": 5, "risk": 5, "stability": 4, "effort": 3},
    "Profile photo upload":  {"frequency": 2, "risk": 2, "stability": 4, "effort": 3},
    "New dashboard (beta)":  {"frequency": 3, "risk": 3, "stability": 1, "effort": 4},
    "Password reset email":  {"frequency": 4, "risk": 4, "stability": 5, "effort": 2},
}

def score(c):
    # value grows with frequency, risk and stability; effort counts against it
    return c["frequency"] + c["risk"] + c["stability"] - c["effort"]

ranked = sorted(candidates.items(), key=lambda kv: score(kv[1]), reverse=True)
for name, c in ranked:
    print(f"{score(c):>3}  {name}")` },
      { type: "code", lang: "text", caption: "Output", code: " 11  Checkout with card\n 11  Password reset email\n  5  Profile photo upload\n  3  New dashboard (beta)" },
      { type: "p", text: "The numbers are only a conversation starter. The point is to make the reasoning visible and agreed with the team, instead of automating whatever is easiest." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Which test cases would you automate first?” High-frequency, high-risk, stable flows such as smoke and core regression. “What would you not automate?” Unstable features, one-offs, usability and exploratory work. Bonus for a simple scoring model." },
    ],
    keyPoints: ["Automate frequent, high-risk, stable, data-heavy tests first.", "Don't automate unstable, one-off, usability or exploratory checks.", "Score candidates to make prioritisation explicit.", "Revisit the backlog as features stabilise."],
    quiz: [
      { q: "Best first automation candidate?", options: ["A beta feature redesigned weekly", "Checkout smoke test run on every build", "Colour contrast review", "A one-time data migration check"], answer: 1, why: "Frequent, critical and stable." },
    ],
  },
  {
    slug: "flaky-tests-causes-and-cures",
    title: "Flaky tests: causes and cures",
    minutes: 13,
    objectives: ["Define flakiness and why it's dangerous", "Diagnose the common root causes", "Run a quarantine-and-fix process"],
    blocks: [
      { type: "p", text: "A **flaky test** passes and fails on the same code. Flakiness is worse than a missing test: people learn to ignore red builds, and real bugs slip through behind “it's just flaky”." },
      { type: "table", head: ["Cause", "Symptom", "Cure"], rows: [
        ["Timing / synchronisation", "Element not found, stale element, intermittent assertion", "Explicit waits on conditions; web-first assertions; never fixed sleeps"],
        ["Shared test data", "Passes alone, fails in suite or in parallel", "Unique data per test; create via API; clean up"],
        ["Test order dependence", "Fails when run alone or in a different order", "Make each test self-sufficient"],
        ["Environment instability", "Random 502/503, slow services", "Health check before the run; stubs for third parties; separate infra failures in reports"],
        ["Brittle locators", "Breaks after unrelated UI changes", "Role/test-id locators agreed with developers"],
        ["Animations, async rendering", "Click intercepted, wrong value read", "Wait for stable state; disable animations in test environments"],
        ["Time and locale", "Fails around midnight, month ends, in another timezone", "Inject a clock; fix timezone/locale in config"],
        ["Resource limits", "Fails only with many parallel workers", "Right-size parallelism; check CI machine memory/CPU"],
      ] },
      { type: "h", text: "Measuring flakiness" },
      { type: "code", lang: "python", code: py`history = {
    "test_login":         "PPPPPPPPPP",
    "test_checkout":      "PPFPPPFPPP",
    "test_search_filter": "PFPFPPFPFP",
    "test_profile":       "FFFFFFFFFF",
}

for name, runs in history.items():
    fails = runs.count("F")
    if fails == 0:
        status = "stable"
    elif fails == len(runs):
        status = "broken (real failure?)"
    else:
        status = f"FLAKY {fails / len(runs):.0%} failure rate"
    print(f"{name:<20} {status}")` },
      { type: "code", lang: "text", caption: "Output", code: "test_login           stable\ntest_checkout        FLAKY 20% failure rate\ntest_search_filter   FLAKY 40% failure rate\ntest_profile         broken (real failure?)" },
      { type: "h", text: "A flaky-test process" },
      { type: "list", ordered: true, items: [
        "**Detect**: track pass/fail history per test (CI analytics, Allure history, or a rerun-on-same-commit job).",
        "**Quarantine**: move the test to a `@flaky` group that doesn't block merges, with a ticket and an owner.",
        "**Fix the root cause** within an agreed time (e.g. two sprints), using traces, logs and screenshots.",
        "**Delete** it if nobody can fix it and it's not worth rewriting. A test that never runs gives false comfort.",
        "Keep automatic retries at **1** and report them; they're a bandage, not a cure.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you handle flaky tests?” Root causes (timing, data, order, environment, locators), quarantine with owner and deadline, retry limited and visible, trend tracking. Give a real example of one you fixed and how." },
    ],
    keyPoints: ["Flaky = different results on the same code; it erodes trust.", "Main causes: timing, shared data, order dependence, environment, locators.", "Detect → quarantine with an owner → fix root cause → or delete.", "Retries are a visible, limited bandage."],
    quiz: [
      { q: "A test passes alone but fails in the full parallel suite. Most likely cause?", options: ["Wrong browser", "Shared or colliding test data", "Slow laptop", "Bad assertion message"], answer: 1, why: "Parallel tests interfering with each other's data." },
    ],
  },
  {
    slug: "test-data-strategy-at-scale",
    title: "Test data strategy at scale",
    minutes: 12,
    objectives: ["Compare test data approaches", "Generate unique, valid data", "Protect personal data in test environments"],
    blocks: [
      { type: "table", head: ["Approach", "Pros", "Cons"], rows: [
        ["Create per test (API/DB)", "Independent, parallel-safe, known state", "Needs APIs or DB access; slower than reuse"],
        ["Seeded fixed dataset", "Fast, predictable", "Tests can change it; conflicts in parallel"],
        ["Synthetic generators (Faker)", "Unlimited, realistic-looking", "Must respect business rules"],
        ["Masked production copy", "Realistic volumes and edge cases", "Privacy risk; heavy to refresh"],
        ["Service virtualisation / mocks", "Control third-party responses", "Can drift from reality"],
      ] },
      { type: "h", text: "Unique, valid data" },
      { type: "code", lang: "python", code: py`import itertools
import random

counter = itertools.count(1)
random.seed(7)                              # fixed seed: reproducible "random" data

def new_customer(run_id="run42"):
    n = next(counter)
    return {
        "email": f"qa+{run_id}-{n}@example.com",   # unique per test and per run
        "phone": f"+91 98{random.randint(10000000, 99999999)}",
        "pincode": random.choice(["411001", "560001", "110001"]),
    }

a, b = new_customer(), new_customer()
print(a["email"], b["email"])
print(a["email"] != b["email"])` },
      { type: "code", lang: "text", caption: "Output", code: "qa+run42-1@example.com qa+run42-2@example.com\nTrue" },
      { type: "list", items: [
        "Include a **run ID** in generated data so you can find and clean up everything from one run.",
        "Use a **fixed seed** when you need reproducible random data; log the seed when you don't.",
        "Keep **boundary and special data** (long names, Unicode, apostrophes like O'Brien) in curated sets alongside random data.",
      ] },
      { type: "h", text: "Privacy" },
      { type: "list", items: [
        "Never copy real customer data into test environments without masking or anonymising it (and the legal basis to do so).",
        "Masking must keep formats valid (a masked card number still passes the Luhn check; a masked email is still an email).",
        "Use reserved domains like `example.com` for emails so nothing is ever sent to a real person.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you manage test data?” Create what each test needs via API with unique values and a run ID, clean up afterwards, keep curated edge-case sets, mask any production-derived data. Mention parallel-safety explicitly." },
    ],
    keyPoints: ["Prefer per-test data created through APIs.", "Unique values + run IDs make parallel runs and clean-up easy.", "Curated edge cases complement random data; seed for reproducibility.", "Mask production data; use example.com emails."],
    quiz: [
      { q: "Why add a run ID to generated emails?", options: ["Looks nicer", "Uniqueness and easy clean-up of one run's data", "Required by SMTP", "Speeds up tests"], answer: 1, why: "Find and remove everything a run created." },
    ],
  },
  {
    slug: "automation-code-review",
    title: "Automation code review",
    minutes: 11,
    objectives: ["Review test code with a clear checklist", "Spot the most common test-code smells", "Give constructive review comments"],
    blocks: [
      { type: "p", text: "Test code is production code for your quality process. Reviewing it catches flaky patterns before they reach the main branch and spreads good practices through the team." },
      { type: "h", text: "Review checklist" },
      { type: "table", head: ["Area", "Questions"], rows: [
        ["Purpose", "Does the test name say what behaviour it checks? Is it at the right level of the pyramid?"],
        ["Assertions", "Does it assert the outcome (not just “no exception”)? Clear failure messages?"],
        ["Independence", "Creates its own data? Cleans up? No order dependence?"],
        ["Synchronisation", "Any `Thread.sleep` / `time.sleep`? Explicit waits on the right condition?"],
        ["Structure", "Locators in page objects? No duplicated steps? Uses existing helpers?"],
        ["Data and config", "No hard-coded URLs, credentials or environment-specific IDs?"],
        ["Readability", "Could a new team member understand it in a minute?"],
        ["Evidence", "Will a failure produce useful logs/screenshots?"],
      ] },
      { type: "h", text: "Spot the smells" },
      { type: "code", lang: "java", caption: "Under review", needs: "Selenium 4 + TestNG (Maven project)", code: `@Test
public void test1() throws Exception {
    driver.get("https://qa.shop.example.com/login");
    driver.findElement(By.xpath("/html/body/div[2]/form/input[1]")).sendKeys("asha@example.com");
    driver.findElement(By.xpath("/html/body/div[2]/form/input[2]")).sendKeys("Passw0rd!");
    driver.findElement(By.xpath("/html/body/div[2]/form/button")).click();
    Thread.sleep(5000);
    try {
        driver.findElement(By.id("welcome"));
    } catch (Exception e) {
        System.out.println("login failed");
    }
}` },
      { type: "list", items: [
        "**`test1`**: the name says nothing; use `validCustomerCanLogIn`.",
        "**Hard-coded URL and credentials**: move to config and secrets.",
        "**Absolute XPaths**: break with any layout change; use ids/labels via a page object.",
        "**`Thread.sleep(5000)`**: slow and still flaky; wait for the welcome element.",
        "**Swallowed exception**: the test can never fail! It prints and passes. Assert instead.",
        "**No page object**: steps will be duplicated across tests.",
      ] },
      { type: "callout", tone: "tip", title: "How to comment", text: "Explain the **why** and offer a fix: “This `sleep` makes the test 5 s slower and still flaky on slow CI agents. Could we use `wait.until(visibilityOfElementLocated(welcome))` instead?” Praise good patterns too, so they spread." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "Interviewers often show code like the example above and ask “What's wrong with this test?” Work through: naming, hard-coding, locators, sleeps, assertions (especially swallowed exceptions), structure, evidence." },
    ],
    keyPoints: ["Review test code as seriously as product code.", "Check purpose, assertions, independence, sync, structure, config, readability, evidence.", "Classic smells: test1 names, sleeps, absolute XPath, hard-coding, swallowed exceptions.", "Explain why and suggest a fix in comments."],
    quiz: [
      { q: "The most serious problem in the example test?", options: ["Using XPath", "The try/catch makes it impossible to fail", "The method name", "Using Chrome"], answer: 1, why: "A test that can't fail gives false confidence." },
    ],
  },

  /* ───────────── Leading quality ───────────── */
  {
    slug: "a-day-in-the-life-of-an-automation-tester",
    title: "A day in the life of an automation tester",
    minutes: 9,
    objectives: ["Describe the typical daily activities of an automation/SDET role", "Explain how testing fits into an Agile sprint", "Answer “walk me through your day” convincingly"],
    blocks: [
      { type: "table", head: ["Time", "Activity"], rows: [
        ["Morning", "Check overnight regression results; triage failures (product bug, test bug, environment); raise or update defects"],
        ["Stand-up", "Share yesterday's progress, today's plan, blockers (e.g. environment down, unclear acceptance criteria)"],
        ["Late morning", "Refinement / three-amigos session: question new stories, add acceptance criteria and edge cases"],
        ["Afternoon", "Test the stories in progress: explore manually first, then automate the stable, valuable checks"],
        ["Afternoon", "Review teammates' test code and PRs; pair with a developer on a tricky bug"],
        ["End of day", "Push tests, check the PR pipeline is green, update the test status on the board"],
      ] },
      { type: "h", text: "Across a sprint" },
      { type: "list", items: [
        "**Planning**: estimate testing effort per story; flag risky stories.",
        "**During**: shift-left (test early builds, review API contracts), automate in-sprint where possible.",
        "**End**: regression, demo support, bug triage, retrospective input (flaky tests, environment issues).",
      ] },
      { type: "callout", tone: "tip", title: "Make it personal", text: "Interviewers can tell a memorised answer from experience. Use your real tools and give one specific example: “On Tuesday the nightly run showed 12 failures; 10 were one expired test-user password, which I fixed in config, and 2 were a real pricing bug I logged.”" },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Walk me through a typical day.” Cover failure triage, stand-up, refinement, testing and automating stories, code reviews and CI health, with one concrete story." },
    ],
    keyPoints: ["Daily: triage results, stand-up, refinement, test and automate, review, keep CI green.", "Sprint: estimate, shift-left, in-sprint automation, regression, retro.", "Answer with real tools and a specific example."],
    quiz: [
      { q: "Nightly run shows 30 failures. First step?", options: ["Rerun until green", "Triage: product bug, test bug or environment", "Disable the tests", "Log 30 defects"], answer: 1, why: "Classify before acting." },
    ],
  },
  {
    slug: "estimating-testing-effort",
    title: "Estimating testing effort",
    minutes: 11,
    objectives: ["Use common estimation techniques", "Build a bottom-up estimate with buffers", "Communicate estimates with assumptions"],
    blocks: [
      { type: "table", head: ["Technique", "How it works", "Best for"], rows: [
        ["Work breakdown (bottom-up)", "Split into tasks, estimate each, add up", "Planned releases and projects"],
        ["Three-point (PERT)", "(Optimistic + 4×Most likely + Pessimistic) ÷ 6", "Uncertain tasks"],
        ["Story points / planning poker", "Relative size agreed by the team", "Agile sprints"],
        ["Ratio / historical", "Testing ≈ X% of dev effort from past data", "Early rough estimates"],
        ["Test-case-based", "Number of cases × average time", "Execution phases"],
      ] },
      { type: "h", text: "Three-point estimate" },
      { type: "code", lang: "python", code: py`tasks = {
    "Test design":          (8, 12, 20),
    "Automation (API)":     (16, 24, 40),
    "Automation (UI)":      (20, 30, 50),
    "Execution + retest":   (12, 16, 30),
}

total = 0
for task, (o, m, p) in tasks.items():
    estimate = (o + 4 * m + p) / 6
    total += estimate
    print(f"{task:<20} {estimate:5.1f} h")
print(f"{'Total':<20} {total:5.1f} h")
print(f"{'With 15% buffer':<20} {total * 1.15:5.1f} h")` },
      { type: "code", lang: "text", caption: "Output", code: "Test design           12.7 h\nAutomation (API)      25.3 h\nAutomation (UI)       31.7 h\nExecution + retest    17.7 h\nTotal                 87.3 h\nWith 15% buffer      100.4 h" },
      { type: "h", text: "Don't forget" },
      { type: "list", items: [
        "Environment set-up and test data preparation.",
        "Defect retesting and regression cycles (usually more than one).",
        "Reviews, meetings, reporting.",
        "Risk: new technology, unclear requirements, third-party dependencies.",
      ] },
      { type: "callout", tone: "tip", title: "State assumptions", text: "“100 hours, assuming the staging environment is available from day 3, requirements are frozen, and no more than two regression cycles.” If an assumption breaks, the estimate is reopened instead of you being “late”." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you estimate testing effort?” Name techniques (WBS, three-point, story points, historical ratio), show a quick calculation, add buffer for retesting and risks, and communicate assumptions." },
    ],
    keyPoints: ["Techniques: bottom-up WBS, three-point (PERT), story points, historical ratio.", "PERT = (O + 4M + P) / 6.", "Include environment, data, retesting and reviews; add a buffer.", "Always state assumptions."],
    quiz: [
      { q: "O = 2, M = 4, P = 12 days. PERT estimate?", options: ["4", "5", "6", "6.5"], answer: 1, why: "(2 + 16 + 12) / 6 = 5." },
    ],
  },
  {
    slug: "handling-deadlines-and-risk-based-testing",
    title: "Handling deadlines and risk-based testing",
    minutes: 12,
    objectives: ["Prioritise testing by risk when time is short", "Build a risk matrix", "Communicate residual risk to stakeholders"],
    blocks: [
      { type: "p", text: "There's never time to test everything. **Risk-based testing** spends the available time where failure would hurt most: risk = **likelihood** of failure × **impact** if it fails." },
      { type: "code", lang: "python", code: py`features = [
    ("Payment",          4, 5),   # (likelihood 1-5, impact 1-5)
    ("Login",            2, 5),
    ("Search filters",   4, 2),
    ("Profile avatar",   2, 1),
    ("Order history",    3, 3),
]

for name, likelihood, impact in sorted(features, key=lambda f: f[1] * f[2], reverse=True):
    risk = likelihood * impact
    level = "HIGH" if risk >= 15 else "MEDIUM" if risk >= 8 else "LOW"
    print(f"{name:<15} {risk:>2}  {level}")` },
      { type: "code", lang: "text", caption: "Output", code: "Payment         20  HIGH\nLogin           10  MEDIUM\nOrder history    9  MEDIUM\nSearch filters   8  MEDIUM\nProfile avatar   2  LOW" },
      { type: "list", items: [
        "**Likelihood** rises with: new or changed code, complex logic, a history of defects, new developers, many integrations.",
        "**Impact** rises with: money, legal/compliance, security, number of users affected, reputation.",
        "HIGH: deep testing (negative, boundaries, exploratory, full regression). MEDIUM: main paths + key negatives. LOW: smoke or accept the risk.",
      ] },
      { type: "h", text: "When the deadline doesn't move" },
      { type: "list", ordered: true, items: [
        "Re-plan by risk immediately; don't silently test less of everything.",
        "Ask for options: reduce scope (feature flag off), add people for exploratory sessions, extend for high-risk areas only.",
        "Run automated regression on every build to save manual time.",
        "**Report residual risk in writing**: what was tested, what wasn't, known open defects, and your recommendation.",
        "The release decision belongs to the product owner/stakeholders, made with your information.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“The release is tomorrow and you've tested only half. What do you do?” Prioritise by risk, communicate early and clearly, propose options, document residual risk, and let stakeholders make an informed go/no-go decision. Never just say “I'd work overnight”." },
    ],
    keyPoints: ["Risk = likelihood × impact.", "Spend effort on HIGH risks first; accept or smoke LOW risks.", "Under deadline pressure: re-plan, offer options, use automation.", "Report residual risk; stakeholders decide with that information."],
    quiz: [
      { q: "Which feature gets tested first?", options: ["Likelihood 2, impact 1", "Likelihood 4, impact 5", "Likelihood 3, impact 2", "Alphabetical order"], answer: 1, why: "Highest risk score (20)." },
    ],
  },
  {
    slug: "managerial-round-scenarios",
    title: "Managerial round scenarios",
    minutes: 15,
    objectives: ["Answer behavioural questions with the STAR method", "Handle conflict, pressure and ownership questions", "Show quality leadership, not just testing skill"],
    blocks: [
      { type: "p", text: "Managerial and HR rounds test **judgement, communication and ownership**. Structure answers with **STAR**: **S**ituation, **T**ask, **A**ction (what *you* did), **R**esult (ideally measurable), plus what you learned." },
      { type: "table", head: ["Scenario", "What a strong answer shows"], rows: [
        ["A developer says “it's not a bug, it's how it works”", "Calm, evidence-based: requirement/acceptance criteria, user impact, involve the product owner to decide; relationship preserved"],
        ["A critical bug is found in production", "No blame; reproduce, assess impact, help with the hotfix and verification, then a root-cause review: why did tests miss it, what will change"],
        ["You disagree with your manager about a release", "Present risks and data, recommend, accept the decision, document it"],
        ["Your automation suite is constantly red", "Triage, quarantine flaky tests, fix root causes, restore trust, metrics to show progress"],
        ["You must learn a new tool in two weeks", "A learning plan, a small proof of concept, asking experts, sharing knowledge back"],
        ["A teammate's tests are poor quality", "Private, specific feedback; pairing; team guidelines and code review checklist"],
        ["Too many priorities at once", "Clarify with the manager, prioritise by risk/business value, communicate what will slip"],
        ["Your biggest achievement", "A specific project with numbers: runtime, defect leakage, coverage, time saved"],
        ["A mistake you made", "Honest, owned, fixed, and what you changed afterwards"],
      ] },
      { type: "h", text: "A STAR example" },
      { type: "list", items: [
        "**Situation**: our 600-test regression took 3 hours and failed 15% of runs for no product reason.",
        "**Task**: I was asked to make it reliable enough to gate releases.",
        "**Action**: I tracked flakiness per test for two weeks, quarantined 40 tests, replaced sleeps with explicit waits, created test data via API, and ran tests in parallel on a Selenium Grid.",
        "**Result**: runtime fell to 35 minutes, false failures under 2%, and the suite became a required check on every PR.",
      ] },
      { type: "h", text: "Questions to ask them" },
      { type: "list", items: [
        "How is quality owned here: by QA alone, or by the whole team?",
        "What does the current automation look like, and what's its biggest pain point?",
        "How do testers take part in refinement and design?",
        "What would success look like for this role in six months?",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "Prepare 5–6 real STAR stories (conflict, failure, success, leadership, learning, pressure) and adapt them to each question. Speak about what **you** did, use numbers, and show you think about the team's quality, not just your test cases." },
    ],
    keyPoints: ["Use STAR: Situation, Task, Action, Result (+ learning).", "Show evidence-based, calm, collaborative handling of conflict.", "Own mistakes and describe what changed.", "Prepare real stories with numbers, and ask thoughtful questions back."],
    quiz: [
      { q: "In STAR, the part that should focus on YOUR contribution is…", options: ["Situation", "Task", "Action", "Result"], answer: 2, why: "Action = what you personally did." },
    ],
  },
];

import type { Lesson } from "../types";

export const manualFundamentals: Lesson[] = [
  {
    slug: "what-software-testing-is-and-why-it-matters",
    title: "What software testing is and why it matters",
    minutes: 8,
    objectives: [
      "Define software testing in one sentence an interviewer will accept",
      "Explain why testing is about information and risk, not just finding bugs",
      "Distinguish manual from automated testing",
    ],
    blocks: [
      { type: "p", text: "**Software testing** is the process of evaluating a product against its requirements and its users' expectations, so the team learns where it falls short **before** customers do." },
      { type: "p", text: "Most definitions you'll read stop at “finding bugs”. That's part of it, but a tester's real output is **information**: what works, what doesn't, how risky the release is, and what still hasn't been checked." },
      { type: "h", text: "Why organisations pay for testing" },
      { type: "list", items: [
        "**Cost of late defects.** A requirement mistake caught in review costs a conversation. The same mistake found in production costs a hotfix, support tickets and sometimes customer trust.",
        "**Business risk.** Software usually supports a business process: payments, bookings, medical records. A defect there is a business failure, not just a technical one.",
        "**Confidence to release.** Product owners decide whether to ship based on what testing tells them.",
        "**Compliance.** Banking, health and aviation software often must prove it was tested.",
      ] },
      { type: "callout", tone: "interview", title: "Interview answer", text: "“Testing is evaluating software against requirements and user expectations to find defects early and give the team the information it needs to decide whether the product is ready to release.”" },
      { type: "h", text: "Manual and automated testing" },
      { type: "table", head: ["", "Manual testing", "Automated testing"], rows: [
        ["Who executes", "A person follows steps and observes", "A script executes steps and checks results"],
        ["Best for", "Exploratory, usability, one-off and changing features", "Regression, repetitive, data-heavy and CI checks"],
        ["Strength", "Human judgement, notices the unexpected", "Fast, repeatable, runs unattended"],
        ["Weakness", "Slow and tiring to repeat", "Only checks what it was told to check; costs effort to maintain"],
      ] },
      { type: "p", text: "They are complementary. Automation doesn't replace a tester's thinking; it frees time for it. Every automation engineer still needs the manual-testing skills in this track: you can't automate a test you can't design." },
    ],
    keyPoints: [
      "Testing produces information about quality and risk, not only bug lists.",
      "The later a defect is found, the more it costs to fix.",
      "Manual and automated testing complement each other.",
    ],
    quiz: [
      { q: "What is the main output of testing?", options: ["A list of bugs", "Information about quality and release risk", "Automated scripts", "A test plan"], answer: 1, why: "Bugs are one kind of information. Testing exists to inform decisions about quality and release." },
      { q: "Which work suits automation best?", options: ["Exploring a brand-new feature", "Judging whether a screen is easy to use", "Re-running 300 regression checks every night", "A one-time data migration review"], answer: 2, why: "Repetitive, stable, frequently-run checks give automation the best return." },
    ],
  },
  {
    slug: "errors-defects-and-failures",
    title: "Errors, defects and failures",
    minutes: 6,
    objectives: ["Use error, defect, bug and failure precisely", "Trace a failure back to the human error behind it"],
    blocks: [
      { type: "p", text: "These words are used loosely in daily conversation, but interviewers like the precise chain:" },
      { type: "list", ordered: true, items: [
        "**Error (mistake):** a human action that produces a wrong result. A developer misreads a requirement, or an analyst writes an ambiguous one.",
        "**Defect (bug, fault):** the flaw that error leaves in a work product: code, a requirement or a design.",
        "**Failure:** what you observe when the defective code runs and behaves differently from what's expected.",
      ] },
      { type: "callout", tone: "tip", title: "Worked example", text: "The requirement says orders over ₹1,000 get free shipping. The developer writes `if (total > 1000)` instead of `>= 1000` (error). The code now contains a wrong comparison (defect). A customer with a ₹1,000 cart is charged shipping (failure)." },
      { type: "p", text: "Not every defect causes a failure. Code that never runs, or runs only with rare data, can hide a defect for years. That's why test design (later in this track) deliberately targets the inputs most likely to expose defects." },
      { type: "h", text: "Related terms" },
      { type: "table", head: ["Term", "Meaning"], rows: [
        ["Bug", "Informal word for a defect"],
        ["Incident", "Any unexpected event observed during testing or in production. It may or may not turn out to be a defect"],
        ["Root cause", "The underlying reason for the error, e.g. an unclear requirement or a missing code review"],
      ] },
    ],
    keyPoints: ["Error → defect → failure.", "Defects can stay hidden until specific inputs trigger them.", "An incident becomes a defect only once it's confirmed."],
    quiz: [
      { q: "A developer uses `>` instead of `>=`. What is the wrong operator in the code?", options: ["An error", "A defect", "A failure", "An incident"], answer: 1, why: "The flaw sitting in the code is the defect. The developer's slip was the error." },
      { q: "Can a defect exist without any failure being observed?", options: ["No, defects always fail", "Yes, if the defective code is never executed with triggering data"], answer: 1, why: "A failure needs the defect to be executed under the right conditions." },
    ],
  },
  {
    slug: "the-seven-testing-principles",
    title: "The seven testing principles",
    minutes: 9,
    objectives: ["List and explain the seven principles", "Apply each principle to a real project decision"],
    blocks: [
      { type: "p", text: "These seven principles are widely taught (they appear in the ISTQB Foundation syllabus) and come up in almost every fresher and mid-level interview. Learn them through what they make you **do**." },
      { type: "list", ordered: true, items: [
        "**Testing shows the presence of defects, not their absence.** Passing tests reduce risk; they never prove the software is bug-free. *So:* report what was tested and what wasn't.",
        "**Exhaustive testing is impossible.** A single 10-character text field has more input combinations than you could ever run. *So:* use risk and test design techniques to choose.",
        "**Early testing saves time and money.** Reviewing requirements and designs finds defects when they're cheapest to fix. *So:* get involved from the first story refinement.",
        "**Defects cluster together.** A small number of modules usually contain most defects. *So:* spend more effort where defects have been found before.",
        "**Beware the pesticide paradox.** Running the same tests repeatedly stops finding new defects. *So:* review and refresh regression suites, and add exploratory sessions.",
        "**Testing is context dependent.** A banking app and a mobile game need very different testing. *So:* tailor depth, techniques and documentation to the risk.",
        "**Absence-of-errors is a fallacy.** Bug-free software that doesn't meet users' needs is still a failure. *So:* validate against real user goals, not just the spec.",
      ] },
      { type: "callout", tone: "interview", title: "Common follow-up", text: "“Which principle do you apply most?” A strong answer picks one and gives an example, e.g. defect clustering: “Our payment module produced most bugs last release, so I weighted regression and exploratory time towards it.”" },
    ],
    keyPoints: ["Tests can't prove absence of bugs.", "You can't test everything, so prioritise by risk.", "Refresh tests regularly (pesticide paradox).", "Meeting the spec isn't enough if users' needs aren't met."],
    quiz: [
      { q: "Your regression suite has passed unchanged for six months but users keep reporting bugs. Which principle applies?", options: ["Defect clustering", "Pesticide paradox", "Early testing", "Context dependence"], answer: 1, why: "The same tests stop finding new defects. The suite needs to evolve." },
      { q: "A manager asks you to “test every possible input”. Which principle explains why you can't?", options: ["Exhaustive testing is impossible", "Absence-of-errors fallacy", "Testing shows presence of defects"], answer: 0, why: "Input combinations explode quickly, so you select tests using techniques and risk." },
    ],
  },
  {
    slug: "sdlc-and-stlc",
    title: "SDLC and STLC",
    minutes: 10,
    objectives: ["Describe the phases of the SDLC", "Walk through the STLC with entry and exit criteria", "Explain where testing happens in Waterfall, V-model and Agile"],
    blocks: [
      { type: "p", text: "The **Software Development Life Cycle (SDLC)** is the sequence a team follows to build software. The **Software Testing Life Cycle (STLC)** is the sequence testing follows inside it." },
      { type: "h", text: "SDLC phases" },
      { type: "list", ordered: true, items: ["Requirement gathering and analysis", "Design (architecture and detailed design)", "Development (coding)", "Testing", "Deployment", "Maintenance"] },
      { type: "h", text: "STLC phases" },
      { type: "table", head: ["Phase", "What QA does", "Typical output"], rows: [
        ["Requirement analysis", "Study requirements, ask questions, identify what is testable", "Questions log, testable requirements list"],
        ["Test planning", "Decide scope, approach, effort, tools, schedule and risks", "Test plan, estimates"],
        ["Test case design", "Write scenarios, cases and test data", "Test cases, RTM"],
        ["Environment setup", "Prepare the build, data and devices to test on", "Ready environment, smoke test result"],
        ["Test execution", "Run tests, log defects, retest fixes", "Execution results, defect reports"],
        ["Test closure", "Summarise results, lessons learned, archive", "Test summary report"],
      ] },
      { type: "p", text: "Each phase has **entry criteria** (what must be true before starting) and **exit criteria** (what must be true to finish). For example, execution might start only when the build passes a smoke test, and finish when all critical cases are run and no open blocker defects remain." },
      { type: "h", text: "Where testing sits in different models" },
      { type: "list", items: [
        "**Waterfall:** testing is a phase after development. Simple, but defects are found late.",
        "**V-model:** every development phase has a matching test level (requirements ↔ acceptance testing, design ↔ system and integration testing, code ↔ unit testing). Test planning starts early.",
        "**Agile:** the whole STLC happens in a compressed form inside every sprint. Testers work alongside developers continuously.",
      ] },
      { type: "callout", tone: "interview", title: "Interview tip", text: "When asked “what is STLC?”, name the phases **and** give one entry and one exit criterion. It shows you've actually worked with them." },
    ],
    keyPoints: ["STLC runs inside the SDLC.", "Six STLC phases, from requirement analysis to closure.", "Entry and exit criteria gate each phase.", "Agile repeats the cycle every sprint."],
    quiz: [
      { q: "In which STLC phase is the Requirement Traceability Matrix usually created?", options: ["Test planning", "Test case design", "Test execution", "Test closure"], answer: 1, why: "The RTM maps requirements to the test cases you design, so it's built during test case design." },
      { q: "Which model pairs each development phase with a test level?", options: ["Waterfall", "V-model", "Spiral", "Big bang"], answer: 1, why: "That pairing is the defining feature of the V-model." },
    ],
  },
  {
    slug: "verification-vs-validation",
    title: "Verification vs validation",
    minutes: 6,
    objectives: ["Distinguish verification from validation", "Give examples of static and dynamic testing"],
    blocks: [
      { type: "table", head: ["", "Verification", "Validation"], rows: [
        ["Question", "Are we building the product **right**?", "Are we building the **right** product?"],
        ["Checks against", "Specifications and standards", "User needs and real use"],
        ["How", "Reviews, walkthroughs, inspections (static testing)", "Executing the software (dynamic testing)"],
        ["When", "Throughout, often before code runs", "Once there is something to run"],
        ["Examples", "Reviewing a requirement doc, code review", "Functional testing, UAT"],
      ] },
      { type: "p", text: "**Static testing** examines work products without running them. **Dynamic testing** runs the software. Both find defects: a requirement review can catch a contradiction that would otherwise cost days of rework later." },
      { type: "callout", tone: "tip", title: "Memory hook", text: "Verification checks the document. Validation checks the user's need." },
    ],
    keyPoints: ["Verification = built right (against spec).", "Validation = right product (for the user).", "Static testing verifies; dynamic testing validates."],
    quiz: [
      { q: "A peer review of a test plan is an example of…", options: ["Validation", "Verification", "Acceptance testing"], answer: 1, why: "It's a static review against standards, so it's verification." },
      { q: "Users trying the app in UAT is mainly…", options: ["Verification", "Validation"], answer: 1, why: "UAT confirms the product meets real user needs." },
    ],
  },
];

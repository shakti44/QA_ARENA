import type { Lesson } from "../types";
import { applySplits } from "../split";
import { manualSplits } from "../splits/manual";

/** Quality and process: SDLC models, QA vs QC, requirement documents, static testing and risk. */
const manualQualityProcessRaw: Lesson[] = [
  {
    slug: "sdlc-models-compared-waterfall-v-model-iterative-spiral-agile",
    title: "SDLC models compared: Waterfall, V-model, iterative, spiral, Agile",
    minutes: 12,
    objectives: ["Describe five common SDLC models and how work flows in each", "Say when and how testing happens in each model", "Choose a sensible model for a given project and defend the choice"],
    blocks: [
      { type: "p", text: "An **SDLC model** is the order in which a team plans, builds, tests and releases. The phases are always similar (requirements, design, build, test, release, maintain); what changes is **how often** you go round them and **when testing starts**. Interviewers ask about models because the answer reveals whether you understand where a tester adds value." },
      { type: "h", text: "The five models in one table" },
      { type: "table", head: ["Model", "How work flows", "When testing happens", "Good fit", "Weak spot"], rows: [
        ["Waterfall", "One pass, phase after phase; each phase signs off before the next", "After development is finished", "Small, stable, well-understood requirements; regulated hand-offs", "Bugs and wrong requirements are found late, when they are expensive"],
        ["V-model", "Waterfall with a test level planned for every development phase", "Test **design** starts early; execution still comes after coding", "Safety-critical or contract work needing traceability", "Still rigid; changing requirements is costly"],
        ["Iterative / incremental", "Build a working slice, then grow it in repeated cycles", "Each increment is tested, plus regression of earlier ones", "Large products that can ship in parts", "Regression effort grows with every increment"],
        ["Spiral", "Repeated loops of plan → risk analysis → build → evaluate", "Every loop, focused on the riskiest parts", "Big, high-risk, expensive projects", "Heavy process; needs risk expertise"],
        ["Agile (Scrum, Kanban)", "Short iterations (sprints) delivering small, potentially shippable features", "Continuously, inside the sprint, alongside development", "Changing requirements, frequent releases", "Needs strong automation and close collaboration, or regression piles up"],
      ] },
      { type: "h", text: "The V-model pairs" },
      { type: "p", text: "The V-model's left side goes down through specification; the right side climbs back up through testing. Each level on the right checks the document on the left at the same height:" },
      { type: "table", head: ["Development side (left)", "Test level that checks it (right)"], rows: [
        ["Business requirements", "Acceptance testing"],
        ["System requirements / specification", "System testing"],
        ["High-level (architectural) design", "Integration testing"],
        ["Low-level (module) design", "Unit (component) testing"],
      ] },
      { type: "p", text: "The point of the V is that you **write the acceptance tests while the requirements are written**, not months later. That early review often finds ambiguous or untestable requirements before a line of code exists." },
      { type: "h", text: "Where the tester adds value in each" },
      { type: "list", items: [
        "**Waterfall:** review requirements hard at the start; build a traceability matrix so nothing is missed when testing finally begins.",
        "**V-model:** design tests in parallel with each specification; the test plans become part of the contract.",
        "**Iterative:** keep a growing regression suite and automate it, or each increment takes longer to test than to build.",
        "**Spiral:** help identify and test the riskiest assumptions first (prototypes, performance, integrations).",
        "**Agile:** join refinement, agree acceptance criteria up front, test stories during the sprint and automate regression.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Which model have you worked in?” Most testers today say Agile (Scrum). Explain your sprint routine: refinement, writing test cases from acceptance criteria, testing stories as they're finished, regression before release. Then show you know the trade-off: Agile needs automation to keep regression fast." },
      { type: "callout", tone: "tip", title: "Hybrid is normal", text: "Real companies mix models: Scrum sprints inside a yearly release plan, or a V-model style sign-off for a regulated module. Saying “we followed Scrum, but releases needed a formal UAT sign-off” sounds experienced, not confused." },
    ],
    keyPoints: [
      "All models share the same phases; they differ in how often they loop and when testing starts.",
      "Waterfall tests late; the V-model designs tests early and pairs each phase with a test level.",
      "Iterative and spiral models repeat cycles; spiral is driven by risk analysis.",
      "Agile tests continuously inside short sprints and depends on automation for regression.",
    ],
    quiz: [
      { q: "In the V-model, which test level checks the high-level (architectural) design?", options: ["Unit testing", "Integration testing", "System testing", "Acceptance testing"], answer: 1, why: "Architecture describes how components connect, so integration testing checks it." },
      { q: "Which model is driven by repeated risk analysis in every loop?", options: ["Waterfall", "V-model", "Spiral", "Kanban"], answer: 2, why: "Each spiral loop starts by identifying and reducing the biggest risks." },
      { q: "A product's requirements change every few weeks and it ships monthly. The best fit is usually…", options: ["Waterfall", "V-model", "Agile", "Big bang"], answer: 2, why: "Agile is built for changing requirements and frequent delivery." },
    ],
  },
  {
    slug: "qa-qc-and-testing-plus-the-requirement-documents-testers-read",
    title: "QA, QC and testing, plus the requirement documents testers read",
    minutes: 10,
    objectives: ["Tell quality assurance, quality control and testing apart", "Know what a BRD, SRS/FRS and user story each contain", "Review a requirement for testability"],
    blocks: [
      { type: "p", text: "People use “QA” as a job title, but in interviews the three terms mean different things:" },
      { type: "table", head: ["", "Quality assurance (QA)", "Quality control (QC)", "Testing"], rows: [
        ["Focus", "The **process** used to build the product", "The **product** that was built", "Running the product to find defects"],
        ["Goal", "Prevent defects", "Detect defects", "Find defects and give information about quality"],
        ["Examples", "Coding standards, review checklists, definition of done, training", "Inspections, test execution, release checks", "Executing test cases, exploratory sessions, automated suites"],
        ["Orientation", "Proactive", "Reactive", "Part of QC"],
      ] },
      { type: "p", text: "So testing is one activity inside quality control, and both sit under the wider umbrella of quality assurance. A tester who suggests adding a review checklist is doing QA work; a tester who executes test cases is doing QC work." },
      { type: "h", text: "The requirement documents you'll meet" },
      { type: "table", head: ["Document", "Written by", "Answers", "Example line"], rows: [
        ["BRD: Business Requirements Document", "Business analyst with stakeholders", "**Why** are we building this and what business need does it serve?", "“Reduce failed card payments by 20% this year.”"],
        ["SRS / FRS: Software (Functional) Requirements Specification", "Business analyst or system analyst", "**What** must the system do, in detail?", "“The system shall lock an account after 5 failed logins within 15 minutes.”"],
        ["User story with acceptance criteria", "Product owner, refined with the team", "**What** does this user need, and how do we know it's done?", "“As a shopper I want to save my card so checkout is faster.” Given/When/Then criteria follow."],
        ["Design documents and wireframes", "Architects and designers", "**How** will it look and be built?", "Screen mock-ups, API contracts, data models"],
      ] },
      { type: "h", text: "Reviewing a requirement for testability" },
      { type: "p", text: "Before writing a single test case, check each requirement against this list. Every “no” is a question for the business analyst, and asking it early is cheaper than finding the gap in testing." },
      { type: "list", items: [
        "**Clear:** could two people read it differently? “The page should load fast” is not clear; “the search results page loads in under 2 seconds for 95% of requests” is.",
        "**Complete:** are error cases, limits and roles covered? What happens on the 6th failed login?",
        "**Consistent:** does it contradict another requirement or the design?",
        "**Testable:** can you write a pass/fail check for it?",
        "**Traceable:** does it have an ID you can link test cases to in the traceability matrix?",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What do you do when requirements are unclear?” Don't guess. List the open questions, ask the BA or product owner (ideally in refinement or a three amigos session), record the answers in the story or SRS, then design tests. Mention that early questions are the cheapest bugs you'll ever find." },
    ],
    keyPoints: [
      "QA improves the process (prevention); QC checks the product (detection); testing is part of QC.",
      "BRD = why (business need); SRS/FRS = what the system must do; user stories carry acceptance criteria.",
      "Review every requirement for clarity, completeness, consistency, testability and traceability.",
    ],
    quiz: [
      { q: "Introducing a peer-review checklist for test cases is an example of…", options: ["Quality control", "Quality assurance", "Regression testing", "Acceptance testing"], answer: 1, why: "It improves the process to prevent defects, which is QA." },
      { q: "Which document describes in detail what the system shall do?", options: ["BRD", "SRS / FRS", "Test summary report", "Release notes"], answer: 1, why: "The SRS/FRS holds detailed functional requirements; the BRD holds the business need." },
      { q: "“The app should be user-friendly” fails which testability check first?", options: ["Traceable", "Clear and testable", "Consistent", "It is fine as written"], answer: 1, why: "There is no measurable pass/fail condition, so it isn't clear or testable." },
    ],
  },
  {
    slug: "static-testing-reviews-walkthroughs-and-inspections",
    title: "Static testing: reviews, walkthroughs and inspections",
    minutes: 11,
    objectives: ["Explain static vs dynamic testing", "Compare informal reviews, walkthroughs, technical reviews and inspections", "Name the roles and steps in a formal review"],
    blocks: [
      { type: "p", text: "**Dynamic testing** runs the software. **Static testing** examines work products **without running them**: requirements, designs, code, test cases, even user manuals. It finds defects that dynamic testing can't, such as an ambiguous requirement or dead code, and it finds them early, when they cost least to fix." },
      { type: "table", head: ["", "Static testing", "Dynamic testing"], rows: [
        ["Runs the code?", "No", "Yes"],
        ["Finds", "Defects in documents and code directly (ambiguities, missing cases, standards violations)", "Failures caused by defects"],
        ["When", "From the first requirement onward", "Once there is something to run"],
        ["Examples", "Reviews, static analysis (linters, SonarQube)", "Unit, integration, system, acceptance tests"],
      ] },
      { type: "h", text: "Four kinds of review, from light to formal" },
      { type: "table", head: ["Type", "Led by", "Formality", "Main purpose"], rows: [
        ["Informal review", "Anyone (pair, buddy check)", "No process, often no notes", "Quick, cheap feedback"],
        ["Walkthrough", "The **author**", "Low to medium", "Author explains the work; team learns and spots issues"],
        ["Technical review", "A trained moderator or technical lead", "Medium", "Peers reach agreement on technical approach and find defects"],
        ["Inspection", "A trained **moderator** (not the author)", "High: defined roles, entry/exit criteria, metrics", "Find as many defects as possible and improve the process"],
      ] },
      { type: "h", text: "Roles in a formal review" },
      { type: "list", items: [
        "**Author:** wrote the work product and fixes the defects found.",
        "**Moderator (facilitator):** plans and runs the meeting, keeps it on track. In an inspection this is never the author.",
        "**Reviewers:** examine the work product, each often from a different angle (tester, developer, user).",
        "**Scribe (recorder):** logs defects and decisions.",
        "**Manager:** decides that reviews happen and provides time, but usually doesn't attend the meeting.",
      ] },
      { type: "h", text: "Steps of a formal review" },
      { type: "list", ordered: true, items: [
        "**Planning:** define scope, pick reviewers, set entry and exit criteria.",
        "**Initiate (kick-off):** share the material and explain goals.",
        "**Individual review (preparation):** each reviewer studies the work and notes issues.",
        "**Issue communication and analysis:** the review meeting; issues are discussed and logged.",
        "**Fixing and reporting:** the author fixes defects; results and metrics are reported; exit criteria are checked.",
      ] },
      { type: "callout", tone: "tip", title: "Testers make great reviewers", text: "A tester reads a requirement asking “how would I test this?”. That question exposes missing error cases, undefined limits and contradictions quickly. Offer to review stories during refinement; it's static testing in an Agile team." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Who leads an inspection?” A trained moderator, not the author. “What's the difference between a walkthrough and an inspection?” A walkthrough is led by the author and is mainly for understanding; an inspection is formal, moderator-led, with roles, checklists and metrics." },
    ],
    keyPoints: [
      "Static testing examines work products without executing them and finds defects early.",
      "Reviews range from informal to walkthrough, technical review and inspection (most formal).",
      "Formal review roles: author, moderator, reviewers, scribe, manager.",
      "Formal review steps: planning, kick-off, individual review, issue discussion, fixing and reporting.",
    ],
    quiz: [
      { q: "Which review type is led by the author?", options: ["Inspection", "Walkthrough", "Technical review", "Audit"], answer: 1, why: "In a walkthrough the author guides the participants through the work." },
      { q: "A linter flags unused variables in test code. This is…", options: ["Dynamic testing", "Static testing (static analysis)", "Regression testing", "Acceptance testing"], answer: 1, why: "The code isn't executed, so it's static testing done by a tool." },
      { q: "In an inspection, who should NOT act as moderator?", options: ["A trained test lead", "The author of the work product", "A senior developer", "A QA manager"], answer: 1, why: "The moderator must be independent of the author." },
    ],
  },
  {
    slug: "product-risk-vs-project-risk",
    title: "Product risk vs project risk",
    minutes: 9,
    objectives: ["Tell product risks from project risks", "Score risks by likelihood and impact", "Use a risk score to decide test depth and order"],
    blocks: [
      { type: "p", text: "A **risk** is something that might happen and would hurt if it did. Testing is mostly a risk-reduction activity, so being able to talk about risk precisely is a sign of seniority." },
      { type: "table", head: ["", "Product (quality) risk", "Project risk"], rows: [
        ["Threatens", "The **software** and its users", "The **project**: schedule, budget, people"],
        ["Examples", "Wrong tax calculation; checkout fails on Safari; slow search under load; data leak through an API", "Test environment arrives late; key tester leaves; third-party API not ready; unrealistic deadline"],
        ["Handled by", "Testing: more depth and earlier tests where risk is high", "Project management: planning, contingency, escalation"],
      ] },
      { type: "h", text: "Scoring a risk" },
      { type: "p", text: "Rate **likelihood** (how likely is a failure here?) and **impact** (how bad if it happens?) from 1 to 3 or 1 to 5. Multiply them. The highest scores get tested first and deepest." },
      { type: "table", head: ["Feature", "Likelihood (1–5)", "Impact (1–5)", "Score", "Test approach"], rows: [
        ["Payment and refunds", "3 (new provider)", "5 (money)", "15", "Deep: all techniques, negative cases, automation, early"],
        ["Search filters", "4 (complex logic)", "3", "12", "Thorough functional + boundary tests"],
        ["Profile picture upload", "2", "2", "4", "Basic happy path and one negative case"],
        ["Footer links", "1", "1", "1", "Smoke check only"],
      ] },
      { type: "callout", tone: "tip", title: "Where likelihood comes from", text: "New or changed code, complex logic, new technology, a module with many past bugs (defect clustering), inexperienced team, many integrations. Impact comes from money, legal or safety consequences, number of users affected and reputation." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“You have two days but four days of testing. What do you do?” Risk-based testing: rank features by likelihood × impact, test the top ones deeply, do quick checks on the rest, and tell the stakeholders clearly what was not covered. That residual risk is their decision, not yours to hide." },
    ],
    keyPoints: [
      "Product risks threaten the software; project risks threaten schedule, budget or people.",
      "Risk score = likelihood × impact.",
      "High-risk areas are tested first and deepest; report residual risk honestly.",
    ],
    quiz: [
      { q: "“The test environment may not be ready until the last week” is…", options: ["A product risk", "A project risk", "A defect", "A failure"], answer: 1, why: "It threatens the schedule, not the software's behaviour." },
      { q: "Likelihood 4, impact 2 vs likelihood 2, impact 5. Which should be tested first?", options: ["The first (score 8)", "The second (score 10)", "Both are equal", "Neither: risk doesn't matter"], answer: 1, why: "2 × 5 = 10 beats 4 × 2 = 8." },
    ],
  },
];

/** Extra test design techniques: white-box coverage, use cases and pairwise. */
const manualTestDesignExtraRaw: Lesson[] = [
  {
    slug: "white-box-techniques-statement-and-branch-coverage",
    title: "White-box techniques: statement and branch coverage",
    minutes: 12,
    objectives: ["Measure statement and branch (decision) coverage", "Work out the minimum tests for 100% of each", "Explain why 100% coverage still doesn't mean bug-free"],
    blocks: [
      { type: "p", text: "Black-box techniques design tests from requirements. **White-box** techniques design tests from the **code's structure**, and coverage measures how much of that structure the tests exercised. Developers use them most in unit tests, but SDETs are expected to read coverage reports and reason about them." },
      { type: "h", text: "The example" },
      { type: "code", lang: "java", code: "public class Shipping {\n    // Orders of 500 or more ship free; members get a further 10 off.\n    static int fee(int total, boolean member) {\n        int fee = 50;                 // S1\n        if (total >= 500) {           // D1\n            fee = 0;                  // S2\n        }\n        if (member && fee > 0) {      // D2\n            fee = fee - 10;           // S3\n        }\n        return fee;                   // S4\n    }\n\n    public static void main(String[] args) {\n        System.out.println(fee(600, false));\n        System.out.println(fee(100, true));\n        System.out.println(fee(100, false));\n    }\n}" },
      { type: "code", lang: "text", caption: "Output", code: "0\n40\n50" },
      { type: "h", text: "Statement coverage" },
      { type: "p", text: "**Statement coverage** = statements executed ÷ total statements. To execute S2 you need `total >= 500`; to execute S3 you need a member with a fee above 0, which means `total < 500`. One test can't do both, so the minimum is **two tests**, for example `fee(600, false)` (S1, S2, S4) and `fee(100, true)` (S1, S3, S4)." },
      { type: "h", text: "Branch (decision) coverage" },
      { type: "p", text: "**Branch coverage** = decision outcomes exercised ÷ total outcomes. Each `if` has a true and a false outcome, so there are 4 here. Test 1 (`600, false`) gives D1 true, D2 false. Test 2 (`100, true`) gives D1 false, D2 true. Those two tests already reach **100% branch coverage**." },
      { type: "table", head: ["Test", "D1 (total ≥ 500)", "D2 (member && fee > 0)", "Statements run"], rows: [
        ["fee(600, false)", "true", "false", "S1, S2, S4"],
        ["fee(100, true)", "false", "true", "S1, S3, S4"],
        ["Coverage", "both outcomes ✔", "both outcomes ✔", "all 4 ✔"],
      ] },
      { type: "callout", tone: "tip", title: "The rule interviewers want", text: "100% branch coverage **guarantees** 100% statement coverage, but not the other way round. An `if` with no `else` can have every statement run while its false branch is never taken." },
      { type: "h", text: "Why 100% isn't the finish line" },
      { type: "list", items: [
        "Coverage shows what code **ran**, not whether the assertions were right. A test with no assertion still counts.",
        "It can't find **missing** code: if the requirement says gold members also pay nothing and nobody coded it, coverage stays 100%.",
        "Condition combinations: `member && fee > 0` has more combinations than its two branch outcomes. Condition and MC/DC coverage go further, mainly in safety-critical software.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Is 100% code coverage a good target?” Aim for high coverage on risky logic, use the report to find untested branches, but don't treat the number as quality. Mutation testing (tools like PIT for Java or mutmut for Python) checks whether tests actually catch changes in the code." },
    ],
    keyPoints: [
      "Statement coverage counts executed statements; branch coverage counts decision outcomes taken.",
      "100% branch coverage implies 100% statement coverage, not vice versa.",
      "Coverage measures execution, not correctness, and can't reveal missing requirements.",
    ],
    practice: [
      {
        task: "Add a third `if` to `fee`: if `total` is below 0, return -1 straight away. How many tests do you now need for 100% branch coverage? Write them in `main` and print the results.",
        lang: "java",
        hint: "The new decision needs a true and a false outcome. The false outcome can share a test with the existing ones.",
        solution: "public class Shipping {\n    static int fee(int total, boolean member) {\n        if (total < 0) {\n            return -1;\n        }\n        int fee = 50;\n        if (total >= 500) {\n            fee = 0;\n        }\n        if (member && fee > 0) {\n            fee = fee - 10;\n        }\n        return fee;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(fee(-5, false));  // new decision true\n        System.out.println(fee(600, false)); // D1 true, D2 false\n        System.out.println(fee(100, true));  // D1 false, D2 true\n    }\n}",
        output: "-1\n0\n40",
      },
    ],
    quiz: [
      { q: "100% branch coverage implies…", options: ["100% statement coverage", "No defects remain", "100% path coverage", "Nothing about statements"], answer: 0, why: "Taking every branch outcome executes every statement on those branches." },
      { q: "A function has two independent `if` statements without `else`. Minimum tests for 100% branch coverage?", options: ["1", "2", "4", "8"], answer: 1, why: "One test takes both true outcomes, another both false outcomes (when the conditions allow it)." },
      { q: "Which problem can coverage NOT reveal?", options: ["An untested else branch", "A requirement that was never implemented", "A function no test calls", "A loop that never runs"], answer: 1, why: "You can't cover code that doesn't exist." },
    ],
  },
  {
    slug: "use-case-and-pairwise-testing",
    title: "Use case and pairwise testing",
    minutes: 11,
    objectives: ["Derive tests from a use case's main and alternate flows", "Explain pairwise (all-pairs) testing and why it works", "Cut a large combination matrix down to a practical set"],
    blocks: [
      { type: "h", text: "Use case testing" },
      { type: "p", text: "A **use case** describes how an actor (a user or another system) achieves a goal: a **main success scenario** plus **alternate** and **exception** flows. Each flow becomes at least one test, which naturally gives end-to-end, business-focused tests for system and acceptance testing." },
      { type: "table", head: ["Use case: withdraw cash at an ATM", "Steps"], rows: [
        ["Actor", "Bank customer"],
        ["Main flow", "Insert card → enter correct PIN → choose amount → cash and receipt dispensed → card returned"],
        ["Alternate A1", "Customer chooses a different account (savings instead of current)"],
        ["Exception E1", "Wrong PIN once: message, try again"],
        ["Exception E2", "Wrong PIN three times: card retained"],
        ["Exception E3", "Amount above balance or daily limit: refused, nothing dispensed"],
        ["Exception E4", "ATM has too little cash: refused, alternative amounts offered"],
      ] },
      { type: "p", text: "That gives six tests straight away: one for the main flow and one per alternate or exception flow. Boundary values then sharpen E3 (exactly the balance, one more than the balance)." },
      { type: "h", text: "Pairwise (all-pairs) testing" },
      { type: "p", text: "Suppose a checkout must work across 3 browsers, 3 payment methods, 2 user types and 2 delivery options. Testing every combination needs 3 × 3 × 2 × 2 = **36** runs. Studies of real failures show most configuration bugs are triggered by a single setting or by the **interaction of two** settings, and few need three or more. **Pairwise testing** picks a small set of runs in which **every pair of values appears together at least once**." },
      { type: "table", head: ["#", "Browser", "Payment", "User", "Delivery"], rows: [
        ["1", "Chrome", "Card", "Guest", "Standard"],
        ["2", "Chrome", "UPI", "Member", "Express"],
        ["3", "Chrome", "Wallet", "Guest", "Express"],
        ["4", "Firefox", "Card", "Member", "Express"],
        ["5", "Firefox", "UPI", "Guest", "Standard"],
        ["6", "Firefox", "Wallet", "Member", "Standard"],
        ["7", "Safari", "Card", "Guest", "Express"],
        ["8", "Safari", "UPI", "Member", "Standard"],
        ["9", "Safari", "Wallet", "Guest", "Standard"],
      ] },
      { type: "p", text: "Nine runs instead of 36, and every browser-payment, browser-user, payment-delivery (and so on) pair is present. Tools generate these sets for you: PICT (Microsoft, free), AllPairs, or the `allpairspy` Python package." },
      { type: "callout", tone: "warn", title: "Know the limit", text: "Pairwise covers pairs, not triples. If a known high-risk combination exists (for example Safari + wallet + guest), add it explicitly. Pairwise reduces configuration tests; it doesn't replace thinking about risk." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How would you test 5 browsers × 4 OS versions × 3 languages?” Don't say “all 60”. Say: pairwise to get every pair covered in roughly 20 runs, plus explicit runs for the highest-traffic and highest-risk combinations from analytics, executed in parallel on a cloud grid." },
    ],
    keyPoints: [
      "Use case testing: one test per main, alternate and exception flow, then sharpen with boundaries.",
      "Pairwise testing covers every pair of parameter values with far fewer runs than all combinations.",
      "Generate pairwise sets with a tool and add known risky combinations by hand.",
    ],
    quiz: [
      { q: "A use case has 1 main flow, 2 alternate flows and 3 exception flows. Minimum use-case tests?", options: ["1", "3", "6", "36"], answer: 2, why: "At least one test per flow: 1 + 2 + 3." },
      { q: "Pairwise testing guarantees that…", options: ["Every combination of all parameters is tested", "Every pair of parameter values appears together in at least one test", "Only the most common configuration is tested", "No defects remain"], answer: 1, why: "That's the definition of all-pairs coverage." },
      { q: "4 parameters with 3 values each: all combinations need…", options: ["12 runs", "27 runs", "81 runs", "9 runs"], answer: 2, why: "3 × 3 × 3 × 3 = 81; a pairwise set needs only about 9." },
    ],
  },
];

export const manualQualityProcess: Lesson[] = applySplits(manualQualityProcessRaw, manualSplits);

export const manualTestDesignExtra: Lesson[] = applySplits(manualTestDesignExtraRaw, manualSplits);

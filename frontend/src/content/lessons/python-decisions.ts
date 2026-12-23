import type { Lesson } from "../types";

const py = String.raw;

export const pythonDecisions: Lesson[] = [
  /* ───────────── if / elif / else ───────────── */
  {
    slug: "if-elif-and-else",
    title: "if, elif and else",
    minutes: 13,
    objectives: [
      "Branch with if, if-else and if-elif-else",
      "Use indentation correctly to define blocks",
      "Write nested conditions and one-line conditional expressions",
    ],
    blocks: [
      { type: "p", text: "So far every line has run, top to bottom. Real programs, and real tests, need to **decide**: if the status is 200, check the body; otherwise, report a failure. That's what `if` does." },
      { type: "code", lang: "python", code: py`status_code = 200

if status_code == 200:
    print("Request succeeded")
    print("Now validating the response body...")
print("This line always runs")` },
      { type: "h", text: "Indentation is the syntax" },
      { type: "list", items: [
        "The `if` line ends with a colon `:`.",
        "Every line that belongs to the `if` is **indented by 4 spaces**. That indented group is called a **block**.",
        "The block ends where the indentation goes back. There are no curly braces like in Java.",
        "Mixing tabs and spaces, or indenting inconsistently, gives an `IndentationError`.",
      ] },
      { type: "h", text: "if / else: two paths" },
      { type: "code", lang: "python", code: py`actual_title = "Dashboard - QA Arena"
expected = "Dashboard"

if expected in actual_title:
    print("PASS: title contains", expected)
else:
    print("FAIL: unexpected title", actual_title)` },
      { type: "h", text: "if / elif / else: many paths" },
      { type: "p", text: "`elif` (“else if”) adds more conditions. Python checks them **top to bottom and runs only the first one that's true**. `else` catches everything left over." },
      { type: "code", lang: "python", code: py`response_ms = 1850

if response_ms <= 500:
    rating = "Fast"
elif response_ms <= 1000:
    rating = "Acceptable"
elif response_ms <= 2000:
    rating = "Slow"
else:
    rating = "Unacceptable"

print(f"{response_ms} ms → {rating}")` },
      { type: "callout", tone: "warn", title: "Order matters", text: "If you wrote `elif response_ms <= 2000` **before** `<= 1000`, a 700 ms response would be labelled “Slow”, because only the first true branch runs. Order range checks from narrowest to widest, exactly like boundaries in BVA." },
      { type: "h", text: "Nested conditions" },
      { type: "code", lang: "python", code: py`is_logged_in = True
role = "viewer"

if is_logged_in:
    if role == "admin":
        print("Show admin panel")
    else:
        print("Show standard dashboard")
else:
    print("Redirect to login")` },
      { type: "p", text: "Nesting more than two levels deep gets hard to read. Often you can flatten it with `and`: `if is_logged_in and role == \"admin\":`." },
      { type: "h", text: "Conditional expression (one-line if)" },
      { type: "code", lang: "python", code: py`failed = 0
result = "PASSED" if failed == 0 else "FAILED"
print(result)` },
      { type: "h", text: "Truthiness in conditions" },
      { type: "code", lang: "python", code: py`error_message = ""
if error_message:            # empty string is falsy
    print("Error shown:", error_message)
else:
    print("No error displayed")` },
      { type: "callout", tone: "interview", title: "Testing mindset", text: "Every `if` creates paths. A function with one if/else needs at least two tests to cover both branches. That's **branch coverage**, and interviewers like candidates who connect code structure to test design." },
    ],
    keyPoints: [
      "if / elif / else; only the first true branch runs.",
      "A colon starts a block; 4-space indentation defines it.",
      "Order range checks carefully, narrowest first.",
      "value_if_true if condition else value_if_false for one-liners.",
    ],
    practice: [
      { task: "Classify an HTTP status code into `Success` (200–299), `Redirect` (300–399), `Client error` (400–499), `Server error` (500–599) or `Unknown`. Test with `code = 302`.", lang: "python",
        starter: py`code = 302
`,
        solution: py`code = 302
if 200 <= code < 300:
    print("Success")
elif 300 <= code < 400:
    print("Redirect")
elif 400 <= code < 500:
    print("Client error")
elif 500 <= code < 600:
    print("Server error")
else:
    print("Unknown")`,
        output: "Redirect" },
      { task: "Assign a severity label from a number of affected users: 0 → `None`, 1–9 → `Low`, 10–99 → `Medium`, 100 or more → `High`. Read the number with input() (the Input box holds `150`) and print `Severity: High`.", lang: "python", stdin: "150",
        solution: py`users = int(input("Affected users: "))
if users == 0:
    severity = "None"
elif users < 10:
    severity = "Low"
elif users < 100:
    severity = "Medium"
else:
    severity = "High"
print(f"Severity: {severity}")`,
        output: py`Affected users: 150
Severity: High` },
      { task: "Using a one-line conditional expression, set `badge` to `\"green\"` when `coverage >= 80`, otherwise `\"red\"`. Print it for `coverage = 76.5`.", lang: "python",
        solution: py`coverage = 76.5
badge = "green" if coverage >= 80 else "red"
print(badge)`,
        output: "red" },
    ],
    quiz: [
      { q: "With `x = 15`, which branch runs?\n`if x > 10: A` / `elif x > 5: B` / `else: C`", options: ["A", "B", "A and B", "C"], answer: 0, why: "Only the first true branch runs. x > 10 is true, so B is never checked." },
      { q: "What defines which lines belong to an if block in Python?", options: ["Curly braces", "Indentation", "The end keyword", "Semicolons"], answer: 1, why: "Python uses indentation, conventionally 4 spaces." },
      { q: "What does `\"pass\" if 0 else \"fail\"` evaluate to?", options: ["pass", "fail", "0", "An error"], answer: 1, why: "0 is falsy, so the else value is used." },
    ],
  },

  /* ───────────── Practice: decision problems ───────────── */
  {
    slug: "practice-decision-problems",
    title: "Practice: decision problems",
    minutes: 20,
    objectives: [
      "Combine operators and if/elif/else to solve realistic problems",
      "Think through edge cases before writing code",
    ],
    blocks: [
      { type: "p", text: "Time to put the module together. Each problem below is the kind of logic testers validate every day. Before you code, **list the test inputs you'd use**: typical values, boundaries and invalid values. Then write the solution and run it with those inputs." },
      { type: "callout", tone: "tip", title: "How to practise", text: "Change the variables at the top of your solution and run again for each test input you listed. If one gives the wrong answer, you've just done what a tester does: found a bug." },
    ],
    keyPoints: [
      "Write down test inputs, including boundaries, before coding.",
      "Check edge cases: zero, negative numbers, exact boundaries.",
      "Prefer clear if/elif chains over deep nesting.",
    ],
    practice: [
      { task: "**Leap year.** A year is a leap year if it is divisible by 4, except years divisible by 100, unless they're also divisible by 400. Print `True`/`False` for 2024, 1900 and 2000, one per line.", lang: "python",
        hint: "(year % 4 == 0 and year % 100 != 0) or year % 400 == 0",
        solution: py`for year in [2024, 1900, 2000]:
    print(year % 4 == 0 and year % 100 != 0 or year % 400 == 0)`,
        output: py`True
False
True` },
      { task: "**Triangle validator.** Sides `a=3, b=4, c=5` form a triangle if each side is less than the sum of the other two. Print `Valid` or `Invalid`. Then also print the type: `Equilateral` (all equal), `Isosceles` (two equal) or `Scalene`.", lang: "python",
        solution: py`a, b, c = 3, 4, 5
if a + b > c and a + c > b and b + c > a:
    print("Valid")
    if a == b == c:
        print("Equilateral")
    elif a == b or b == c or a == c:
        print("Isosceles")
    else:
        print("Scalene")
else:
    print("Invalid")`,
        output: py`Valid
Scalene` },
      { task: "**Shipping rule.** Orders of ₹1000 or more ship free; otherwise shipping is ₹50. Members always ship free. Print the shipping charge for `total = 999.99, is_member = False`.", lang: "python",
        hint: "Free when is_member or total >= 1000.",
        solution: py`total = 999.99
is_member = False
shipping = 0 if is_member or total >= 1000 else 50
print(f"Shipping: ₹{shipping}")`,
        output: "Shipping: ₹50" },
      { task: "**Login lockout.** Given `attempts = 5` and `minutes_since_last = 12`: if attempts ≥ 5 and fewer than 15 minutes have passed, print `Locked: try again in 3 min`, with the minutes left calculated. If attempts ≥ 5 but 15+ minutes passed, print `Unlocked`. Otherwise print `Attempts left: N` (5 allowed).", lang: "python",
        solution: py`attempts = 5
minutes_since_last = 12
if attempts >= 5 and minutes_since_last < 15:
    print(f"Locked: try again in {15 - minutes_since_last} min")
elif attempts >= 5:
    print("Unlocked")
else:
    print(f"Attempts left: {5 - attempts}")`,
        output: "Locked: try again in 3 min" },
      { task: "**Grade from score.** Read a score with input() (Input box: `89.5`). 90+ → `A`, 75–89.99 → `B`, 60–74.99 → `C`, below 60 → `Fail`. Anything outside 0–100 → `Invalid score`.", lang: "python", stdin: "89.5",
        solution: py`score = float(input("Score: "))
if score < 0 or score > 100:
    print("Invalid score")
elif score >= 90:
    print("A")
elif score >= 75:
    print("B")
elif score >= 60:
    print("C")
else:
    print("Fail")`,
        output: py`Score: 89.5
B` },
    ],
    quiz: [
      { q: "For the grade problem, which set of inputs best tests the boundaries?", options: ["50, 70, 95", "59.99, 60, 74.99, 75, 89.99, 90", "0, 100", "1, 2, 3"], answer: 1, why: "Testing each side of every boundary is how you catch > vs >= mistakes." },
    ],
  },
];

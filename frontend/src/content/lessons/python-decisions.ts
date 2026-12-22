import type { Lesson } from "../types";

const py = String.raw;

export const pythonDecisions: Lesson[] = [
  /* ───────────── Operators ───────────── */
  {
    slug: "arithmetic-comparison-and-logical-operators",
    title: "Arithmetic, comparison and logical operators",
    minutes: 14,
    objectives: [
      "Use all seven arithmetic operators, including //, % and **",
      "Write comparisons and combine them with and, or, not",
      "Predict results using operator precedence and short-circuiting",
    ],
    blocks: [
      { type: "p", text: "Operators are the symbols that do work on values. You'll use three families constantly: **arithmetic** (calculate), **comparison** (ask a question) and **logical** (combine questions)." },
      { type: "h", text: "Arithmetic operators" },
      { type: "table", head: ["Operator", "Meaning", "Example", "Result"], rows: [
        ["`+`", "Add", "`7 + 3`", "10"],
        ["`-`", "Subtract", "`7 - 3`", "4"],
        ["`*`", "Multiply", "`7 * 3`", "21"],
        ["`/`", "Divide (always float)", "`7 / 2`", "3.5"],
        ["`//`", "Floor division (round down)", "`7 // 2`", "3"],
        ["`%`", "Remainder (modulo)", "`7 % 2`", "1"],
        ["`**`", "Power", "`2 ** 3`", "8"],
      ] },
      { type: "p", text: "`//` and `%` are more useful than they look. They answer “how many full groups?” and “what's left over?”, for example when paginating test results or converting a duration:" },
      { type: "code", lang: "python", code: py`results = 47
page_size = 10
print("Full pages:", results // page_size)      # 4
print("On last page:", results % page_size)     # 7

duration = 754                                  # seconds
print(f"{duration // 60} min {duration % 60} s") # 12 min 34 s

print("Even?", 18 % 2 == 0)                     # a number is even if remainder is 0` },
      { type: "h", text: "Assignment shortcuts" },
      { type: "code", lang: "python", code: py`failures = 0
failures += 1        # same as failures = failures + 1
failures += 1
timeout = 30
timeout *= 2         # 60
print(failures, timeout)` },
      { type: "h", text: "Comparison operators" },
      { type: "p", text: "Each comparison returns `True` or `False`: the raw material of every assertion you'll write." },
      { type: "table", head: ["Operator", "Question it asks"], rows: [
        ["`==` / `!=`", "Equal? / Not equal?"],
        ["`>` / `<`", "Greater? / Less?"],
        ["`>=` / `<=`", "Greater or equal? / Less or equal?"],
        ["`in` / `not in`", "Contained in? (text, lists…)"],
        ["`is` / `is not`", "The very same object? Use it for `None`"],
      ] },
      { type: "code", lang: "python", code: py`status_code = 201
print(status_code == 200)              # False
print(200 <= status_code < 300)        # True: chained comparison, "is it a 2xx?"
print("Error" in "500 Internal Error") # True
print("admin" not in ["qa", "dev"])    # True` },
      { type: "callout", tone: "warn", title: "= is not ==", text: "`=` **stores** a value; `==` **compares** two values. Writing `if status = 200:` is a SyntaxError in Python, a helpful safety net that some languages don't have." },
      { type: "h", text: "Logical operators" },
      { type: "table", head: ["Operator", "True when…"], rows: [
        ["`and`", "both sides are true"],
        ["`or`", "at least one side is true"],
        ["`not`", "flips True ↔ False"],
      ] },
      { type: "code", lang: "python", code: py`is_logged_in = True
has_items = False
is_guest_checkout_enabled = True

can_checkout = (is_logged_in or is_guest_checkout_enabled) and has_items
print(can_checkout)             # False: the cart is empty
print(not has_items)            # True` },
      { type: "p", text: "**Short-circuiting:** Python stops evaluating as soon as the answer is known. In `a and b`, if `a` is false, `b` is never checked. That lets you guard against errors:" },
      { type: "code", lang: "python", code: py`items = []
# Without the first check, items[0] would crash with IndexError on an empty list.
if len(items) > 0 and items[0] == "laptop":
    print("First item is a laptop")
else:
    print("Cart empty or first item differs")` },
      { type: "h", text: "Precedence: who goes first" },
      { type: "p", text: "From highest to lowest: `**` → `*` `/` `//` `%` → `+` `-` → comparisons → `not` → `and` → `or`. When in doubt, add brackets. They cost nothing and make intent obvious to reviewers." },
      { type: "code", lang: "python", code: py`print(2 + 3 * 4)        # 14, not 20
print((2 + 3) * 4)      # 20
print(-2 ** 2)          # -4: ** binds tighter than the minus sign
print(True or False and False)   # True: "and" runs before "or"` },
    ],
    keyPoints: [
      "// is floor division and % is the remainder; together they split totals into groups.",
      "Comparisons return booleans; chain them like 200 <= code < 300.",
      "and / or short-circuit, which is useful for guarding risky checks.",
      "Use brackets whenever precedence isn't obvious.",
    ],
    practice: [
      { task: "A test suite took `3725` seconds. Print it as `1h 2m 5s`.", lang: "python",
        starter: py`total = 3725
`,
        hint: "Hours = total // 3600. The remaining seconds = total % 3600; then split those into minutes and seconds the same way.",
        solution: py`total = 3725
hours = total // 3600
minutes = total % 3600 // 60
seconds = total % 60
print(f"{hours}h {minutes}m {seconds}s")`,
        output: "1h 2m 5s" },
      { task: "Given `status = 404`, print three lines: is it a success (2xx)? a client error (4xx)? a server error (5xx)? Use chained comparisons.", lang: "python",
        starter: py`status = 404
`,
        solution: py`status = 404
print(200 <= status < 300)
print(400 <= status < 500)
print(500 <= status < 600)`,
        output: py`False
True
False` },
      { task: "A password is valid when it has at least 8 characters **and** contains `@` or `#`. Check `pwd = \"tester#2026\"` and print True or False.", lang: "python",
        solution: py`pwd = "tester#2026"
print(len(pwd) >= 8 and ("@" in pwd or "#" in pwd))`,
        output: "True" },
    ],
    quiz: [
      { q: "What is `17 % 5`?", options: ["3.4", "3", "2", "5"], answer: 2, why: "17 = 3 × 5 + 2, so the remainder is 2." },
      { q: "What is `-7 // 2`?", options: ["-3", "-4", "-3.5", "3"], answer: 1, why: "// rounds down (towards negative infinity), so -3.5 becomes -4." },
      { q: "What does `False and print(\"hi\")` print?", options: ["hi", "Nothing: the right side never runs", "False hi", "An error"], answer: 1, why: "`and` short-circuits: once the left side is False, the right side isn't evaluated." },
      { q: "What is `2 + 3 * 2 ** 2`?", options: ["14", "20", "100", "40"], answer: 0, why: "** first (4), then * (12), then + (14)." },
    ],
  },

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

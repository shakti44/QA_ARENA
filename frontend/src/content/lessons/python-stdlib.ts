import type { Lesson } from "../types";

const py = String.raw;

/** Built-in functions and recursion (Functions module). */
export const pythonFunctionsMore: Lesson[] = [
  {
    slug: "built-in-functions-you-ll-use-every-day",
    title: "Built-in functions you'll use every day",
    minutes: 11,
    objectives: [
      "Use len, sum, min, max, sorted, any and all on collections",
      "Pair data with zip and enumerate",
      "Know which built-ins replace a hand-written loop",
    ],
    blocks: [
      { type: "p", text: "Python ships with about 70 **built-in functions** you can call without importing anything. You already know `print`, `input`, `type`, `int`, `str` and `len`. These are the others that keep test code short." },
      { type: "table", head: ["Function", "Returns", "Example → result"], rows: [
        ["`len(x)`", "Number of items", "`len([3, 1, 2])` → 3"],
        ["`sum(x)`", "Total of numbers", "`sum([3, 1, 2])` → 6"],
        ["`min(x)` / `max(x)`", "Smallest / largest", "`max([3, 1, 2])` → 3"],
        ["`sorted(x)`", "A new sorted list", "`sorted([3, 1, 2])` → [1, 2, 3]"],
        ["`reversed(x)`", "Items in reverse order", "`list(reversed([1, 2]))` → [2, 1]"],
        ["`abs(x)`", "Distance from zero", "`abs(-4)` → 4"],
        ["`round(x, n)`", "Rounded number", "`round(2.567, 2)` → 2.57"],
        ["`any(x)` / `all(x)`", "Is any / every item true?", "`all([True, False])` → False"],
        ["`range(a, b)`", "Numbers a to b-1", "`list(range(1, 4))` → [1, 2, 3]"],
        ["`isinstance(v, T)`", "Is v of type T?", "`isinstance(3, int)` → True"],
      ] },
      { type: "code", lang: "python", code: py`times = [820, 1530, 610, 2400]
print("Slowest:", max(times))
print("Average:", sum(times) / len(times))
print("Sorted:", sorted(times, reverse=True))
print("All under 3s?", all(t < 3000 for t in times))
print("Any over 2s?", any(t > 2000 for t in times))` },
      { type: "code", lang: "text", caption: "Output", code: py`Slowest: 2400
Average: 1340.0
Sorted: [2400, 1530, 820, 610]
All under 3s? True
Any over 2s? True` },
      { type: "h", text: "zip and enumerate" },
      { type: "p", text: "`zip` walks two (or more) lists side by side; `enumerate` gives a counter with each item. Together they turn “compare expected with actual” into a few lines:" },
      { type: "code", lang: "python", code: py`expected = ["Home", "Shop", "Cart"]
actual = ["Home", "Store", "Cart"]
for i, (exp, act) in enumerate(zip(expected, actual), start=1):
    mark = "ok" if exp == act else "MISMATCH"
    print(i, exp, act, mark)` },
      { type: "code", lang: "text", caption: "Output", code: py`1 Home Home ok
2 Shop Store MISMATCH
3 Cart Cart ok` },
      { type: "callout", tone: "warn", title: "zip stops at the shortest list", text: "If `actual` has fewer items than `expected`, the extra expected items are silently skipped. Assert `len(actual) == len(expected)` first, or use `zip(..., strict=True)` (Python 3.10+) to get an error instead." },
      { type: "callout", tone: "tip", title: "sorted vs .sort()", text: "`sorted(x)` returns a new list and works on any collection; `x.sort()` sorts a list in place and returns `None`. Writing `x = x.sort()` is a classic bug that leaves you with `None`." },
    ],
    keyPoints: [
      "len, sum, min, max and sorted replace most hand-written loops over numbers.",
      "any and all answer “does any / does every item pass?”.",
      "zip pairs lists; enumerate adds a counter; check lengths before zipping.",
      "sorted() returns a new list; list.sort() returns None.",
    ],
    practice: [
      { task: "Given `scores = [72, 95, 88, 61]`, print the highest score, the lowest score, and whether every score is at least 60, one per line.", lang: "python",
        solution: py`scores = [72, 95, 88, 61]
print(max(scores))
print(min(scores))
print(all(s >= 60 for s in scores))`,
        output: py`95
61
True` },
    ],
    quiz: [
      { q: "`x = [3, 1]; y = x.sort(); print(y)` prints…", options: ["[1, 3]", "None", "[3, 1]", "An error"], answer: 1, why: "list.sort() sorts in place and returns None." },
      { q: "`list(zip([1, 2, 3], [\"a\", \"b\"]))` is…", options: ["[(1, 'a'), (2, 'b'), (3, None)]", "[(1, 'a'), (2, 'b')]", "An error", "[1, 'a', 2, 'b', 3]"], answer: 1, why: "zip stops at the shortest input." },
    ],
  },
  {
    slug: "recursion",
    title: "Recursion",
    minutes: 9,
    objectives: [
      "Write a function that calls itself with a base case",
      "Trace a recursive call step by step",
      "Know when a loop is the better choice",
    ],
    blocks: [
      { type: "p", text: "A **recursive** function solves a problem by calling itself on a smaller piece of the same problem. Every recursive function needs two parts: a **base case** that stops, and a **recursive case** that moves towards it." },
      { type: "code", lang: "python", code: py`def factorial(n):
    if n <= 1:            # base case
        return 1
    return n * factorial(n - 1)   # recursive case

print(factorial(5))` },
      { type: "code", lang: "text", caption: "Output", code: "120" },
      { type: "p", text: "Trace it: `factorial(5)` = 5 × `factorial(4)` = 5 × 4 × `factorial(3)` … = 5 × 4 × 3 × 2 × 1 = 120. Each call waits for the smaller one to return." },
      { type: "h", text: "Where testers meet it: nested data" },
      { type: "p", text: "JSON responses nest to any depth. Recursion handles “walk every level” naturally, for example collecting every key in a response:" },
      { type: "code", lang: "python", code: py`def all_keys(data):
    keys = []
    if isinstance(data, dict):
        for k, v in data.items():
            keys.append(k)
            keys += all_keys(v)
    elif isinstance(data, list):
        for item in data:
            keys += all_keys(item)
    return keys

response = {"order": {"id": 7, "items": [{"sku": "A1", "qty": 2}]}, "status": "ok"}
print(all_keys(response))` },
      { type: "code", lang: "text", caption: "Output", code: "['order', 'id', 'items', 'sku', 'qty', 'status']" },
      { type: "callout", tone: "warn", title: "RecursionError", text: "Forget the base case, or never get closer to it, and the function calls itself until Python stops it with `RecursionError: maximum recursion depth exceeded` (about 1000 calls by default)." },
      { type: "callout", tone: "interview", title: "Recursion or loop?", text: "Interviewers often ask for both versions of factorial, Fibonacci or string reversal. A loop is usually faster and can't hit the depth limit; recursion is clearer for tree-shaped data such as JSON, folders or DOM trees." },
    ],
    keyPoints: [
      "A recursive function calls itself and needs a base case to stop.",
      "It suits nested, tree-shaped data like JSON.",
      "Too many calls raise RecursionError; loops avoid that limit.",
    ],
    practice: [
      { task: "Write a recursive `count_down(n)` that prints n, n-1, … 1 and then `Go!`. Call it with 3.", lang: "python",
        solution: py`def count_down(n):
    if n == 0:
        print("Go!")
        return
    print(n)
    count_down(n - 1)

count_down(3)`,
        output: py`3
2
1
Go!` },
    ],
    quiz: [
      { q: "What must every recursive function have?", options: ["A loop", "A base case that stops the recursion", "A global variable", "Two parameters"], answer: 1, why: "Without a base case it never stops." },
      { q: "A recursive function with no base case eventually raises…", options: ["StopIteration", "RecursionError", "IndexError", "Nothing; it runs forever quietly"], answer: 1, why: "Python limits call depth and raises RecursionError." },
    ],
  },
];

/** Standard library tour and regular expressions (Modules module). */
export const pythonStdlib: Lesson[] = [
  {
    slug: "standard-library-tour-math-random-datetime-and-os",
    title: "Standard library tour: math, random, datetime and os",
    minutes: 12,
    objectives: [
      "Import and use modules from Python's standard library",
      "Generate test data with random and datetime",
      "Work with files and folders using os and pathlib",
    ],
    blocks: [
      { type: "p", text: "Python comes “batteries included”: hundreds of modules are installed with it. You load one with `import`. These four cover most everyday test-data and utility work." },
      { type: "h", text: "math" },
      { type: "code", lang: "python", code: py`import math
print(math.ceil(47 / 10))     # pages needed for 47 results: always round up
print(math.floor(4.9))
print(math.isclose(0.1 + 0.2, 0.3))   # safe float comparison` },
      { type: "code", lang: "text", caption: "Output", code: py`5
4
True` },
      { type: "h", text: "random" },
      { type: "p", text: "Random data finds bugs that fixed data hides. Set a **seed** when you need the same “random” values every run, so failures can be reproduced." },
      { type: "code", lang: "python", code: py`import random
random.seed(42)                       # same values every run
print(random.randint(1, 100))
print(random.choice(["chrome", "firefox", "safari"]))
users = ["asha", "ben", "chen", "dina"]
print(random.sample(users, 2))` },
      { type: "code", lang: "text", caption: "Output", code: py`82
chrome
['asha', 'chen']` },
      { type: "h", text: "datetime" },
      { type: "code", lang: "python", code: py`from datetime import date, timedelta
start = date(2026, 1, 30)
print(start + timedelta(days=3))           # crosses the month end
print(start.strftime("%d/%m/%Y"))          # format for a UI date field
print(date(2026, 3, 1) - date(2026, 2, 1))` },
      { type: "code", lang: "text", caption: "Output", code: py`2026-02-02
30/01/2026
28 days, 0:00:00` },
      { type: "p", text: "Date boundaries (month ends, leap years, time zones) are classic bug sources, so testers build dates deliberately with `timedelta` rather than hard-coding them." },
      { type: "h", text: "os and pathlib" },
      { type: "code", lang: "python", code: py`import os
from pathlib import Path

env = os.environ.get("TEST_ENV", "staging")   # read config, with a default
print("Environment:", env)

reports = Path("reports")
reports.mkdir(exist_ok=True)
(reports / "run.txt").write_text("3 passed")
print((reports / "run.txt").read_text())
print(sorted(p.name for p in reports.iterdir()))` },
      { type: "code", lang: "text", caption: "Output", code: py`Environment: staging
3 passed
['run.txt']` },
      { type: "callout", tone: "tip", title: "Three ways to import", text: "`import math` then `math.ceil(...)`; `from math import ceil` then `ceil(...)`; `import datetime as dt` for a short alias. Avoid `from module import *`: it hides where names come from." },
    ],
    keyPoints: [
      "math: ceil, floor and isclose for numbers.",
      "random: seed for reproducible test data; randint, choice, sample.",
      "datetime: date and timedelta for boundary dates; strftime to format.",
      "os.environ for configuration; pathlib for files and folders.",
    ],
    quiz: [
      { q: "Why call `random.seed(42)` in a test?", options: ["To make it faster", "So the same random values appear every run and failures can be reproduced", "To pick 42 every time", "It's required before randint"], answer: 1, why: "A fixed seed makes pseudo-random output repeatable." },
      { q: "`math.ceil(4.1)` is…", options: ["4", "5", "4.1", "4.0"], answer: 1, why: "ceil always rounds up." },
    ],
  },
  {
    slug: "regular-expressions-for-testers",
    title: "Regular expressions for testers",
    minutes: 13,
    objectives: [
      "Read and write simple regular-expression patterns",
      "Use re.search, re.fullmatch, re.findall and re.sub",
      "Validate formats and extract values from logs and messages",
    ],
    blocks: [
      { type: "p", text: "A **regular expression** (regex) is a pattern that describes text. Testers use regex to check formats (an order ID, an email, a date) and to pull values out of messages and logs when exact comparison is impossible because part of the text changes every run." },
      { type: "h", text: "The building blocks" },
      { type: "table", head: ["Pattern", "Matches", "Example"], rows: [
        ["`\\d`", "One digit", "`\\d\\d` matches \"42\""],
        ["`\\w`", "Letter, digit or underscore", "`\\w+` matches \"qa_user1\""],
        ["`\\s`", "Whitespace", ""],
        ["`.`", "Any character except newline", ""],
        ["`+` `*` `?`", "1 or more · 0 or more · 0 or 1", "`\\d+` matches \"2026\""],
        ["`{n}` `{n,m}`", "Exactly n · between n and m", "`\\d{4}` matches \"2026\""],
        ["`[abc]` `[A-Z]`", "One of these characters", "`[A-Z]{3}` matches \"ORD\""],
        ["`^` `$`", "Start · end of the text", ""],
        ["`( )`", "A group you can extract", "`ORD-(\\d+)` captures the number"],
      ] },
      { type: "h", text: "Checking a format" },
      { type: "code", lang: "python", code: py`import re
order_id = "ORD-2026-00431"
print(bool(re.fullmatch(r"ORD-\d{4}-\d{5}", order_id)))
print(bool(re.fullmatch(r"ORD-\d{4}-\d{5}", "ORD-26-431")))` },
      { type: "code", lang: "text", caption: "Output", code: py`True
False` },
      { type: "p", text: "`fullmatch` requires the **whole** text to match; `search` finds the pattern **anywhere** in it. Always write patterns as raw strings (`r\"...\"`) so backslashes reach the regex engine untouched." },
      { type: "h", text: "Extracting values" },
      { type: "code", lang: "python", code: py`import re
message = "Order ORD-2026-00431 placed. Total ₹1,299.50, delivery in 3 days."
match = re.search(r"ORD-(\d{4})-(\d+)", message)
print(match.group(0), match.group(1), match.group(2))

amount = re.search(r"₹([\d,]+\.\d{2})", message).group(1)
print(float(amount.replace(",", "")))

log = "ERROR 12:01 timeout\nINFO 12:02 ok\nERROR 12:05 500"
print(re.findall(r"^ERROR (\d\d:\d\d)", log, re.MULTILINE))` },
      { type: "code", lang: "text", caption: "Output", code: py`ORD-2026-00431 2026 00431
1299.5
['12:01', '12:05']` },
      { type: "h", text: "Masking changing parts" },
      { type: "p", text: "`re.sub` replaces matches. Replace the parts that change every run (IDs, timestamps) so the rest can be compared exactly:" },
      { type: "code", lang: "python", code: py`import re
actual = "Created user 8841 at 2026-12-23T10:15:02Z"
stable = re.sub(r"\d{4}-\d\d-\d\dT[\d:]+Z", "<time>", re.sub(r"user \d+", "user <id>", actual))
print(stable)
assert stable == "Created user <id> at <time>"` },
      { type: "code", lang: "text", caption: "Output", code: "Created user <id> at <time>" },
      { type: "callout", tone: "warn", title: "Don't over-engineer", text: "A regex that validates every possible email is hundreds of characters long. In tests, check the format the requirement actually states, keep patterns readable, and add a comment saying what each one means." },
    ],
    keyPoints: [
      "Regex patterns describe text: \\d digit, \\w word character, + one or more, {n} exactly n.",
      "fullmatch checks a whole value; search finds a pattern anywhere; findall returns every match.",
      "Groups ( ) extract parts; re.sub masks values that change every run.",
      "Write patterns as raw strings.",
    ],
    practice: [
      { task: "Extract every HTTP status code from `log = \"GET /a 200\\nGET /b 404\\nPOST /c 500\"` as a list of ints.", lang: "python",
        hint: "Each code is three digits at the end of a line: r\"(\\d{3})$\" with re.MULTILINE.",
        solution: py`import re
log = "GET /a 200\nGET /b 404\nPOST /c 500"
codes = [int(c) for c in re.findall(r"(\d{3})$", log, re.MULTILINE)]
print(codes)`,
        output: "[200, 404, 500]" },
    ],
    quiz: [
      { q: "Which pattern matches exactly four digits and nothing else (with fullmatch)?", options: ["\\d+", "\\d{4}", "[0-4]", "\\w{4}"], answer: 1, why: "\\d{4} is exactly four digits; \\w would also allow letters." },
      { q: "`re.search` vs `re.fullmatch`?", options: ["They're identical", "search finds the pattern anywhere; fullmatch needs the whole string to match", "fullmatch is faster", "search only checks the start"], answer: 1, why: "Use fullmatch to validate a whole value." },
    ],
  },
];

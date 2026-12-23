import type { Lesson } from "../types";

const py = String.raw;

/** Operators, one family per lesson (split from the earlier combined lesson). */
export const pythonOperators: Lesson[] = [
  /* ───────────── Arithmetic and assignment ───────────── */
  {
    slug: "arithmetic-and-assignment-operators",
    title: "Arithmetic and assignment operators",
    minutes: 10,
    objectives: [
      "Use all seven arithmetic operators, including //, % and **",
      "Split totals into groups with // and %",
      "Update variables with assignment shortcuts like += and *=",
    ],
    blocks: [
      { type: "p", text: "**Operators** are the symbols that do work on values. Python groups them into families: arithmetic, assignment, comparison, logical, membership and identity. This lesson covers the first two; the next lessons take one family each." },
      { type: "h", text: "Arithmetic operators" },
      { type: "table", head: ["Operator", "Meaning", "Example", "Result"], rows: [
        ["`+`", "Add", "`7 + 3`", "10"],
        ["`-`", "Subtract", "`7 - 3`", "4"],
        ["`*`", "Multiply", "`7 * 3`", "21"],
        ["`/`", "Divide (always gives a float)", "`7 / 2`", "3.5"],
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
      { type: "code", lang: "text", caption: "Output", code: py`Full pages: 4
On last page: 7
12 min 34 s
Even? True` },
      { type: "callout", tone: "warn", title: "// rounds down, not towards zero", text: "`7 // 2` is 3, but `-7 // 2` is **-4**, because floor division always rounds towards negative infinity. It rarely matters in tests, but interviewers love asking it." },
      { type: "p", text: "`+` and `*` also work on text: `\"ab\" + \"cd\"` joins strings, and `\"-\" * 10` repeats one, which is handy for printing separators in logs." },
      { type: "h", text: "Assignment operators" },
      { type: "p", text: "`=` stores a value. The shortcut forms update a variable using its current value:" },
      { type: "table", head: ["Shortcut", "Same as"], rows: [
        ["`x += 1`", "`x = x + 1`"],
        ["`x -= 2`", "`x = x - 2`"],
        ["`x *= 3`", "`x = x * 3`"],
        ["`x /= 4`", "`x = x / 4`"],
        ["`x //= 2`", "`x = x // 2`"],
        ["`x %= 5`", "`x = x % 5`"],
        ["`x **= 2`", "`x = x ** 2`"],
      ] },
      { type: "code", lang: "python", code: py`failures = 0
failures += 1        # same as failures = failures + 1
failures += 1
timeout = 30
timeout *= 2         # 60
print(failures, timeout)` },
      { type: "code", lang: "text", caption: "Output", code: "2 60" },
      { type: "callout", tone: "tip", title: "No ++ in Python", text: "Coming from Java? Python has no `count++`. Write `count += 1`." },
    ],
    keyPoints: [
      "Python has seven arithmetic operators: + - * / // % **.",
      "/ always returns a float; // rounds down; % gives the remainder.",
      "Assignment shortcuts (+=, -=, *= …) update a variable from its current value.",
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
    ],
    quiz: [
      { q: "What is `17 % 5`?", options: ["3.4", "3", "2", "5"], answer: 2, why: "17 = 3 × 5 + 2, so the remainder is 2." },
      { q: "What is `-7 // 2`?", options: ["-3", "-4", "-3.5", "3"], answer: 1, why: "// rounds down (towards negative infinity), so -3.5 becomes -4." },
      { q: "After `x = 5` and `x *= 2`, what is x?", options: ["7", "10", "25", "52"], answer: 1, why: "`x *= 2` means `x = x * 2`." },
    ],
  },

  /* ───────────── Comparison ───────────── */
  {
    slug: "comparison-operators",
    title: "Comparison operators",
    minutes: 8,
    objectives: [
      "Compare values with ==, !=, <, >, <= and >=",
      "Chain comparisons such as 200 <= code < 300",
      "Avoid the = vs == mistake",
    ],
    blocks: [
      { type: "p", text: "A comparison asks a yes/no question and answers with `True` or `False`. That's the raw material of every assertion you'll ever write: *is the status 200? is the total equal to the expected total?*" },
      { type: "table", head: ["Operator", "Question it asks", "Example", "Result"], rows: [
        ["`==`", "Equal?", "`200 == 200`", "True"],
        ["`!=`", "Not equal?", "`404 != 200`", "True"],
        ["`>`", "Greater than?", "`5 > 8`", "False"],
        ["`<`", "Less than?", "`5 < 8`", "True"],
        ["`>=`", "Greater than or equal?", "`3 >= 3`", "True"],
        ["`<=`", "Less than or equal?", "`2 <= 1`", "False"],
      ] },
      { type: "code", lang: "python", code: py`expected_title = "Dashboard"
actual_title = "Dashboard"
status_code = 201

print(actual_title == expected_title)   # True
print(status_code == 200)               # False
print(status_code != 500)               # True
print(200 <= status_code < 300)         # True: chained, "is it a 2xx?"` },
      { type: "code", lang: "text", caption: "Output", code: py`True
False
True
True` },
      { type: "h", text: "Chained comparisons" },
      { type: "p", text: "`200 <= code < 300` means `200 <= code and code < 300`. Python lets you chain comparisons the way you'd write them in maths, which makes range checks short and readable." },
      { type: "h", text: "Comparing text" },
      { type: "p", text: "Strings compare **exactly**, character by character, so case and spaces matter. Normalise first when the UI might add them:" },
      { type: "code", lang: "python", code: py`shown = "  Order Placed "
print(shown == "Order placed")                    # False
print(shown.strip().lower() == "order placed")    # True` },
      { type: "code", lang: "text", caption: "Output", code: py`False
True` },
      { type: "callout", tone: "warn", title: "= is not ==", text: "`=` **stores** a value; `==` **compares** two values. Writing `if status = 200:` is a SyntaxError in Python, a helpful safety net that some languages don't have." },
    ],
    keyPoints: [
      "Comparisons return True or False: the basis of every assertion.",
      "Chain range checks: 200 <= code < 300.",
      "String comparison is exact; strip and lower-case when the UI may vary.",
    ],
    practice: [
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
    ],
    quiz: [
      { q: "What does `print(\"Pass\" == \"pass\")` show?", options: ["True", "False", "An error", "None"], answer: 1, why: "String comparison is case-sensitive." },
      { q: "`100 < x <= 200` is the same as…", options: ["100 < x or x <= 200", "100 < x and x <= 200", "x > 100 > 200", "It's a syntax error"], answer: 1, why: "A chained comparison joins its parts with and." },
    ],
  },

  /* ───────────── Logical ───────────── */
  {
    slug: "logical-operators-and-short-circuiting",
    title: "Logical operators and short-circuiting",
    minutes: 9,
    objectives: [
      "Combine conditions with and, or and not",
      "Predict results using truth tables",
      "Use short-circuiting to guard risky checks",
    ],
    blocks: [
      { type: "p", text: "Real rules combine several conditions: *the user can check out if they're logged in or guest checkout is on, and the cart isn't empty.* Logical operators join comparisons into one answer." },
      { type: "table", head: ["Operator", "True when…", "Example", "Result"], rows: [
        ["`and`", "both sides are true", "`True and False`", "False"],
        ["`or`", "at least one side is true", "`True or False`", "True"],
        ["`not`", "flips the value", "`not True`", "False"],
      ] },
      { type: "code", lang: "python", code: py`is_logged_in = True
has_items = False
is_guest_checkout_enabled = True

can_checkout = (is_logged_in or is_guest_checkout_enabled) and has_items
print(can_checkout)             # False: the cart is empty
print(not has_items)            # True` },
      { type: "code", lang: "text", caption: "Output", code: py`False
True` },
      { type: "h", text: "Short-circuiting" },
      { type: "p", text: "Python stops evaluating as soon as the answer is known. In `a and b`, if `a` is false, `b` is never checked; in `a or b`, if `a` is true, `b` is never checked. That lets you guard against errors:" },
      { type: "code", lang: "python", code: py`items = []
# Without the first check, items[0] would crash with IndexError on an empty list.
if len(items) > 0 and items[0] == "laptop":
    print("First item is a laptop")
else:
    print("Cart empty or first item differs")` },
      { type: "code", lang: "text", caption: "Output", code: "Cart empty or first item differs" },
      { type: "callout", tone: "tip", title: "Testers think in truth tables", text: "Two conditions joined by `and` give four combinations (TT, TF, FT, FF). Decision-table testing from the manual course is exactly this: one test per combination that matters." },
    ],
    keyPoints: [
      "and needs both sides true; or needs at least one; not flips the value.",
      "and / or short-circuit: the right side may never run.",
      "Put the cheap, safe check first to guard a risky one.",
    ],
    practice: [
      { task: "A password is valid when it has at least 8 characters **and** contains `@` or `#`. Check `pwd = \"tester#2026\"` and print True or False.", lang: "python",
        solution: py`pwd = "tester#2026"
print(len(pwd) >= 8 and ("@" in pwd or "#" in pwd))`,
        output: "True" },
    ],
    quiz: [
      { q: "What does `False and print(\"hi\")` print?", options: ["hi", "Nothing: the right side never runs", "False hi", "An error"], answer: 1, why: "`and` short-circuits: once the left side is False, the right side isn't evaluated." },
      { q: "`not (True and False)` is…", options: ["True", "False", "None", "An error"], answer: 0, why: "True and False is False; not False is True." },
    ],
  },

  /* ───────────── Membership and identity ───────────── */
  {
    slug: "membership-and-identity-operators",
    title: "Membership and identity operators",
    minutes: 8,
    objectives: [
      "Check containment with in and not in",
      "Tell is from ==",
      "Check for None the right way",
    ],
    blocks: [
      { type: "h", text: "Membership: in and not in" },
      { type: "p", text: "`in` asks “is this inside that?”. It works on text (substring), lists, tuples, sets and dictionaries (where it checks the **keys**). It's one of the most used operators in test code." },
      { type: "code", lang: "python", code: py`print("Error" in "500 Internal Error")       # substring
print("admin" not in ["qa", "dev"])          # list item
headers = {"Content-Type": "application/json"}
print("Content-Type" in headers)             # dict keys
print("application/json" in headers)         # values are NOT checked` },
      { type: "code", lang: "text", caption: "Output", code: py`True
True
True
False` },
      { type: "h", text: "Identity: is and is not" },
      { type: "p", text: "`==` asks “do these have the **same value**?”. `is` asks “are these the **very same object** in memory?”. Two separate lists can be equal without being the same object:" },
      { type: "code", lang: "python", code: py`expected = ["login", "search"]
actual = ["login", "search"]
same = expected

print(expected == actual)   # True: same contents
print(expected is actual)   # False: two different lists
print(expected is same)     # True: two names, one list` },
      { type: "code", lang: "text", caption: "Output", code: py`True
False
True` },
      { type: "callout", tone: "tip", title: "Use is only for None (and True/False singletons)", text: "Write `if error is None:` and `if result is not None:`. For numbers, strings and everything else, compare values with `==`. `is` on numbers may appear to work for small values because Python reuses them internally, then fail for larger ones." },
    ],
    keyPoints: [
      "in / not in check containment; on a dict they check keys.",
      "== compares values; is compares identity (the same object).",
      "Use is / is not for None; use == for everything else.",
    ],
    quiz: [
      { q: "`\"id\" in {\"id\": 7, \"name\": \"x\"}` is…", options: ["True", "False", "7", "An error"], answer: 0, why: "in on a dict checks its keys." },
      { q: "a = [1]; b = [1]. What is `a is b`?", options: ["True", "False", "[1]", "An error"], answer: 1, why: "Equal values, but two separate list objects." },
    ],
  },

  /* ───────────── Precedence ───────────── */
  {
    slug: "operator-precedence",
    title: "Operator precedence",
    minutes: 7,
    objectives: [
      "Predict the order Python evaluates an expression in",
      "Use brackets to make intent obvious",
    ],
    blocks: [
      { type: "p", text: "When one expression mixes operators, Python follows a fixed order, just like the maths rule that multiplication comes before addition." },
      { type: "table", head: ["Order", "Operators"], rows: [
        ["1 (first)", "`( )` brackets"],
        ["2", "`**` power"],
        ["3", "unary `-x`, `+x`"],
        ["4", "`*`, `/`, `//`, `%`"],
        ["5", "`+`, `-`"],
        ["6", "comparisons, `in`, `not in`, `is`, `is not`"],
        ["7", "`not`"],
        ["8", "`and`"],
        ["9 (last)", "`or`"],
      ] },
      { type: "code", lang: "python", code: py`print(2 + 3 * 4)        # 14, not 20
print((2 + 3) * 4)      # 20
print(-2 ** 2)          # -4: ** binds tighter than the minus sign
print(True or False and False)   # True: "and" runs before "or"` },
      { type: "code", lang: "text", caption: "Output", code: py`14
20
-4
True` },
      { type: "callout", tone: "tip", title: "When in doubt, add brackets", text: "Brackets cost nothing and make intent obvious to the next reader. `(is_admin or is_owner) and not is_locked` is clearer than relying on the table." },
    ],
    keyPoints: [
      "** binds tightest; then * / // %; then + -; then comparisons; then not, and, or.",
      "and is evaluated before or.",
      "Use brackets whenever precedence isn't obvious.",
    ],
    quiz: [
      { q: "What is `2 + 3 * 2 ** 2`?", options: ["14", "20", "100", "40"], answer: 0, why: "** first (4), then * (12), then + (14)." },
      { q: "What is `-3 ** 2`?", options: ["9", "-9", "6", "-6"], answer: 1, why: "** runs before the unary minus: -(3 ** 2)." },
    ],
  },
];

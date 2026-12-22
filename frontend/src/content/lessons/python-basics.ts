import type { Lesson } from "../types";

const py = String.raw;

export const pythonBasics: Lesson[] = [
  /* ───────────── Numbers, strings and booleans ───────────── */
  {
    slug: "numbers-strings-and-booleans",
    title: "Numbers, strings and booleans",
    minutes: 12,
    objectives: [
      "Recognise Python's core data types: int, float, str, bool and None",
      "Check a value's type with type()",
      "Explain why 0.1 + 0.2 isn't exactly 0.3 and how testers compare floats",
    ],
    blocks: [
      { type: "p", text: "Every value in Python has a **type**. The type decides what you can do with the value: you can divide numbers, but not sentences. You can ask for any value's type with `type()`." },
      { type: "code", lang: "python", code: py`print(type(42))          # whole number
print(type(3.5))         # decimal number
print(type("Login"))     # text
print(type(True))        # yes/no
print(type(None))        # "no value"` },
      { type: "code", lang: "text", caption: "Output", code: py`<class 'int'>
<class 'float'>
<class 'str'>
<class 'bool'>
<class 'NoneType'>` },
      { type: "table", head: ["Type", "Holds", "Test-code example"], rows: [
        ["`int`", "Whole numbers, any size", "`retry_count = 3`"],
        ["`float`", "Numbers with a decimal point", "`response_time = 0.84`"],
        ["`str`", "Text, in single or double quotes", "`status = \"PASSED\"`"],
        ["`bool`", "`True` or `False` (capital first letter)", "`is_logged_in = False`"],
        ["`NoneType`", "Only `None`: “nothing yet”", "`error_message = None`"],
      ] },
      { type: "h", text: "Integers and floats" },
      { type: "p", text: "Python creates an `int` or `float` from the way you write the number. Any calculation that involves a float gives a float, and `/` always gives a float, even when the division is exact." },
      { type: "code", lang: "python", code: py`passed = 45
total = 50
print(passed / total)       # 0.9 (always a float)
print(10 / 2)               # 5.0, not 5
print(1_000_000)            # underscores make big numbers readable` },
      { type: "callout", tone: "warn", title: "Floats are approximate", text: "Computers store decimals in binary, so some values can't be stored exactly. `0.1 + 0.2` gives `0.30000000000000004`. When a test compares calculated prices or timings, compare with a tolerance (e.g. `abs(a - b) < 0.001`) or round first, never with a plain `==`." },
      { type: "code", lang: "python", code: py`total = 0.1 + 0.2
print(total)                      # 0.30000000000000004
print(total == 0.3)               # False!
print(round(total, 2) == 0.3)     # True
print(abs(total - 0.3) < 1e-9)    # True` },
      { type: "h", text: "Strings" },
      { type: "p", text: "Use single or double quotes, whichever avoids clashing with quotes inside the text. Triple quotes let text span several lines, handy for request bodies and SQL in tests." },
      { type: "code", lang: "python", code: py`message = "Can't log in"            # double quotes around an apostrophe
locator = '//button[@id="submit"]'   # single quotes around double quotes
body = """{
  "username": "qa_user",
  "password": "secret"
}"""
print(message)
print(locator)
print(body)` },
      { type: "h", text: "Booleans and None" },
      { type: "p", text: "A `bool` is the answer to a yes/no question, which is exactly what every test assertion is. Comparisons produce booleans:" },
      { type: "code", lang: "python", code: py`expected_title = "Dashboard"
actual_title = "Dashboard"
print(actual_title == expected_title)   # True
print(5 > 8)                            # False

last_error = None          # nothing has failed yet
print(last_error is None)  # True: use "is" to check for None` },
    ],
    keyPoints: [
      "type() tells you what kind of value you have.",
      "int for whole numbers, float for decimals, str for text, bool for True/False, None for “no value”.",
      "/ always returns a float.",
      "Never compare floats with == in tests; round or use a tolerance.",
    ],
    practice: [
      { task: "Create variables for a test run: `suite_name` (text), `test_count` (whole number), `avg_duration` (decimal seconds), and `all_passed` (yes/no). Print each variable's type, one per line.", lang: "python",
        starter: py`suite_name = "Checkout"
# create the other three variables, then print their types
`,
        solution: py`suite_name = "Checkout"
test_count = 42
avg_duration = 1.75
all_passed = False
print(type(suite_name))
print(type(test_count))
print(type(avg_duration))
print(type(all_passed))`,
        output: py`<class 'str'>
<class 'int'>
<class 'float'>
<class 'bool'>` },
      { task: "A cart has items costing 19.99, 5.01 and 0.1. Print the raw total, then print whether the total rounded to 2 decimal places equals 25.1.", lang: "python",
        hint: "Add the three numbers, print the sum, then compare round(total, 2) with 25.1.",
        solution: py`total = 19.99 + 5.01 + 0.1
print(total)
print(round(total, 2) == 25.1)`,
        output: py`25.1
True` },
    ],
    quiz: [
      { q: "What does `print(type(7 / 7))` show?", options: ["<class 'int'>", "<class 'float'>", "<class 'bool'>", "1"], answer: 1, why: "The / operator always produces a float, so 7 / 7 is 1.0." },
      { q: "Which is the right way to check that a variable holds None?", options: ["x == \"None\"", "x is None", "x = None", "type(x) == None"], answer: 1, why: "`is None` checks identity with the single None object. Quoting it would compare with the text \"None\"." },
      { q: "Why might `price == 0.3` fail even when the maths looks right?", options: ["Python can't add decimals", "Floats are stored approximately", "0.3 is a string", "== only works on integers"], answer: 1, why: "Binary floating point can't represent some decimals exactly, so tiny errors appear." },
    ],
  },

  /* ───────────── Type conversion ───────────── */
  {
    slug: "type-conversion",
    title: "Type conversion",
    minutes: 11,
    objectives: [
      "Convert between str, int, float and bool with int(), float(), str() and bool()",
      "Predict truthy and falsy values",
      "Recognise and fix the TypeError and ValueError that conversions cause",
    ],
    blocks: [
      { type: "p", text: "Data rarely arrives in the type you need. Values read from a web page, a CSV file, an environment variable or `input()` are **text**, even when they look like numbers. Converting them is called **type conversion** (or casting)." },
      { type: "code", lang: "python", code: py`items_text = "3"              # e.g. the badge on a cart icon
print(items_text + "1")        # 31  (joins two strings)
print(int(items_text) + 1)     # 4   (adds two numbers)` },
      { type: "h", text: "The four conversion functions" },
      { type: "table", head: ["Function", "Converts to", "Examples"], rows: [
        ["`int(x)`", "Whole number", "`int(\"42\")` → 42, `int(9.99)` → 9 (cuts off, doesn't round)"],
        ["`float(x)`", "Decimal", "`float(\"0.75\")` → 0.75, `float(3)` → 3.0"],
        ["`str(x)`", "Text", "`str(200)` → \"200\""],
        ["`bool(x)`", "True / False", "`bool(0)` → False, `bool(\"no\")` → True"],
      ] },
      { type: "code", lang: "python", code: py`price_on_page = "1299.50"
quantity = "2"
total = float(price_on_page) * int(quantity)
print(total)                         # 2599.0
print("Total: " + str(total))        # Total: 2599.0
print(int(7.9))                      # 7 (truncates)
print(round(7.9))                    # 8 (rounds)` },
      { type: "h", text: "Implicit conversion" },
      { type: "p", text: "Python converts automatically only when it's safe and obvious: mixing `int` and `float` gives a `float`. It refuses to guess between text and numbers, so `\"5\" + 5` is an error rather than a silent bug." },
      { type: "code", lang: "python", code: py`print(3 + 0.5)       # 3.5: int quietly becomes float
print(True + True)    # 2: True counts as 1, False as 0` },
      { type: "h", text: "Truthy and falsy" },
      { type: "p", text: "`bool()` and every `if` statement treat these values as **False**: `0`, `0.0`, `\"\"` (empty string), `None`, and empty collections like `[]` and `{}`. **Everything else is True**, including the text `\"False\"` and `\"0\"`." },
      { type: "code", lang: "python", code: py`print(bool(""))        # False: empty text
print(bool(" "))       # True: a space is still a character
print(bool("False"))   # True: non-empty text
print(bool(0))         # False
print(bool(None))      # False` },
      { type: "callout", tone: "warn", title: "Classic config bug", text: "Reading `HEADLESS=False` from an environment variable gives the **string** `\"False\"`, and `bool(\"False\")` is `True`. Compare text instead: `headless = value.lower() == \"true\"`." },
      { type: "h", text: "When conversion fails" },
      { type: "code", lang: "text", code: py`int("12.5")      ValueError: invalid literal for int() with base 10: '12.5'
int("abc")       ValueError: invalid literal for int() with base 10: 'abc'
"Total: " + 5    TypeError: can only concatenate str (not "int") to str` },
      { type: "p", text: "**ValueError** means the type is acceptable but the content isn't (text that isn't a number). **TypeError** means you combined types that don't mix. To turn `\"12.5\"` into an int, go through float first: `int(float(\"12.5\"))` gives 12." },
      { type: "callout", tone: "interview", title: "Testers convert all the time", text: "A UI shows “₹1,299.50”. To assert the maths, strip the symbol and comma, then convert: `float(\"₹1,299.50\".replace(\"₹\", \"\").replace(\",\", \"\"))` → 1299.5." },
    ],
    keyPoints: [
      "Text from pages, files and input() must be converted before doing maths.",
      "int() truncates; round() rounds.",
      "Falsy: 0, 0.0, \"\", None and empty collections. Everything else is truthy.",
      "ValueError = bad content; TypeError = incompatible types.",
    ],
    practice: [
      { task: "A page shows the price `\"₹2,499.00\"` and the quantity `\"3\"`. Convert both and print the order total.", lang: "python",
        starter: py`price_text = "₹2,499.00"
qty_text = "3"
`,
        hint: "Remove ₹ and the comma with .replace(), convert with float(), and convert the quantity with int().",
        solution: py`price_text = "₹2,499.00"
qty_text = "3"
price = float(price_text.replace("₹", "").replace(",", ""))
qty = int(qty_text)
print(price * qty)`,
        output: "7497.0" },
      { task: "Predict, then print, the boolean value of each: `0`, `\"0\"`, `\"\"`, `[]`, `\"False\"`, `0.0`. Use a single print with all six values.", lang: "python",
        solution: py`print(bool(0), bool("0"), bool(""), bool([]), bool("False"), bool(0.0))`,
        output: "False True False False True False" },
      { task: "An environment variable arrives as the text `\"False\"`. Write code that turns it into a real boolean correctly, then print it and its type.", lang: "python",
        starter: py`headless_env = "False"
`,
        solution: py`headless_env = "False"
headless = headless_env.lower() == "true"
print(headless)
print(type(headless))`,
        output: py`False
<class 'bool'>` },
    ],
    quiz: [
      { q: "What is `int(\"8\") + int(\"2\")`?", options: ["82", "10", "\"10\"", "An error"], answer: 1, why: "Both strings become integers before the + operation." },
      { q: "What is `int(4.99)`?", options: ["5", "4", "4.99", "An error"], answer: 1, why: "int() cuts off the decimal part; use round() to round." },
      { q: "Which value is truthy?", options: ["0", "\"\"", "None", "\"0\""], answer: 3, why: "\"0\" is a non-empty string, so it's truthy." },
      { q: "`\"Count: \" + 5` raises which error?", options: ["ValueError", "TypeError", "SyntaxError", "NameError"], answer: 1, why: "You can't concatenate a str and an int. Use str(5) or an f-string." },
    ],
  },

  /* ───────────── Input and output ───────────── */
  {
    slug: "input-and-output",
    title: "Input and output",
    minutes: 12,
    objectives: [
      "Read user input with input() and convert it",
      "Format output cleanly with f-strings",
      "Read several values from one line with split()",
    ],
    blocks: [
      { type: "p", text: "Programs become useful when they react to data. `input()` pauses, shows a prompt, waits for the user to type and press Enter, and returns what they typed **as a string**." },
      { type: "code", lang: "python", stdin: "Priya\n3", code: py`name = input("Tester name: ")
years = input("Years of experience: ")
print("Welcome,", name)
print("Next year you'll have", int(years) + 1, "years")` },
      { type: "code", lang: "text", caption: "Output", code: py`Tester name: Priya
Years of experience: 3
Welcome, Priya
Next year you'll have 4 years` },
      { type: "callout", tone: "tip", title: "Try it", text: "The example above has an **Input** box with `Priya` and `3`, one value per line. Change them and press Run. In a real terminal you'd type them when prompted." },
      { type: "callout", tone: "warn", title: "input() always returns text", text: "`input(\"Age: \") + 1` fails with a TypeError. Convert first: `int(input(\"Age: \"))`." },
      { type: "h", text: "f-strings: the modern way to format" },
      { type: "p", text: "Put `f` before the opening quote and write variables or expressions inside `{}`. It's cleaner than joining with `+` and does the `str()` conversion for you." },
      { type: "code", lang: "python", code: py`suite = "Payments"
passed, total = 47, 50
duration = 83.4567

print(f"{suite}: {passed}/{total} passed")
print(f"Pass rate: {passed / total * 100:.1f}%")   # 1 decimal place
print(f"Duration: {duration:.2f}s")                 # 2 decimal places
print(f"Run ID: {7:05d}")                           # pad with zeros
print(f"{'Test':<10}|{'Result':>8}")                # align left / right` },
      { type: "code", lang: "text", caption: "Output", code: py`Payments: 47/50 passed
Pass rate: 94.0%
Duration: 83.46s
Run ID: 00007
Test      |  Result` },
      { type: "table", head: ["Format spec", "Meaning", "Example → result"], rows: [
        ["`:.2f`", "2 decimal places", "`f\"{3.14159:.2f}\"` → 3.14"],
        ["`:,`", "Thousands separator", "`f\"{1500000:,}\"` → 1,500,000"],
        ["`:05d`", "Width 5, zero-padded", "`f\"{42:05d}\"` → 00042"],
        ["`:<10` / `:>10`", "Left / right align in 10 characters", "Report columns"],
        ["`:.1%`", "As a percentage", "`f\"{0.947:.1%}\"` → 94.7%"],
      ] },
      { type: "h", text: "Several values on one line" },
      { type: "p", text: "`split()` breaks text into a list of pieces at spaces (or any separator you pass). Combined with `map()`, it converts every piece in one go. You'll meet lists properly later; for now, read this as a pattern." },
      { type: "code", lang: "python", stdin: "45 3 2", code: py`passed, failed, skipped = map(int, input("passed failed skipped: ").split())
total = passed + failed + skipped
print(f"Total {total}, failure rate {failed / total:.1%}")` },
      { type: "code", lang: "text", caption: "Output", code: py`passed failed skipped: 45 3 2
Total 50, failure rate 6.0%` },
      { type: "h", text: "print() options recap" },
      { type: "code", lang: "python", code: py`print("a", "b", "c", sep=" | ")    # a | b | c
print("Loading", end="")
print("...", end="")
print(" done")                      # Loading... done` },
    ],
    keyPoints: [
      "input() shows a prompt and returns a string, so convert before maths.",
      "f-strings: f\"{value}\" with format specs like :.2f, :, and :.1%.",
      "split() + map(int, ...) reads several numbers from one line.",
      "print(sep=..., end=...) controls spacing and line endings.",
    ],
    practice: [
      { task: "Ask for a username and the number of failed login attempts, then print `<username> is locked out: True` if attempts are 3 or more, otherwise `... False`. The Input box already contains `qa_user` and `4`.", lang: "python", stdin: "qa_user\n4",
        hint: "Convert the attempts with int(), then compare with >= 3 inside an f-string.",
        solution: py`username = input("Username: ")
attempts = int(input("Failed attempts: "))
print(f"{username} is locked out: {attempts >= 3}")`,
        output: py`Username: qa_user
Failed attempts: 4
qa_user is locked out: True` },
      { task: "Print a one-line build summary from these variables: `build = 1287`, `passed = 312`, `total = 320`, `seconds = 754.329`. Expected: `Build #1287 | 312/320 (97.5%) | 754.33s`.", lang: "python",
        starter: py`build = 1287
passed = 312
total = 320
seconds = 754.329
`,
        hint: "Use :.1% for the percentage of passed / total and :.2f for the seconds.",
        solution: py`build = 1287
passed = 312
total = 320
seconds = 754.329
print(f"Build #{build} | {passed}/{total} ({passed / total:.1%}) | {seconds:.2f}s")`,
        output: "Build #1287 | 312/320 (97.5%) | 754.33s" },
      { task: "Read two response times in milliseconds on one line (Input: `420 380`) and print their average with no decimals, like `Average: 400 ms`.", lang: "python", stdin: "420 380",
        solution: py`a, b = map(int, input("Two timings: ").split())
print(f"Average: {(a + b) / 2:.0f} ms")`,
        output: py`Two timings: 420 380
Average: 400 ms` },
    ],
    quiz: [
      { q: "The user types 5 at `x = input()`. What is `type(x)`?", options: ["int", "float", "str", "bool"], answer: 2, why: "input() always returns a string." },
      { q: "What does `f\"{2/3:.2f}\"` produce?", options: ["0.66", "0.67", "0.666", "2/3"], answer: 1, why: ":.2f rounds to two decimal places." },
      { q: "What does `\"a,b,c\".split(\",\")` return?", options: ["\"abc\"", "['a', 'b', 'c']", "('a', 'b', 'c')", "['a,b,c']"], answer: 1, why: "split with a separator returns a list of the pieces between separators." },
    ],
  },
];

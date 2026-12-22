import type { Lesson } from "../types";

const py = String.raw;

export const pythonFunctions: Lesson[] = [
  /* ───────────── Defining and calling ───────────── */
  {
    slug: "defining-and-calling-functions",
    title: "Defining and calling functions",
    minutes: 12,
    objectives: [
      "Explain why functions matter in test code",
      "Define a function with def and call it",
      "Pass values in through parameters",
    ],
    blocks: [
      { type: "p", text: "Imagine ten tests that each log in: open the page, type the username, type the password, click Sign in. Copy those four lines ten times and the day the login button changes, you fix it in ten places. A **function** gives a block of code a name so you write it once and **call** it wherever you need it." },
      { type: "code", lang: "python", code: py`def print_banner():
    print("=" * 30)
    print("  QA Arena smoke suite")
    print("=" * 30)

print_banner()      # call it
print("Running tests...")` },
      { type: "code", lang: "text", caption: "Output", code: py`==============================
  QA Arena smoke suite
==============================
Running tests...` },
      { type: "list", items: [
        "`def` starts the definition, followed by the name, brackets and a colon.",
        "The indented block is the **body**. It doesn't run when defined, only when called.",
        "Name functions with verbs in snake_case: `login`, `get_status`, `is_valid_email`.",
        "A function must be defined **before** the line that calls it runs.",
      ] },
      { type: "h", text: "Parameters and arguments" },
      { type: "p", text: "Brackets let you pass data in. The names in the definition are **parameters**; the actual values you pass when calling are **arguments**." },
      { type: "code", lang: "python", code: py`def log_step(number, description):
    print(f"[STEP {number}] {description}")

log_step(1, "Open the login page")
log_step(2, "Enter valid credentials")
log_step(3, "Click Sign in")` },
      { type: "code", lang: "text", caption: "Output", code: py`[STEP 1] Open the login page
[STEP 2] Enter valid credentials
[STEP 3] Click Sign in` },
      { type: "callout", tone: "warn", title: "Argument count must match", text: "Calling `log_step(1)` raises `TypeError: log_step() missing 1 required positional argument: 'description'`. Python tells you exactly what's missing, so read the last line of the error." },
      { type: "h", text: "Docstrings" },
      { type: "p", text: "A string on the first line of the body documents what the function does. Editors show it on hover, and `help()` prints it." },
      { type: "code", lang: "python", code: py`def is_success(status_code):
    """Return True for any 2xx HTTP status code."""
    return 200 <= status_code < 300

print(is_success(204))
print(is_success.__doc__)` },
      { type: "callout", tone: "interview", title: "DRY", text: "“Don't Repeat Yourself.” Functions are the first tool for it. In frameworks, the same idea scales up into page objects, helpers and utilities." },
    ],
    keyPoints: [
      "def name(parameters): defines a function; the body runs only when called.",
      "Parameters are placeholders; arguments are the values you pass.",
      "Use verb-style snake_case names and a docstring.",
      "Functions remove duplication (DRY) and give logic a clear name.",
    ],
    practice: [
      { task: "Write a function `greet_tester(name)` that prints `Welcome to QA Arena, <name>!`. Call it for `Priya` and `Arjun`.", lang: "python",
        solution: py`def greet_tester(name):
    print(f"Welcome to QA Arena, {name}!")

greet_tester("Priya")
greet_tester("Arjun")`,
        output: py`Welcome to QA Arena, Priya!
Welcome to QA Arena, Arjun!` },
      { task: "Write `print_result(test_name, passed)` that prints `✔ test_login` when passed is True and `✘ test_login` when False. Call it with `(\"test_login\", True)` and `(\"test_checkout\", False)`.", lang: "python",
        solution: py`def print_result(test_name, passed):
    mark = "✔" if passed else "✘"
    print(f"{mark} {test_name}")

print_result("test_login", True)
print_result("test_checkout", False)`,
        output: py`✔ test_login
✘ test_checkout` },
    ],
    quiz: [
      { q: "When does a function body run?", options: ["When Python reads the def line", "Every time the function is called", "Once, at program start", "Never"], answer: 1, why: "Defining only stores the function; calling runs it." },
      { q: "In `def add(a, b):` what are `a` and `b`?", options: ["Arguments", "Parameters", "Return values", "Keywords"], answer: 1, why: "Names in the definition are parameters; values passed in a call are arguments." },
    ],
  },

  /* ───────────── Arguments ───────────── */
  {
    slug: "positional-keyword-and-default-arguments",
    title: "Positional, keyword and default arguments",
    minutes: 12,
    objectives: [
      "Pass arguments by position and by name",
      "Give parameters default values",
      "Avoid the mutable default argument trap",
    ],
    blocks: [
      { type: "p", text: "Python offers several ways to pass values. Using the right one makes calls easier to read, which matters a lot in test code that other people maintain." },
      { type: "h", text: "Positional arguments" },
      { type: "p", text: "Matched to parameters **by order**. Short and fine when the meaning is obvious." },
      { type: "code", lang: "python", code: py`def create_user(username, role):
    print(f"Created {username} with role {role}")

create_user("qa_user", "admin")
create_user("admin", "qa_user")   # same values, wrong order: a silent bug` },
      { type: "h", text: "Keyword arguments" },
      { type: "p", text: "Name each argument. Order no longer matters and the call documents itself." },
      { type: "code", lang: "python", code: py`def create_user(username, role):
    print(f"Created {username} with role {role}")

create_user(role="viewer", username="guest01")` },
      { type: "h", text: "Default values" },
      { type: "p", text: "A parameter with `=` has a default, so callers may leave it out. This is how most framework helpers work: sensible defaults with the option to override." },
      { type: "code", lang: "python", code: py`def open_browser(name="chrome", headless=True, timeout=30):
    mode = "headless" if headless else "headed"
    print(f"{name} ({mode}), timeout {timeout}s")

open_browser()
open_browser("firefox")
open_browser(headless=False)
open_browser("edge", timeout=60)` },
      { type: "code", lang: "text", caption: "Output", code: py`chrome (headless), timeout 30s
firefox (headless), timeout 30s
chrome (headed), timeout 30s
edge (headless), timeout 60s` },
      { type: "list", items: [
        "Parameters **with** defaults must come after those **without**: `def f(a, b=1)` is fine, `def f(a=1, b)` is a SyntaxError.",
        "In a call, positional arguments come first, then keyword arguments.",
      ] },
      { type: "callout", tone: "warn", title: "Never use a list as a default", text: "Defaults are created **once**, when the function is defined. A list default is shared by every call and keeps growing. Use `None` and create the list inside." },
      { type: "code", lang: "python", code: py`def add_tag_buggy(tag, tags=[]):
    tags.append(tag)
    return tags

print(add_tag_buggy("smoke"))
print(add_tag_buggy("regression"))   # surprise: still contains "smoke"

def add_tag(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags

print(add_tag("smoke"))
print(add_tag("regression"))` },
      { type: "code", lang: "text", caption: "Output", code: py`['smoke']
['smoke', 'regression']
['smoke']
['regression']` },
      { type: "callout", tone: "interview", title: "A favourite interview question", text: "“What's wrong with `def f(x=[])`?” Explain that defaults are evaluated once at definition time, then show the `None` fix." },
    ],
    keyPoints: [
      "Positional: matched by order. Keyword: matched by name.",
      "Defaults make parameters optional; they come after required ones.",
      "Use None, not [] or {}, as a default for mutable values.",
    ],
    practice: [
      { task: "Write `build_url(path, host=\"localhost\", port=8080, secure=False)` that returns a URL such as `http://localhost:8080/login` (use `https` when secure). Print calls for `\"/login\"`, then `\"/api\"` with `host=\"qa.example.com\", port=443, secure=True`.", lang: "python",
        solution: py`def build_url(path, host="localhost", port=8080, secure=False):
    scheme = "https" if secure else "http"
    return f"{scheme}://{host}:{port}{path}"

print(build_url("/login"))
print(build_url("/api", host="qa.example.com", port=443, secure=True))`,
        output: py`http://localhost:8080/login
https://qa.example.com:443/api` },
      { task: "Fix the bug: `def collect(item, bucket=[])` should return a list containing only the items from **that** call. Show that two calls with `\"a\"` and `\"b\"` print `['a']` and `['b']`.", lang: "python",
        starter: py`def collect(item, bucket=[]):
    bucket.append(item)
    return bucket

print(collect("a"))
print(collect("b"))
`,
        solution: py`def collect(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket

print(collect("a"))
print(collect("b"))`,
        output: py`['a']
['b']` },
    ],
    quiz: [
      { q: "Which definition is valid?", options: ["def f(a=1, b):", "def f(a, b=1):", "def f(=1 a, b):", "def f(a b):"], answer: 1, why: "Parameters with defaults must follow parameters without them." },
      { q: "`def run(env=\"qa\", retries=0)`: which call sets only retries?", options: ["run(3)", "run(retries=3)", "run(, 3)", "run(env=3)"], answer: 1, why: "A keyword argument targets a parameter by name; run(3) would set env." },
    ],
  },

  /* ───────────── Return and scope ───────────── */
  {
    slug: "return-values-and-scope",
    title: "Return values and scope",
    minutes: 13,
    objectives: [
      "Send results back with return, including several values",
      "Tell the difference between printing and returning",
      "Explain local and global scope",
    ],
    blocks: [
      { type: "p", text: "So far our functions **printed** things. More often you want a function to **calculate** something and hand the answer back, so the caller can store it, compare it or assert on it. That's what `return` does." },
      { type: "code", lang: "python", code: py`def pass_rate(passed, total):
    return passed / total * 100

rate = pass_rate(47, 50)
print(f"Pass rate: {rate:.1f}%")
if rate < 95:
    print("Below the release threshold")` },
      { type: "list", items: [
        "`return` ends the function immediately and sends the value back.",
        "A function without `return` (or with a bare `return`) gives back `None`.",
        "You can return any type, and several values at once.",
      ] },
      { type: "h", text: "print vs return" },
      { type: "code", lang: "python", code: py`def add_print(a, b):
    print(a + b)

def add_return(a, b):
    return a + b

x = add_print(2, 3)     # shows 5, but x is None
y = add_return(2, 3)    # shows nothing, y is 5
print("x =", x)
print("y =", y)` },
      { type: "code", lang: "text", caption: "Output", code: py`5
x = None
y = 5` },
      { type: "callout", tone: "tip", title: "Return, don't print", text: "Tests can't assert on something that was only printed. Make functions return values and let the caller decide what to print." },
      { type: "h", text: "Returning several values" },
      { type: "code", lang: "python", code: py`def summarise(results):
    passed = results.count("PASS")
    failed = results.count("FAIL")
    return passed, failed

p, f = summarise(["PASS", "FAIL", "PASS", "PASS"])
print(f"{p} passed, {f} failed")` },
      { type: "h", text: "Early return" },
      { type: "p", text: "Returning as soon as you know the answer keeps code flat and readable, much like guard clauses in validation logic." },
      { type: "code", lang: "python", code: py`def validate_username(name):
    if not name:
        return "Username is required"
    if len(name) < 3:
        return "Username is too short"
    if " " in name:
        return "Username cannot contain spaces"
    return "OK"

for candidate in ["", "ab", "qa user", "qa_user"]:
    print(repr(candidate), "→", validate_username(candidate))` },
      { type: "code", lang: "text", caption: "Output", code: py`'' → Username is required
'ab' → Username is too short
'qa user' → Username cannot contain spaces
'qa_user' → OK` },
      { type: "h", text: "Scope: where a variable lives" },
      { type: "p", text: "Variables created **inside** a function are **local**: they exist only while it runs and are invisible outside. Variables created at the top level are **global**: functions can read them." },
      { type: "code", lang: "python", code: py`BASE_URL = "https://qa.example.com"     # global (read-only by convention)

def endpoint(path):
    full = BASE_URL + path                 # full is local
    return full

print(endpoint("/health"))
# print(full)  would raise NameError: full only existed inside endpoint()` },
      { type: "p", text: "Assigning to a name inside a function creates a **new local variable**, even if a global with the same name exists. The `global` keyword can change that, but shared mutable state makes tests flaky and order-dependent. Pass values in and return them out instead." },
      { type: "code", lang: "python", code: py`count = 0

def increment_local():
    count = 99          # a different, local "count"
    return count

increment_local()
print(count)            # still 0` },
    ],
    keyPoints: [
      "return sends a value back and ends the function; no return means None.",
      "Return values instead of printing so callers (and tests) can use them.",
      "return a, b gives back several values that unpack into variables.",
      "Local variables live only inside their function; avoid modifying globals.",
    ],
    practice: [
      { task: "Write `celsius_to_fahrenheit(c)` returning `c * 9 / 5 + 32`. Print the result for 0, 37 and 100, one per line.", lang: "python",
        solution: py`def celsius_to_fahrenheit(c):
    return c * 9 / 5 + 32

for c in [0, 37, 100]:
    print(celsius_to_fahrenheit(c))`,
        output: py`32.0
98.6
212.0` },
      { task: "Write `min_max_avg(times)` that returns the minimum, maximum and average of a list (remember `min()`, `max()` and `sum()` from the Lists lesson). For `[420, 380, 515, 290]`, print `min=290 max=515 avg=401.25`.", lang: "python",
        hint: "Return all three separated by commas, then unpack them into three variables.",
        solution: py`def min_max_avg(times):
    return min(times), max(times), sum(times) / len(times)

lo, hi, avg = min_max_avg([420, 380, 515, 290])
print(f"min={lo} max={hi} avg={avg}")`,
        output: "min=290 max=515 avg=401.25" },
      { task: "Write `password_strength(pwd)` using early returns: `Weak` if shorter than 8, `Medium` if it has no digit, otherwise `Strong`. Print the result for `\"abc\"`, `\"abcdefgh\"` and `\"abcdefg1\"`.", lang: "python",
        solution: py`def password_strength(pwd):
    if len(pwd) < 8:
        return "Weak"
    has_digit = False
    for ch in pwd:
        if ch.isdigit():
            has_digit = True
            break
    if not has_digit:
        return "Medium"
    return "Strong"

for p in ["abc", "abcdefgh", "abcdefg1"]:
    print(password_strength(p))`,
        output: py`Weak
Medium
Strong` },
    ],
    quiz: [
      { q: "What does a function with no return statement give back?", options: ["0", "\"\"", "None", "An error"], answer: 2, why: "Python returns None by default." },
      { q: "`def f(): x = 5` then `f(); print(x)` at top level, with no global x. What happens?", options: ["Prints 5", "Prints None", "NameError", "Prints 0"], answer: 2, why: "x was local to f and no longer exists outside it." },
      { q: "What does `return a, b` actually return?", options: ["Only a", "A tuple (a, b)", "A list [a, b]", "An error"], answer: 1, why: "Comma-separated values form a tuple, which you can unpack." },
    ],
  },

  /* ───────────── *args / **kwargs ───────────── */
  {
    slug: "args-and-kwargs",
    title: "*args and **kwargs",
    minutes: 11,
    objectives: [
      "Accept any number of positional arguments with *args",
      "Accept any number of keyword arguments with **kwargs",
      "Unpack lists and dicts into a function call",
    ],
    blocks: [
      { type: "p", text: "Some functions can't know in advance how many values they'll get: a logger that takes any number of messages, or a helper that forwards extra options to a browser driver. Python handles this with `*` and `**`." },
      { type: "h", text: "*args: any number of positional values" },
      { type: "p", text: "A parameter starting with `*` collects all remaining positional arguments into a **tuple**. The name `args` is only a convention." },
      { type: "code", lang: "python", code: py`def total_duration(*durations):
    print("Received:", durations)
    return sum(durations)

print(total_duration(1.2, 0.8))
print(total_duration(3, 4, 5, 6))
print(total_duration())` },
      { type: "code", lang: "text", caption: "Output", code: py`Received: (1.2, 0.8)
2.0
Received: (3, 4, 5, 6)
18
Received: ()
0` },
      { type: "h", text: "**kwargs: any number of named values" },
      { type: "p", text: "A parameter starting with `**` collects extra keyword arguments into a **dictionary** of name → value." },
      { type: "code", lang: "python", code: py`def build_request(method, url, **options):
    print(method, url)
    for key, value in options.items():
        print(f"  {key} = {value}")

build_request("GET", "/users", timeout=10, verify=False)
build_request("POST", "/login", headers="json")` },
      { type: "code", lang: "text", caption: "Output", code: py`GET /users
  timeout = 10
  verify = False
POST /login
  headers = json` },
      { type: "h", text: "Parameter order" },
      { type: "p", text: "When you combine them, the order is fixed: regular parameters → `*args` → keyword-only parameters → `**kwargs`." },
      { type: "code", lang: "python", code: py`def log(level, *messages, sep=" | ", **context):
    line = sep.join(messages)
    extra = ", ".join(f"{k}={v}" for k, v in context.items())
    print(f"[{level}] {line} ({extra})")

log("INFO", "Login page opened", "Form visible", user="qa_user", env="staging")` },
      { type: "h", text: "Unpacking into a call" },
      { type: "p", text: "The same symbols work in reverse: `*` spreads a list into positional arguments and `**` spreads a dict into keyword arguments. This is how test data rows get fed into functions." },
      { type: "code", lang: "python", code: py`def login(username, password, remember=False):
    print(f"login({username!r}, {password!r}, remember={remember})")

row = ["qa_user", "Secret#1"]
config = {"username": "admin", "password": "Admin#2", "remember": True}

login(*row)
login(**config)` },
      { type: "code", lang: "text", caption: "Output", code: py`login('qa_user', 'Secret#1', remember=False)
login('admin', 'Admin#2', remember=True)` },
      { type: "callout", tone: "interview", title: "Where you'll see this", text: "Decorators, pytest fixtures and wrapper functions use `*args, **kwargs` to pass everything through unchanged. You'll rely on that in the Decorators lesson." },
    ],
    keyPoints: [
      "*args collects extra positional arguments into a tuple.",
      "**kwargs collects extra keyword arguments into a dict.",
      "Order: normal, *args, keyword-only, **kwargs.",
      "*list and **dict unpack values into a call.",
    ],
    practice: [
      { task: "Write `average(*numbers)` that returns the average, or `0` if no numbers are given. Print `average(80, 90, 100)` and `average()`.", lang: "python",
        solution: py`def average(*numbers):
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)

print(average(80, 90, 100))
print(average())`,
        output: py`90.0
0` },
      { task: "Write `describe_env(name, **settings)` that prints the name, then each setting as `- key: value` in the order given. Call it with `\"staging\", browser=\"chrome\", retries=2, headless=True`.", lang: "python",
        solution: py`def describe_env(name, **settings):
    print(name)
    for key, value in settings.items():
        print(f"- {key}: {value}")

describe_env("staging", browser="chrome", retries=2, headless=True)`,
        output: py`staging
- browser: chrome
- retries: 2
- headless: True` },
    ],
    quiz: [
      { q: "Inside `def f(*args)`, what type is `args`?", options: ["list", "tuple", "dict", "set"], answer: 1, why: "*args always collects into a tuple." },
      { q: "Given `d = {\"a\": 1, \"b\": 2}`, what does `f(**d)` do?", options: ["Passes one dict", "Calls f(a=1, b=2)", "Calls f(1, 2) by position", "Raises an error"], answer: 1, why: "** unpacks a dict into keyword arguments." },
    ],
  },

  /* ───────────── lambda, map, filter ───────────── */
  {
    slug: "lambda-map-and-filter",
    title: "lambda, map and filter",
    minutes: 12,
    objectives: [
      "Write small anonymous functions with lambda",
      "Transform and select items with map and filter",
      "Sort data with a key function, and know when a comprehension is clearer",
    ],
    blocks: [
      { type: "p", text: "Functions are values in Python: you can store them in variables and pass them to other functions. A **lambda** is a one-expression function with no name, handy for those short, throwaway cases." },
      { type: "code", lang: "python", code: py`def square(x):
    return x * x

square_l = lambda x: x * x      # same thing, one line

print(square(4), square_l(4))` },
      { type: "list", items: [
        "Syntax: `lambda parameters: expression`. The expression's value is returned automatically.",
        "Only one expression: no statements, loops or multiple lines.",
        "If you'd give it a name, use `def` instead. Lambdas shine when passed directly to another function.",
      ] },
      { type: "h", text: "Sorting with a key" },
      { type: "p", text: "The most common real use: telling `sorted()` what to sort by." },
      { type: "code", lang: "python", code: py`tests = [("test_checkout", 4.2), ("test_login", 1.1), ("test_search", 2.7)]

by_duration = sorted(tests, key=lambda t: t[1])
print(by_duration)

slowest_first = sorted(tests, key=lambda t: t[1], reverse=True)
print(slowest_first[0])` },
      { type: "code", lang: "text", caption: "Output", code: py`[('test_login', 1.1), ('test_search', 2.7), ('test_checkout', 4.2)]
('test_checkout', 4.2)` },
      { type: "h", text: "map(): transform every item" },
      { type: "code", lang: "python", code: py`raw_prices = ["₹499", "₹1,299", "₹89"]
prices = list(map(lambda p: int(p.replace("₹", "").replace(",", "")), raw_prices))
print(prices)
print(list(map(str.upper, ["pass", "fail"])))` },
      { type: "h", text: "filter(): keep matching items" },
      { type: "code", lang: "python", code: py`status_codes = [200, 404, 201, 500, 302, 503]
errors = list(filter(lambda c: c >= 400, status_codes))
print(errors)` },
      { type: "callout", tone: "tip", title: "map and filter return lazy iterators", text: "Wrap them in `list()` to see or reuse the values. Printing `map(...)` directly just shows `<map object at …>`." },
      { type: "h", text: "Comprehensions: often the clearer choice" },
      { type: "p", text: "Many Python developers prefer the list comprehensions you met in the Lists lesson over `map`/`filter` with a lambda. They do the same job and read more like English:" },
      { type: "code", lang: "python", code: py`status_codes = [200, 404, 201, 500, 302, 503]
print([c for c in status_codes if c >= 400])          # like filter
print([c // 100 for c in status_codes])               # like map` },
      { type: "code", lang: "text", caption: "Output", code: py`[404, 500, 503]
[2, 4, 2, 5, 3, 5]` },
    ],
    keyPoints: [
      "lambda args: expression creates a small anonymous function.",
      "sorted(data, key=lambda ...) sorts by any field.",
      "map transforms every item; filter keeps items that match. Wrap both in list().",
      "List comprehensions are often clearer than map/filter with lambdas.",
    ],
    practice: [
      { task: "Sort these users by age, youngest first, and print the names only: `[(\"Asha\", 31), (\"Ben\", 24), (\"Chen\", 28)]` → `['Ben', 'Chen', 'Asha']`.", lang: "python",
        solution: py`users = [("Asha", 31), ("Ben", 24), ("Chen", 28)]
by_age = sorted(users, key=lambda u: u[1])
print([name for name, age in by_age])`,
        output: "['Ben', 'Chen', 'Asha']" },
      { task: "Use `filter` and a lambda to keep only test names that start with `test_` from `[\"test_login\", \"helper_db\", \"test_cart\", \"setup\"]`, then print the list.", lang: "python",
        solution: py`names = ["test_login", "helper_db", "test_cart", "setup"]
print(list(filter(lambda n: n.startswith("test_"), names)))`,
        output: "['test_login', 'test_cart']" },
      { task: "Use `map` to convert response times in seconds `[0.42, 1.5, 0.087]` to whole milliseconds and print the list.", lang: "python",
        hint: "Multiply by 1000 and use round().",
        solution: py`seconds = [0.42, 1.5, 0.087]
print(list(map(lambda s: round(s * 1000), seconds)))`,
        output: "[420, 1500, 87]" },
    ],
    quiz: [
      { q: "What does `(lambda a, b: a * b)(3, 4)` evaluate to?", options: ["7", "12", "34", "A lambda object"], answer: 1, why: "The lambda is called immediately with 3 and 4." },
      { q: "What does `print(map(str, [1, 2]))` show?", options: ["['1', '2']", "<map object at …>", "1 2", "An error"], answer: 1, why: "map returns a lazy iterator; wrap it in list() to see the values." },
    ],
  },
];

import type { Lesson } from "../types";

const py = String.raw;

export const pythonErrorsFiles: Lesson[] = [
  /* ───────────── Exceptions ───────────── */
  {
    slug: "exceptions-and-try-except",
    title: "Exceptions and try/except",
    minutes: 15,
    objectives: [
      "Read a traceback and name the common exception types",
      "Handle errors with try / except / else / finally",
      "Raise your own exceptions, including custom ones",
    ],
    blocks: [
      { type: "p", text: "When Python hits a problem it can't continue from, it **raises an exception**. If nothing handles it, the program stops and prints a **traceback**. Testers read tracebacks every day, both from their own scripts and from the application under test." },
      { type: "code", lang: "text", caption: "A traceback, read bottom-up", code: py`Traceback (most recent call last):
  File "main.py", line 3, in <module>
    print(prices["laptop"])
          ~~~~~~^^^^^^^^^^
KeyError: 'laptop'` },
      { type: "list", items: [
        "**Last line first**: the exception type (`KeyError`) and its message (`'laptop'`).",
        "The lines above show **where**: file, line number and the code itself.",
        "In longer tracebacks, the deepest call is at the bottom; your own code is usually the first line you recognise.",
      ] },
      { type: "table", head: ["Exception", "Typical cause"], rows: [
        ["`ValueError`", "Right type, bad content: `int(\"abc\")`"],
        ["`TypeError`", "Wrong type: `\"5\" + 5`"],
        ["`KeyError`", "Missing dictionary key"],
        ["`IndexError`", "List index out of range"],
        ["`AttributeError`", "Method or attribute doesn't exist: `None.click()`"],
        ["`NameError`", "Variable not defined (often a typo)"],
        ["`ZeroDivisionError`", "Dividing by zero"],
        ["`FileNotFoundError`", "Opening a file that isn't there"],
      ] },
      { type: "h", text: "try / except" },
      { type: "p", text: "Put risky code in `try`. If it raises, Python jumps to the matching `except` instead of crashing." },
      { type: "code", lang: "python", code: py`for raw in ["42", "4.5", "abc"]:
    try:
        value = int(raw)
        print("Parsed", value)
    except ValueError as e:
        print(f"Could not parse {raw!r}: {e}")` },
      { type: "code", lang: "text", caption: "Output", code: py`Parsed 42
Could not parse '4.5': invalid literal for int() with base 10: '4.5'
Could not parse 'abc': invalid literal for int() with base 10: 'abc'` },
      { type: "h", text: "Several except blocks, else and finally" },
      { type: "code", lang: "python", code: py`def ratio(passed, total):
    try:
        result = passed / total
    except ZeroDivisionError:
        print("  no tests ran")
    except TypeError:
        print("  numbers expected")
    else:
        print(f"  pass rate {result:.0%}")     # only when no exception
    finally:
        print("  report closed")               # always runs

for args in [(9, 10), (0, 0), ("9", 10)]:
    print(args)
    ratio(*args)` },
      { type: "code", lang: "text", caption: "Output", code: py`(9, 10)
  pass rate 90%
  report closed
(0, 0)
  no tests ran
  report closed
('9', 10)
  numbers expected
  report closed` },
      { type: "table", head: ["Block", "Runs when…"], rows: [
        ["`try`", "Always, until something raises"],
        ["`except X`", "An exception of type X (or a subclass) was raised"],
        ["`else`", "The try block finished without an exception"],
        ["`finally`", "Always, even after return or an unhandled error. Use it for clean-up like closing the browser"],
      ] },
      { type: "callout", tone: "warn", title: "Don't swallow everything", text: "A bare `except:` or `except Exception: pass` hides real bugs, including in your test code. Catch the specific exceptions you expect, and let the rest fail loudly." },
      { type: "h", text: "Raising exceptions" },
      { type: "p", text: "Use `raise` when your code detects a problem it shouldn't hide, such as invalid input to a helper function." },
      { type: "code", lang: "python", code: py`def set_timeout(seconds):
    if seconds <= 0:
        raise ValueError(f"timeout must be positive, got {seconds}")
    return seconds

try:
    set_timeout(-5)
except ValueError as e:
    print("Rejected:", e)` },
      { type: "h", text: "Custom exceptions" },
      { type: "p", text: "Frameworks define their own exception types so failures are easy to recognise and catch. Create one by inheriting from `Exception`; you'll learn inheritance properly in the OOP module." },
      { type: "code", lang: "python", code: py`class ElementNotFoundError(Exception):
    pass

def find(page, locator):
    if locator not in page:
        raise ElementNotFoundError(f"No element matches {locator!r}")
    return page[locator]

page = {"#login": "<button>", "#email": "<input>"}
try:
    find(page, "#password")
except ElementNotFoundError as e:
    print(type(e).__name__, "-", e)` },
      { type: "code", lang: "text", caption: "Output", code: "ElementNotFoundError - No element matches '#password'" },
      { type: "callout", tone: "interview", title: "Where testers meet this", text: "Selenium raises `NoSuchElementException` and `TimeoutException`; pytest's `assert` raises `AssertionError`; `requests` raises `ConnectionError`. Knowing the hierarchy lets you write precise retries and clear failure messages." },
    ],
    keyPoints: [
      "Read tracebacks bottom-up: type and message first, then location.",
      "try / except handles specific errors; else runs on success; finally always runs.",
      "Never silence all exceptions. Catch what you expect.",
      "raise signals a problem; subclass Exception for custom errors.",
    ],
    practice: [
      { task: "Write `safe_int(text, default=0)` that returns `int(text)`, or the default when conversion fails. Print the results for `\"12\"`, `\"x\"` and `\"7\"` with default 0, on one line: `12 0 7`.", lang: "python",
        solution: py`def safe_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default

print(safe_int("12"), safe_int("x"), safe_int("7"))`,
        output: "12 0 7" },
      { task: "Read the field `\"email\"` from `user = {\"name\": \"Asha\"}`. Catch the KeyError and print `Missing field: email`.", lang: "python",
        solution: py`user = {"name": "Asha"}
try:
    print(user["email"])
except KeyError as e:
    print("Missing field:", e.args[0])`,
        output: "Missing field: email" },
      { task: "Write `check_status(code)` that raises `AssertionError(\"Expected 200, got 404\")` when code isn't 200. Call it with 200 and 404 inside try/except, printing `OK` or the error message.", lang: "python",
        solution: py`def check_status(code):
    if code != 200:
        raise AssertionError(f"Expected 200, got {code}")

for code in [200, 404]:
    try:
        check_status(code)
        print("OK")
    except AssertionError as e:
        print(e)`,
        output: py`OK
Expected 200, got 404` },
    ],
    quiz: [
      { q: "Which block runs only when the try block raised nothing?", options: ["except", "else", "finally", "raise"], answer: 1, why: "else runs after a successful try; finally runs always." },
      { q: "`[1, 2, 3][5]` raises…", options: ["KeyError", "ValueError", "IndexError", "TypeError"], answer: 2, why: "The list index is out of range." },
      { q: "Why is `except Exception: pass` dangerous in tests?", options: ["It's slow", "It hides real failures", "It's a syntax error", "It only works in Python 2"], answer: 1, why: "Any error, including the bug you're looking for, is silently ignored." },
    ],
  },

  /* ───────────── Files ───────────── */
  {
    slug: "reading-and-writing-files",
    title: "Reading and writing files",
    minutes: 13,
    objectives: [
      "Open files with with open(...) in read, write and append modes",
      "Read whole files, lines, and loop line by line",
      "Use pathlib to build paths and check that files exist",
    ],
    blocks: [
      { type: "p", text: "Test automation is full of files: test data, configuration, logs, reports, screenshots. Python's built-in `open()` reads and writes them." },
      { type: "callout", tone: "tip", title: "Files in this editor", text: "Code here runs in your browser, in a private in-memory file system. Files you create exist only on this page. That's why each example writes a file before reading it." },
      { type: "h", text: "Writing" },
      { type: "code", lang: "python", code: py`with open("results.txt", "w") as f:
    f.write("test_login,PASS\n")
    f.write("test_cart,FAIL\n")

with open("results.txt", "a") as f:          # append to the end
    f.write("test_search,PASS\n")

with open("results.txt") as f:               # "r" (read) is the default
    print(f.read())` },
      { type: "code", lang: "text", caption: "Output", code: py`test_login,PASS
test_cart,FAIL
test_search,PASS` },
      { type: "table", head: ["Mode", "Meaning"], rows: [
        ["`\"r\"`", "Read (default). Error if the file doesn't exist"],
        ["`\"w\"`", "Write. Creates the file or **empties** an existing one"],
        ["`\"a\"`", "Append. Adds to the end, creating the file if needed"],
        ["`\"x\"`", "Create. Error if the file already exists"],
        ["add `\"b\"`", "Binary, e.g. `\"rb\"` for images and PDFs"],
      ] },
      { type: "callout", tone: "warn", title: "Why with?", text: "`with` closes the file automatically, even if an exception happens inside the block. Unclosed files can lose data that hasn't been written yet. Always open files with `with`." },
      { type: "h", text: "Reading line by line" },
      { type: "code", lang: "python", code: py`with open("users.txt", "w") as f:
    f.write("qa_user\nadmin\n\nguest\n")

with open("users.txt") as f:
    for line in f:                  # memory-friendly, even for huge logs
        name = line.strip()         # remove the trailing newline
        if not name:
            continue                # skip blank lines
        print("User:", name)

with open("users.txt") as f:
    print(f.read().splitlines())` },
      { type: "code", lang: "text", caption: "Output", code: py`User: qa_user
User: admin
User: guest
['qa_user', 'admin', '', 'guest']` },
      { type: "h", text: "Scanning a log file" },
      { type: "code", lang: "python", code: py`log = """2026-12-01 10:00:01 INFO  Server started
2026-12-01 10:00:05 ERROR Payment gateway timeout
2026-12-01 10:00:09 INFO  Order placed
2026-12-01 10:00:12 ERROR Inventory service 503
"""
with open("app.log", "w") as f:
    f.write(log)

errors = []
with open("app.log") as f:
    for number, line in enumerate(f, start=1):
        if " ERROR " in line:
            errors.append((number, line.split("ERROR")[1].strip()))

print(f"{len(errors)} errors")
for number, message in errors:
    print(f"  line {number}: {message}")` },
      { type: "code", lang: "text", caption: "Output", code: py`2 errors
  line 2: Payment gateway timeout
  line 4: Inventory service 503` },
      { type: "h", text: "Paths with pathlib" },
      { type: "p", text: "Hard-coding `\"data/users.csv\"` breaks between Windows and macOS and depends on where the command was run. `pathlib.Path` builds paths safely and has handy shortcuts." },
      { type: "code", lang: "python", code: py`from pathlib import Path

reports = Path("reports")
reports.mkdir(exist_ok=True)              # create the folder if needed
summary = reports / "summary.txt"         # / joins path parts
summary.write_text("42 passed, 1 failed\n")

print(summary)
print(summary.exists(), summary.suffix, summary.name)
print(summary.read_text().strip())
print(Path("missing.json").exists())` },
      { type: "code", lang: "text", caption: "Output", code: py`reports/summary.txt
True .txt summary.txt
42 passed, 1 failed
False` },
      { type: "callout", tone: "interview", title: "Project-relative paths", text: "In frameworks, build paths from the current file: `Path(__file__).parent / \"data\" / \"users.csv\"`. Then tests work no matter which folder you run them from." },
    ],
    keyPoints: [
      "Always use with open(...) so files are closed for you.",
      "\"w\" overwrites, \"a\" appends, \"r\" reads (the default).",
      "Loop over the file object to read line by line; strip() removes newlines.",
      "pathlib.Path joins with /, checks exists() and reads or writes text in one call.",
    ],
    practice: [
      { task: "Write three test names to `suite.txt` (one per line), then read the file back and print how many lines it has: `3`.", lang: "python",
        solution: py`with open("suite.txt", "w") as f:
    f.write("test_login\ntest_cart\ntest_search\n")

with open("suite.txt") as f:
    print(len(f.read().splitlines()))`,
        output: "3" },
      { task: "Try to open `config.ini`, which doesn't exist. Catch the error and print `config.ini not found, using defaults`.", lang: "python",
        solution: py`try:
    with open("config.ini") as f:
        print(f.read())
except FileNotFoundError:
    print("config.ini not found, using defaults")`,
        output: "config.ini not found, using defaults" },
      { task: "A log contains these lines: `PASS login`, `FAIL cart`, `PASS search`, `FAIL payment`. Write it to `run.log`, then read it and print the failed test names, comma-separated: `cart, payment`.", lang: "python",
        solution: py`with open("run.log", "w") as f:
    f.write("PASS login\nFAIL cart\nPASS search\nFAIL payment\n")

failed = []
with open("run.log") as f:
    for line in f:
        status, name = line.split()
        if status == "FAIL":
            failed.append(name)
print(", ".join(failed))`,
        output: "cart, payment" },
    ],
    quiz: [
      { q: "Which mode empties an existing file before writing?", options: ["\"r\"", "\"a\"", "\"w\"", "\"x\""], answer: 2, why: "\"w\" truncates the file; \"a\" appends." },
      { q: "What is the main benefit of `with open(...)`?", options: ["Faster reading", "The file is closed automatically", "It creates folders", "It reads JSON"], answer: 1, why: "The context manager closes the file even if an error occurs." },
      { q: "`Path(\"data\") / \"users.csv\"` produces…", options: ["A division error", "The path data/users.csv", "A string \"data/users.csv\" only on Windows", "None"], answer: 1, why: "pathlib overloads / to join path segments in an OS-safe way." },
    ],
  },

  /* ───────────── JSON / CSV ───────────── */
  {
    slug: "json-and-csv-test-data",
    title: "JSON and CSV test data",
    minutes: 14,
    objectives: [
      "Convert between Python objects and JSON with json.dumps / loads / dump / load",
      "Read and write CSV files with csv.DictReader and DictWriter",
      "Drive a test loop from an external data file",
    ],
    blocks: [
      { type: "p", text: "Keeping test data **outside** the code lets non-programmers edit it and lets one test run against many inputs. The two formats you'll meet most are **JSON** (APIs, config) and **CSV** (spreadsheets of test cases). Both are supported by Python's standard library." },
      { type: "h", text: "JSON ↔ Python" },
      { type: "table", head: ["JSON", "Python"], rows: [
        ["object `{}`", "dict"],
        ["array `[]`", "list"],
        ["string", "str"],
        ["number", "int / float"],
        ["`true` / `false`", "`True` / `False`"],
        ["`null`", "`None`"],
      ] },
      { type: "code", lang: "python", code: py`import json

payload = {"username": "qa_user", "remember": True, "roles": ["tester"], "manager": None}

text = json.dumps(payload)                 # Python → JSON string
print(text)

data = json.loads('{"id": 7, "active": false, "tags": ["smoke"]}')   # JSON string → Python
print(data["active"], type(data["tags"]))

print(json.dumps({"b": 1, "a": 2}, indent=2, sort_keys=True))` },
      { type: "code", lang: "text", caption: "Output", code: py`{"username": "qa_user", "remember": true, "roles": ["tester"], "manager": null}
False <class 'list'>
{
  "a": 2,
  "b": 1
}` },
      { type: "p", text: "The `s` in `dumps`/`loads` means **string**. Without it, `json.dump(obj, file)` and `json.load(file)` work directly with files." },
      { type: "code", lang: "python", code: py`import json

config = {"base_url": "https://qa.example.com", "timeout": 30, "browsers": ["chrome", "firefox"]}
with open("config.json", "w") as f:
    json.dump(config, f, indent=2)

with open("config.json") as f:
    loaded = json.load(f)

print(loaded["base_url"])
print(loaded == config)` },
      { type: "callout", tone: "warn", title: "JSON is stricter than Python", text: "Keys and strings need **double quotes**, there are no trailing commas, and no comments. `json.loads(\"{'a': 1}\")` raises `json.JSONDecodeError`. A good negative test for any API is to send malformed JSON and check the error handling." },
      { type: "h", text: "CSV: rows of test cases" },
      { type: "code", lang: "python", code: py`import csv

rows = [
    {"username": "qa_user", "password": "Valid#1", "expected": "success"},
    {"username": "qa_user", "password": "wrong",   "expected": "error"},
    {"username": "",        "password": "Valid#1", "expected": "error"},
]
with open("login_cases.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["username", "password", "expected"])
    writer.writeheader()
    writer.writerows(rows)

with open("login_cases.csv") as f:
    print(f.read())` },
      { type: "code", lang: "text", caption: "Output", code: py`username,password,expected
qa_user,Valid#1,success
qa_user,wrong,error
,Valid#1,error` },
      { type: "p", text: "`csv.DictReader` turns each row into a dict keyed by the header. Every value comes back as a **string**, so convert numbers yourself." },
      { type: "code", lang: "python", code: py`import csv

with open("cases.csv", "w", newline="") as f:
    f.write("item,qty,price\nkeyboard,1,2499\nmouse,2,799\n")

total = 0
with open("cases.csv", newline="") as f:
    for row in csv.DictReader(f):
        total += int(row["qty"]) * float(row["price"])
        print(row)
print("Cart total:", total)` },
      { type: "code", lang: "text", caption: "Output", code: py`{'item': 'keyboard', 'qty': '1', 'price': '2499'}
{'item': 'mouse', 'qty': '2', 'price': '799'}
Cart total: 4097.0` },
      { type: "h", text: "Putting it together: a data-driven check" },
      { type: "code", lang: "python", code: py`import csv

def fake_login(username, password):
    """Stand-in for the real app: one valid account."""
    if username == "qa_user" and password == "Valid#1":
        return "success"
    return "error"

with open("cases.csv", "w", newline="") as f:
    f.write("username,password,expected\nqa_user,Valid#1,success\nqa_user,wrong,error\nadmin,Valid#1,success\n")

with open("cases.csv", newline="") as f:
    for i, case in enumerate(csv.DictReader(f), start=1):
        actual = fake_login(case["username"], case["password"])
        status = "PASS" if actual == case["expected"] else "FAIL"
        print(f"case {i}: {status} (expected {case['expected']}, got {actual})")` },
      { type: "code", lang: "text", caption: "Output", code: py`case 1: PASS (expected success, got success)
case 2: PASS (expected error, got error)
case 3: FAIL (expected success, got error)` },
      { type: "callout", tone: "interview", title: "That third row is a data bug", text: "The test is fine; the data expects `admin` to log in with a password that isn't theirs. When a data-driven test fails, check the data as well as the app." },
    ],
    keyPoints: [
      "json.dumps / loads work with strings; json.dump / load work with files.",
      "JSON true/false/null become True/False/None.",
      "csv.DictReader gives one dict per row; values are always strings.",
      "Open CSV files with newline=\"\" to avoid blank lines on Windows.",
      "External data files make tests data-driven and easy to extend.",
    ],
    practice: [
      { task: "Parse this API response string and print the name of the second product: `'{\"products\": [{\"name\": \"Keyboard\"}, {\"name\": \"Mouse\"}]}'` → `Mouse`.", lang: "python",
        solution: py`import json

body = '{"products": [{"name": "Keyboard"}, {"name": "Mouse"}]}'
data = json.loads(body)
print(data["products"][1]["name"])`,
        output: "Mouse" },
      { task: "Check whether `'{\"a\": 1,}'` is valid JSON. Catch `json.JSONDecodeError` and print `Invalid JSON`; otherwise print `Valid JSON`.", lang: "python",
        solution: py`import json

try:
    json.loads('{"a": 1,}')
    print("Valid JSON")
except json.JSONDecodeError:
    print("Invalid JSON")`,
        output: "Invalid JSON" },
      { task: "Write a CSV with columns `test,duration` and rows `login,1.2`, `cart,3.5`, `search,0.9`. Read it back with DictReader and print the slowest test: `cart 3.5`.", lang: "python",
        solution: py`import csv

with open("timings.csv", "w", newline="") as f:
    f.write("test,duration\nlogin,1.2\ncart,3.5\nsearch,0.9\n")

slowest = None
with open("timings.csv", newline="") as f:
    for row in csv.DictReader(f):
        d = float(row["duration"])
        if slowest is None or d > slowest[1]:
            slowest = (row["test"], d)
print(slowest[0], slowest[1])`,
        output: "cart 3.5" },
    ],
    quiz: [
      { q: "What does `json.loads('null')` return?", options: ["\"null\"", "None", "0", "An error"], answer: 1, why: "JSON null maps to Python None." },
      { q: "Which function writes a Python object to an open file as JSON?", options: ["json.dumps", "json.dump", "json.write", "json.save"], answer: 1, why: "dump writes to a file; dumps returns a string." },
      { q: "csv.DictReader returns `qty` as…", options: ["int", "float", "str", "Whatever type fits"], answer: 2, why: "CSV has no types; every value is read as a string." },
    ],
  },
];

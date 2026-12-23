import type { Lesson } from "../types";

const py = String.raw;

/** The very first pages: what Python is, and the syntax rules every later lesson relies on. */
export const pythonIntro: Lesson[] = [
  {
    slug: "what-is-python-and-why-testers-use-it",
    title: "What is Python and why testers use it",
    minutes: 7,
    objectives: [
      "Explain what Python is in one sentence",
      "List the features that make it popular for test automation",
      "Know what you'll be able to build by the end of this course",
    ],
    blocks: [
      { type: "p", text: "**Python** is a general-purpose programming language that reads almost like English. You write instructions in a text file, and the **Python interpreter** runs them line by line. There's no separate compile step, so you can write a line, run it and see the result in seconds, which makes it one of the friendliest first languages." },
      { type: "h", text: "A short history" },
      { type: "p", text: "Guido van Rossum started Python in the late 1980s and released it in 1991, aiming for a language that was easy to read and quick to write. Python 3, released in 2008, cleaned up the language and is the only version in use today. Everything in this course is Python 3." },
      { type: "h", text: "Features that matter to a tester" },
      { type: "table", head: ["Feature", "What it means", "Why testers care"], rows: [
        ["Readable syntax", "Indentation instead of braces, plain-word operators (`and`, `or`, `not`)", "Test code is read far more often than it's written"],
        ["Interpreted", "Run code immediately, no compile step", "Fast feedback while you build a test"],
        ["Dynamically typed", "No need to declare `int` or `String` before a variable", "Less boilerplate for quick scripts and test data"],
        ["Huge standard library", "Files, JSON, CSV, dates, regex and more built in", "Read test data and parse responses with no extra installs"],
        ["Rich ecosystem", "pytest, Selenium, Playwright, requests, Appium clients", "One language for UI, API, mobile and data checks"],
        ["Cross-platform", "Same code on Windows, macOS and Linux", "Runs locally and in CI containers unchanged"],
      ] },
      { type: "h", text: "Where Python shows up in QA" },
      { type: "list", items: [
        "**Unit and API tests** with pytest and the `requests` library.",
        "**Browser automation** with Selenium or Playwright for Python.",
        "**Mobile automation** with the Appium Python client.",
        "**Test data and utilities:** generating users, cleaning CSV files, comparing exports.",
        "**AI and data testing:** evaluating model outputs, most AI tooling is Python-first.",
      ] },
      { type: "h", text: "Python vs Java at a glance" },
      { type: "code", lang: "python", code: py`print("Hello, tester!")` },
      { type: "code", lang: "text", caption: "Output", code: "Hello, tester!" },
      { type: "p", text: "The same program in Java needs a class, a `main` method, braces and a semicolon. Neither language is “better”: Java is common in large enterprise Selenium frameworks; Python is common for API, data and modern automation. Learn one well first; the second comes much faster." },
      { type: "callout", tone: "tip", title: "Every example here runs in your browser", text: "Code blocks marked **editable** have a **Run** button. Change the code and run it again: breaking things on purpose is one of the fastest ways to learn." },
    ],
    keyPoints: [
      "Python is an interpreted, readable, general-purpose language; Python 3 is the version to learn.",
      "Its standard library and ecosystem (pytest, requests, Selenium, Playwright) cover most test automation.",
      "Learn one language properly before adding a second.",
    ],
    quiz: [
      { q: "Python code is run by…", options: ["A compiler that produces an .exe first", "The Python interpreter, line by line", "The web browser only", "The operating system directly"], answer: 1, why: "Python is interpreted; there's no separate compile step for you to run." },
      { q: "Which version of Python should you learn today?", options: ["Python 2", "Python 3", "Either; they're identical", "Python 1"], answer: 1, why: "Python 2 reached end of life in 2020." },
    ],
  },
  {
    slug: "python-syntax-indentation-comments-and-keywords",
    title: "Python syntax: indentation, comments and keywords",
    minutes: 9,
    objectives: [
      "Use indentation correctly to group code",
      "Write single-line comments and docstrings",
      "Recognise Python's reserved keywords and case sensitivity",
    ],
    blocks: [
      { type: "p", text: "**Syntax** is the set of grammar rules for writing code. Python's rules are few, but it enforces them strictly. Learn these four now and every later lesson will make sense." },
      { type: "h", text: "1. One statement per line" },
      { type: "p", text: "Each line is usually one instruction. No semicolon is needed at the end. A very long line can be split inside brackets `( )`, `[ ]` or `{ }`." },
      { type: "code", lang: "python", code: py`suite = "Checkout"
tests = 12
browsers = [
    "chrome",
    "firefox",
]
print(suite, tests, browsers)` },
      { type: "code", lang: "text", caption: "Output", code: "Checkout 12 ['chrome', 'firefox']" },
      { type: "h", text: "2. Indentation groups code" },
      { type: "p", text: "Other languages use braces `{ }` to show which lines belong together. Python uses **indentation**: the lines inside an `if`, a loop or a function are indented, by convention **4 spaces**. The line before the block ends with a colon `:`." },
      { type: "code", lang: "python", code: py`status = 200
if status == 200:
    print("Request passed")      # inside the if
    print("Checking body next")  # still inside
print("Done")                    # back outside: always runs` },
      { type: "code", lang: "text", caption: "Output", code: py`Request passed
Checking body next
Done` },
      { type: "callout", tone: "warn", title: "IndentationError", text: "Mixing indentation levels, or forgetting to indent after a colon, stops the program with `IndentationError`. Let your editor insert 4 spaces when you press Tab and never mix tabs and spaces." },
      { type: "h", text: "3. Comments explain why" },
      { type: "p", text: "Anything after `#` on a line is a **comment**: Python ignores it. Use comments to explain *why* something is done, not *what* (the code already says what). A string in triple quotes as the first line of a function is a **docstring**, the function's built-in documentation." },
      { type: "code", lang: "python", code: py`# Retry twice because the payment sandbox is slow on Mondays
retries = 2

def login(user):
    """Log the given user in and return True on success."""
    return user == "qa_user"

print(login("qa_user"))  # True` },
      { type: "code", lang: "text", caption: "Output", code: "True" },
      { type: "h", text: "4. Case sensitivity and keywords" },
      { type: "p", text: "Python is **case-sensitive**: `status`, `Status` and `STATUS` are three different names. Some words are **keywords**, reserved by the language, so you can't use them as variable names:" },
      { type: "code", lang: "text", code: "False   None    True    and     as      assert  async   await\nbreak   class   continue def    del     elif    else    except\nfinally for     from    global  if      import  in      is\nlambda  nonlocal not    or      pass    raise   return  try\nwhile   with    yield" },
      { type: "p", text: "You'll meet most of them in this course. Testers use `assert` constantly: it checks a condition and stops with an `AssertionError` when it's false." },
      { type: "code", lang: "python", code: py`actual = "Dashboard"
assert actual == "Dashboard", "wrong page title"
print("assertion passed")` },
      { type: "code", lang: "text", caption: "Output", code: "assertion passed" },
      { type: "callout", tone: "tip", title: "pass: the empty placeholder", text: "A block can't be empty. While you're sketching code, write `pass` inside it: `def test_checkout(): pass` is valid and does nothing." },
    ],
    keyPoints: [
      "One statement per line; no semicolons needed.",
      "Indentation (4 spaces) defines blocks; a colon starts a block.",
      "# starts a comment; triple-quoted strings document functions.",
      "Names are case-sensitive and keywords are reserved.",
    ],
    practice: [
      { task: "Fix the indentation so the program prints `Smoke suite` and then `Ready`, in that order.", lang: "python",
        starter: py`run_smoke = True
if run_smoke:
print("Smoke suite")
print("Ready")`,
        hint: "Only the first print belongs inside the if; indent it by 4 spaces.",
        solution: py`run_smoke = True
if run_smoke:
    print("Smoke suite")
print("Ready")`,
        output: py`Smoke suite
Ready` },
    ],
    quiz: [
      { q: "How does Python know which lines belong inside an if?", options: ["Curly braces", "Indentation", "Semicolons", "The word end"], answer: 1, why: "Indentation defines blocks in Python." },
      { q: "What does `pass` do inside a block?", options: ["Skips to the next loop", "Nothing: it's a placeholder for an empty block", "Ends the program", "Marks a test as passed"], answer: 1, why: "A block can't be empty; pass fills it and does nothing." },
      { q: "Can you name a variable `class`?", options: ["Yes", "No: it's a keyword", "Only inside functions", "Only in Python 2"], answer: 1, why: "Keywords are reserved by the language." },
    ],
  },
];

import type { Lesson } from "../types";

const py = String.raw;

/** Strings in depth: methods, formatting and escape characters. */
export const pythonStrings: Lesson[] = [
  {
    slug: "string-methods",
    title: "String methods",
    minutes: 12,
    objectives: [
      "Clean, search and test text with built-in string methods",
      "Split text into pieces and join pieces back together",
      "Remember that methods return new strings",
    ],
    blocks: [
      { type: "p", text: "A **method** is a function that belongs to a value; you call it with a dot: `text.upper()`. Strings come with dozens of methods. Testers use a handful of them every day to clean what a page or API returned before comparing it." },
      { type: "h", text: "Changing case and trimming" },
      { type: "code", lang: "python", code: py`shown = "  Order Placed  "
print(repr(shown.strip()))     # remove spaces at both ends
print(shown.strip().lower())   # order placed
print(shown.strip().upper())   # ORDER PLACED
print("checkout page".title()) # Checkout Page` },
      { type: "code", lang: "text", caption: "Output", code: py`'Order Placed'
order placed
ORDER PLACED
Checkout Page` },
      { type: "h", text: "Searching" },
      { type: "table", head: ["Method", "Answers", "Example → result"], rows: [
        ["`startswith(x)`", "Does it begin with x?", "`\"https://a\".startswith(\"https\")` → True"],
        ["`endswith(x)`", "Does it end with x?", "`\"report.pdf\".endswith(\".pdf\")` → True"],
        ["`find(x)`", "Position of x, or -1", "`\"a-b-c\".find(\"b\")` → 2"],
        ["`count(x)`", "How many times x appears", "`\"a-b-c\".count(\"-\")` → 2"],
        ["`isdigit()`", "Only digits?", "`\"2026\".isdigit()` → True"],
        ["`isalpha()`", "Only letters?", "`\"QA1\".isalpha()` → False"],
      ] },
      { type: "h", text: "Replacing, splitting and joining" },
      { type: "code", lang: "python", code: py`price = "₹1,299.50"
number = float(price.replace("₹", "").replace(",", ""))
print(number)

line = "login,PASS,820"
name, status, ms = line.split(",")
print(name, status, int(ms))

tags = ["smoke", "regression", "ui"]
print(" | ".join(tags))` },
      { type: "code", lang: "text", caption: "Output", code: py`1299.5
login PASS 820
smoke | regression | ui` },
      { type: "p", text: "`split()` with no argument splits on any run of whitespace and drops empty pieces, which is ideal for messy UI text. `join` is called on the **separator**, with the list as its argument." },
      { type: "callout", tone: "warn", title: "Strings never change in place", text: "Strings are **immutable**. `title.strip()` returns a **new** string; `title` itself is unchanged. Write `title = title.strip()` if you want to keep the cleaned version." },
      { type: "callout", tone: "interview", title: "Interview favourites", text: "Reverse a string: `s[::-1]`. Count vowels: `sum(1 for c in s.lower() if c in \"aeiou\")`. Check a palindrome: `clean == clean[::-1]` after lower-casing and removing spaces." },
    ],
    keyPoints: [
      "strip, lower and upper clean text before comparisons.",
      "startswith, endswith, find, count and isdigit answer questions about text.",
      "replace, split and join reshape text; join is called on the separator.",
      "Methods return new strings: assign the result to keep it.",
    ],
    practice: [
      { task: "The UI shows `\"  Total: 3 items  \"`. Print the number of items as an int by cleaning the text with string methods.", lang: "python",
        starter: py`shown = "  Total: 3 items  "
`,
        hint: "strip(), then split() into words; the number is the second word.",
        solution: py`shown = "  Total: 3 items  "
words = shown.strip().split()
print(int(words[1]))`,
        output: "3" },
    ],
    quiz: [
      { q: "`\"a,b,,c\".split(\",\")` gives…", options: ["['a', 'b', 'c']", "['a', 'b', '', 'c']", "['a,b,,c']", "An error"], answer: 1, why: "Splitting on an explicit separator keeps empty pieces." },
      { q: "After `t = \" x \"` and `t.strip()`, what is t?", options: ["\"x\"", "\" x \"", "None", "\"\""], answer: 1, why: "strip() returns a new string; t is unchanged unless you reassign it." },
      { q: "`\"-\".join([\"a\", \"b\", \"c\"])` is…", options: ["a-b-c", "-a-b-c-", "['a-b-c']", "abc-"], answer: 0, why: "join puts the separator between items." },
    ],
  },
  {
    slug: "string-formatting-and-escape-characters",
    title: "String formatting and escape characters",
    minutes: 10,
    objectives: [
      "Format numbers, padding and alignment with f-strings",
      "Use escape characters such as \\n, \\t and \\\"",
      "Know when to use raw and multi-line strings",
    ],
    blocks: [
      { type: "p", text: "You met f-strings in *Input and output*. This lesson goes further: controlling decimals, widths and alignment, which is exactly what you need to print readable test reports and logs." },
      { type: "h", text: "Format specifiers" },
      { type: "p", text: "After the value inside `{ }`, add a colon and a **format spec**:" },
      { type: "code", lang: "python", code: py`ms = 1234.5678
rate = 0.875
count = 7
print(f"{ms:.2f} ms")        # 2 decimal places
print(f"{rate:.1%}")         # as a percentage
print(f"{count:03d}")        # pad with zeros to width 3
print(f"{1500000:,}")        # thousands separators` },
      { type: "code", lang: "text", caption: "Output", code: py`1234.57 ms
87.5%
007
1,500,000` },
      { type: "h", text: "Aligning columns" },
      { type: "code", lang: "python", code: py`results = [("login", "PASS", 820), ("checkout", "FAIL", 2400)]
for name, status, ms in results:
    print(f"{name:<10}|{status:^6}|{ms:>6}")` },
      { type: "code", lang: "text", caption: "Output", code: py`login     | PASS |   820
checkout  | FAIL |  2400` },
      { type: "p", text: "`<` aligns left, `^` centres and `>` aligns right, inside the given width. In Python 3.8+ `f\"{value=}\"` prints the name and value together, which is great for quick debugging: `f\"{status=}\"` → `status='PASS'`." },
      { type: "h", text: "Escape characters" },
      { type: "p", text: "A backslash inside a string starts an **escape sequence**: a way to write characters you can't type directly." },
      { type: "table", head: ["Escape", "Means"], rows: [
        ["`\\n`", "New line"],
        ["`\\t`", "Tab"],
        ["`\\\\`", "One backslash"],
        ["`\\\"` and `\\'`", "A quote that doesn't end the string"],
      ] },
      { type: "code", lang: "python", code: py`print("Step 1\nStep 2")
print("name\tstatus")
print("She said \"done\"")` },
      { type: "code", lang: "text", caption: "Output", code: "Step 1\nStep 2\nname\tstatus\nShe said \"done\"" },
      { type: "h", text: "Raw strings and multi-line strings" },
      { type: "p", text: "Prefix a string with `r` to switch escapes off. Use raw strings for Windows paths and regular expressions, where backslashes are common. Triple quotes keep line breaks, which suits request bodies and SQL." },
      { type: "code", lang: "python", code: py`path = r"C:\reports\new_run"
print(path)
query = """SELECT id, status
FROM orders
WHERE status = 'FAILED'"""
print(query.count("\n") + 1, "lines")` },
      { type: "code", lang: "text", caption: "Output", code: "C:\\reports\\new_run\n3 lines" },
      { type: "callout", tone: "tip", title: "Older styles you'll still see", text: "`\"{} of {}\".format(3, 5)` and `\"%d of %d\" % (3, 5)` both give `3 of 5`. They work, and old frameworks use them, but prefer f-strings in new code." },
    ],
    keyPoints: [
      "Format specs: .2f for decimals, % for percentages, 03d for zero padding, , for thousands.",
      "< ^ > align text inside a width; great for report columns.",
      "\\n, \\t, \\\\ and \\\" are escapes; r\"...\" turns escapes off.",
      "Triple quotes keep line breaks.",
    ],
    practice: [
      { task: "Print `Pass rate: 92.31%` from `passed = 12` and `total = 13` using one f-string.", lang: "python",
        solution: py`passed = 12
total = 13
print(f"Pass rate: {passed / total:.2%}")`,
        output: "Pass rate: 92.31%" },
    ],
    quiz: [
      { q: "`f\"{3.14159:.2f}\"` gives…", options: ["3.14", "3.1", "3.14159", "3"], answer: 0, why: ".2f rounds to two decimal places." },
      { q: "What does `print(\"a\\tb\")` show?", options: ["a\\tb", "a, then a tab, then b", "atb", "An error"], answer: 1, why: "\\t is the tab escape." },
      { q: "Why use `r\"C:\\new\\test\"`?", options: ["It's faster", "So \\n and \\t aren't treated as escapes", "To make it read-only", "To encrypt the path"], answer: 1, why: "Raw strings keep backslashes as typed." },
    ],
  },
];

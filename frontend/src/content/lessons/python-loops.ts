import type { Lesson } from "../types";

const py = String.raw;

export const pythonLoops: Lesson[] = [
  /* ───────────── for loops and range ───────────── */
  {
    slug: "for-loops-and-range",
    title: "for loops and range",
    minutes: 13,
    objectives: [
      "Repeat work with a for loop instead of copying lines",
      "Generate number sequences with range(start, stop, step)",
      "Build running totals and counters inside a loop",
    ],
    blocks: [
      { type: "p", text: "Suppose you need to try logging in with five different usernames. You could write five nearly identical blocks, or write the steps **once** and let a loop repeat them. A `for` loop takes each item from a sequence, one at a time, and runs the indented block for it." },
      { type: "code", lang: "python", code: py`browsers = ["chrome", "firefox", "edge"]
for browser in browsers:
    print("Running smoke suite on", browser)
print("All browsers done")` },
      { type: "code", lang: "text", caption: "Output", code: py`Running smoke suite on chrome
Running smoke suite on firefox
Running smoke suite on edge
All browsers done` },
      { type: "list", items: [
        "`browser` is the **loop variable**. Python assigns the next item to it on every pass (an **iteration**).",
        "The colon and 4-space indentation work exactly like `if` blocks.",
        "The unindented line after the loop runs once, after every iteration has finished.",
      ] },
      { type: "h", text: "range(): loops over numbers" },
      { type: "p", text: "`range()` produces a sequence of whole numbers without you having to type them. It **stops before** the stop value, the same way slicing does." },
      { type: "table", head: ["Call", "Produces", "Use it for"], rows: [
        ["`range(5)`", "0, 1, 2, 3, 4", "Repeat something 5 times"],
        ["`range(1, 6)`", "1, 2, 3, 4, 5", "Counting from 1"],
        ["`range(0, 20, 5)`", "0, 5, 10, 15", "Steps, e.g. every 5th record"],
        ["`range(5, 0, -1)`", "5, 4, 3, 2, 1", "Counting down"],
      ] },
      { type: "code", lang: "python", code: py`for attempt in range(1, 4):
    print(f"Attempt {attempt} of 3")

for n in range(10, 0, -3):
    print(n, end=" ")
print()` },
      { type: "code", lang: "text", caption: "Output", code: py`Attempt 1 of 3
Attempt 2 of 3
Attempt 3 of 3
10 7 4 1` },
      { type: "h", text: "Accumulators: totals and counters" },
      { type: "p", text: "A very common pattern: create a variable **before** the loop, update it **inside**, use it **after**." },
      { type: "code", lang: "python", code: py`response_times = [320, 1450, 610, 2200, 480]
total = 0
slow = 0
for ms in response_times:
    total += ms
    if ms > 1000:
        slow += 1
print(f"Average: {total / len(response_times):.0f} ms")
print(f"Slow requests: {slow}")` },
      { type: "code", lang: "text", caption: "Output", code: py`Average: 1012 ms
Slow requests: 2` },
      { type: "h", text: "Index and value together: enumerate()" },
      { type: "code", lang: "python", code: py`steps = ["Open login page", "Enter credentials", "Click Sign in"]
for number, step in enumerate(steps, start=1):
    print(f"Step {number}: {step}")` },
      { type: "callout", tone: "tip", title: "Underscore for unused variables", text: "When you only need repetition, name the loop variable `_`: `for _ in range(3): refresh_page()`. It tells readers the value isn't used." },
      { type: "callout", tone: "interview", title: "Data-driven testing", text: "Running the same test steps over a list of inputs is **data-driven testing**. pytest's `@pytest.mark.parametrize` and TestNG's `@DataProvider` are just well-organised versions of this loop." },
    ],
    keyPoints: [
      "for item in sequence: runs the block once per item.",
      "range(start, stop, step) stops before stop.",
      "Accumulator pattern: initialise before, update inside, use after.",
      "enumerate() gives you the position and the value together.",
    ],
    practice: [
      { task: "Print the 7 times table from 7 × 1 to 7 × 10, in the form `7 x 1 = 7`.", lang: "python",
        solution: py`for i in range(1, 11):
    print(f"7 x {i} = {7 * i}")`,
        output: py`7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70` },
      { task: "Given test results `[\"PASS\", \"FAIL\", \"PASS\", \"PASS\", \"SKIP\", \"FAIL\"]`, count each outcome and print `PASS: 3, FAIL: 2, SKIP: 1`.", lang: "python",
        starter: py`results = ["PASS", "FAIL", "PASS", "PASS", "SKIP", "FAIL"]
`,
        hint: "Make three counters set to 0, loop over results, and use if/elif to add 1 to the right one.",
        solution: py`results = ["PASS", "FAIL", "PASS", "PASS", "SKIP", "FAIL"]
passed = failed = skipped = 0
for r in results:
    if r == "PASS":
        passed += 1
    elif r == "FAIL":
        failed += 1
    else:
        skipped += 1
print(f"PASS: {passed}, FAIL: {failed}, SKIP: {skipped}")`,
        output: "PASS: 3, FAIL: 2, SKIP: 1" },
      { task: "Add up all the even numbers from 1 to 100 and print the total.", lang: "python",
        hint: "range(2, 101, 2) gives only even numbers.",
        solution: py`total = 0
for n in range(2, 101, 2):
    total += n
print(total)`,
        output: "2550" },
    ],
    quiz: [
      { q: "What numbers does `range(2, 8, 2)` produce?", options: ["2, 4, 6, 8", "2, 4, 6", "2, 8", "0, 2, 4, 6"], answer: 1, why: "It starts at 2, steps by 2, and stops before 8." },
      { q: "How many times does the body of `for _ in range(4):` run?", options: ["3", "4", "5", "It never stops"], answer: 1, why: "range(4) yields 0, 1, 2, 3: four values." },
      { q: "Where should a running total be set to 0?", options: ["Inside the loop", "Before the loop", "After the loop", "In the range() call"], answer: 1, why: "Setting it inside the loop would reset it on every iteration." },
    ],
  },

  /* ───────────── Looping over strings ───────────── */
  {
    slug: "looping-over-strings",
    title: "Looping over strings",
    minutes: 12,
    objectives: [
      "Walk through a string one character at a time",
      "Count, filter and build new strings inside a loop",
      "Use string methods to check each character",
    ],
    blocks: [
      { type: "p", text: "A string is a sequence of characters, so `for` can walk through it just like a list. This is the basis of many classic interview programs: reverse a string, count vowels, find duplicates." },
      { type: "code", lang: "python", code: py`for ch in "QA":
    print(ch)` },
      { type: "h", text: "Counting characters" },
      { type: "code", lang: "python", code: py`text = "Automation Testing"
vowels = 0
for ch in text.lower():
    if ch in "aeiou":
        vowels += 1
print("Vowels:", vowels)` },
      { type: "code", lang: "text", caption: "Output", code: "Vowels: 8" },
      { type: "h", text: "Building a new string" },
      { type: "p", text: "Strings can't be changed in place, but you can build a new one by starting with `\"\"` and adding to it. Adding each character to the **front** reverses the text:" },
      { type: "code", lang: "python", code: py`word = "selenium"
reversed_word = ""
for ch in word:
    reversed_word = ch + reversed_word
print(reversed_word)
print(word[::-1])          # the slicing shortcut gives the same result` },
      { type: "code", lang: "text", caption: "Output", code: py`muineles
muineles` },
      { type: "callout", tone: "interview", title: "Know both answers", text: "Interviewers often ask you to reverse a string **without** slicing, to see that you understand loops. Show the loop first, then mention `[::-1]` as the idiomatic shortcut." },
      { type: "h", text: "Checking each character" },
      { type: "table", head: ["Method", "True when the character is…"], rows: [
        ["`ch.isdigit()`", "a digit 0–9"],
        ["`ch.isalpha()`", "a letter"],
        ["`ch.isupper()` / `ch.islower()`", "upper / lower case"],
        ["`ch.isspace()`", "a space, tab or newline"],
      ] },
      { type: "code", lang: "python", code: py`password = "Qa@2026test"
digits = letters = special = 0
for ch in password:
    if ch.isdigit():
        digits += 1
    elif ch.isalpha():
        letters += 1
    else:
        special += 1
print(f"letters={letters} digits={digits} special={special}")` },
      { type: "code", lang: "text", caption: "Output", code: "letters=6 digits=4 special=1" },
      { type: "h", text: "Position and character" },
      { type: "code", lang: "python", code: py`locator = "btn-login"
for i, ch in enumerate(locator):
    if ch == "-":
        print("Hyphen at index", i)` },
    ],
    keyPoints: [
      "for ch in text visits every character in order.",
      "Build new strings by starting from \"\" and adding pieces.",
      "isdigit(), isalpha(), isupper() and isspace() classify characters.",
      "enumerate() gives each character's index too.",
    ],
    practice: [
      { task: "Reverse the string `\"playwright\"` **using a loop** (no slicing) and print it.", lang: "python",
        starter: py`word = "playwright"
`,
        solution: py`word = "playwright"
result = ""
for ch in word:
    result = ch + result
print(result)`,
        output: "thgirwyalp" },
      { task: "Count the uppercase letters, lowercase letters and digits in `\"QA Arena 2026 Beta\"`. Print `Upper: 4, Lower: 7, Digits: 4`.", lang: "python",
        solution: py`text = "QA Arena 2026 Beta"
upper = lower = digits = 0
for ch in text:
    if ch.isupper():
        upper += 1
    elif ch.islower():
        lower += 1
    elif ch.isdigit():
        digits += 1
print(f"Upper: {upper}, Lower: {lower}, Digits: {digits}")`,
        output: "Upper: 4, Lower: 7, Digits: 4" },
      { task: "Remove every space from `\"  user name  with spaces \"` using a loop, then print the result inside square brackets.", lang: "python",
        hint: "Only add a character to the new string when it isn't a space.",
        solution: py`text = "  user name  with spaces "
result = ""
for ch in text:
    if ch != " ":
        result += ch
print(f"[{result}]")`,
        output: "[usernamewithspaces]" },
    ],
    quiz: [
      { q: "How many times does `for ch in \"test\":` loop?", options: ["1", "3", "4", "5"], answer: 2, why: "Once per character: t, e, s, t." },
      { q: "What does `\"7\".isdigit()` return?", options: ["True", "False", "7", "An error"], answer: 0, why: "\"7\" is a digit character." },
      { q: "Starting with `r = \"\"`, what does `r = ch + r` do for each character?", options: ["Copies the string", "Reverses the string", "Sorts it", "Removes duplicates"], answer: 1, why: "Each new character goes to the front, so the final string is reversed." },
    ],
  },

  /* ───────────── break, continue, else ───────────── */
  {
    slug: "break-continue-and-loop-else",
    title: "break, continue and loop else",
    minutes: 12,
    objectives: [
      "Exit a loop early with break",
      "Skip one iteration with continue",
      "Use a loop's else block to detect “not found”",
    ],
    blocks: [
      { type: "p", text: "Sometimes you don't need every iteration. Once you find the failing test you're looking for, keep searching? No. Two keywords change a loop's flow:" },
      { type: "table", head: ["Keyword", "Effect"], rows: [
        ["`break`", "Leave the loop immediately; continue with the code after it"],
        ["`continue`", "Skip the rest of this iteration and move to the next item"],
      ] },
      { type: "h", text: "break: stop at the first match" },
      { type: "code", lang: "python", code: py`statuses = [200, 200, 503, 200, 500]
for i, code in enumerate(statuses):
    if code >= 500:
        print(f"First server error at request {i}: {code}")
        break
    print(f"Request {i} OK")` },
      { type: "code", lang: "text", caption: "Output", code: py`Request 0 OK
Request 1 OK
First server error at request 2: 503` },
      { type: "h", text: "continue: skip what doesn't matter" },
      { type: "code", lang: "python", code: py`tests = ["test_login", "skip_payment", "test_logout", "skip_refund"]
for name in tests:
    if name.startswith("skip_"):
        continue
    print("Running", name)` },
      { type: "code", lang: "text", caption: "Output", code: py`Running test_login
Running test_logout` },
      { type: "h", text: "The loop else block" },
      { type: "p", text: "A `for` (or `while`) can have an `else`. It runs only if the loop finished **without hitting `break`**. Think of it as “no break happened”, perfect for search-and-report-not-found:" },
      { type: "code", lang: "python", code: py`menu_items = ["Home", "Orders", "Profile"]
target = "Settings"
for item in menu_items:
    if item == target:
        print("Found", target)
        break
else:
    print(target, "is missing from the menu")` },
      { type: "code", lang: "text", caption: "Output", code: "Settings is missing from the menu" },
      { type: "callout", tone: "warn", title: "Don't overuse them", text: "One `break` or `continue` makes intent clear. Several in one loop make it hard to follow. If that happens, an `if` around the main logic is often cleaner." },
      { type: "h", text: "Nested loops" },
      { type: "p", text: "A loop inside a loop runs the inner loop completely for **each** outer item. Testers use this to build combinations, such as every browser with every screen size. `break` only exits the **innermost** loop." },
      { type: "code", lang: "python", code: py`browsers = ["chrome", "firefox"]
sizes = ["mobile", "desktop"]
for b in browsers:
    for s in sizes:
        print(f"{b} @ {s}")` },
    ],
    keyPoints: [
      "break leaves the loop; continue jumps to the next iteration.",
      "Loop else runs only when no break happened.",
      "break exits only the innermost loop.",
      "Nested loops produce every combination of two lists.",
    ],
    practice: [
      { task: "Find the first number in `[7, 13, 22, 35, 40, 41]` that is divisible by 5 and print `First multiple of 5: 35`. Use `break`.", lang: "python",
        solution: py`numbers = [7, 13, 22, 35, 40, 41]
for n in numbers:
    if n % 5 == 0:
        print("First multiple of 5:", n)
        break`,
        output: "First multiple of 5: 35" },
      { task: "Print only the odd numbers from 1 to 10 on one line separated by spaces, using `continue` to skip even ones.", lang: "python",
        solution: py`for n in range(1, 11):
    if n % 2 == 0:
        continue
    print(n, end=" ")
print()`,
        output: "1 3 5 7 9" },
      { task: "Check whether `\"admin\"` appears in `users = [\"qa1\", \"dev2\", \"ops3\"]` using a loop with `else`. Print `admin found` or `admin not found`.", lang: "python",
        solution: py`users = ["qa1", "dev2", "ops3"]
for u in users:
    if u == "admin":
        print("admin found")
        break
else:
    print("admin not found")`,
        output: "admin not found" },
    ],
    quiz: [
      { q: "When does a for loop's `else` block run?", options: ["Always", "Only if break was hit", "Only if the loop finished without break", "Only if the list is empty"], answer: 2, why: "else means “the loop wasn't broken out of”." },
      { q: "What does `continue` do?", options: ["Exits the loop", "Skips to the next iteration", "Restarts the loop", "Pauses the program"], answer: 1, why: "The rest of the current iteration is skipped." },
      { q: "Inside nested loops, `break` exits…", options: ["Both loops", "Only the inner loop", "The whole program", "Only the outer loop"], answer: 1, why: "break affects the innermost loop that contains it." },
    ],
  },

  /* ───────────── while loops ───────────── */
  {
    slug: "while-loops",
    title: "while loops",
    minutes: 12,
    objectives: [
      "Repeat while a condition stays true",
      "Choose between for and while",
      "Avoid infinite loops and write retry/polling logic",
    ],
    blocks: [
      { type: "p", text: "A `for` loop repeats a **known number** of times, once per item. A `while` loop repeats **as long as a condition is true**, which is useful when you don't know in advance how many tries it will take." },
      { type: "code", lang: "python", code: py`count = 3
while count > 0:
    print("Countdown:", count)
    count -= 1
print("Go!")` },
      { type: "code", lang: "text", caption: "Output", code: py`Countdown: 3
Countdown: 2
Countdown: 1
Go!` },
      { type: "list", items: [
        "The condition is checked **before** each iteration. If it's false at the start, the body never runs.",
        "Something inside the body must eventually make the condition false. Here it's `count -= 1`.",
      ] },
      { type: "callout", tone: "warn", title: "Infinite loops", text: "Forget `count -= 1` and the condition stays true forever. In this lesson's editor the runner stops it after 8 seconds; in a real terminal press **Ctrl + C**. In test code, always give retry loops a maximum." },
      { type: "h", text: "Retry with a limit" },
      { type: "p", text: "Automation constantly waits for things: an element to appear, a job to finish, a flaky service to answer. A `while` loop with a maximum number of attempts is the core of every explicit wait:" },
      { type: "code", lang: "python", code: py`# Simulated job statuses returned by successive API polls
responses = ["QUEUED", "RUNNING", "RUNNING", "DONE"]

attempt = 0
max_attempts = 10
status = ""
while status != "DONE" and attempt < max_attempts:
    status = responses[attempt]
    attempt += 1
    print(f"Poll {attempt}: {status}")

if status == "DONE":
    print(f"Job finished after {attempt} polls")
else:
    print("Timed out waiting for the job")` },
      { type: "code", lang: "text", caption: "Output", code: py`Poll 1: QUEUED
Poll 2: RUNNING
Poll 3: RUNNING
Poll 4: DONE
Job finished after 4 polls` },
      { type: "h", text: "while True with break" },
      { type: "p", text: "When the exit condition is easiest to check in the middle of the loop, write `while True:` and `break` out. This is common for reading input until the user types a stop word:" },
      { type: "code", lang: "python", stdin: "login\ncheckout\ndone", code: py`tested = []
while True:
    feature = input("Feature tested (or 'done'): ")
    if feature == "done":
        break
    tested.append(feature)
print("Tested:", tested)` },
      { type: "code", lang: "text", caption: "Output", code: py`Feature tested (or 'done'): login
Feature tested (or 'done'): checkout
Feature tested (or 'done'): done
Tested: ['login', 'checkout']` },
      { type: "h", text: "Working with digits" },
      { type: "p", text: "`while` is the natural fit for digit problems: `n % 10` gives the last digit and `n // 10` removes it." },
      { type: "code", lang: "python", code: py`n = 4096
total = 0
while n > 0:
    total += n % 10
    n //= 10
print("Sum of digits:", total)` },
      { type: "table", head: ["Use…", "When…"], rows: [
        ["`for`", "You're going through a collection or a known range"],
        ["`while`", "You repeat until something happens: retries, polling, input, digit problems"],
      ] },
    ],
    keyPoints: [
      "while repeats as long as its condition is true.",
      "Something in the body must make the condition false.",
      "Always cap retry and polling loops with a maximum.",
      "while True + break suits exits that are checked mid-loop.",
    ],
    practice: [
      { task: "Reverse the digits of `n = 12345` using a while loop (no strings) and print `54321`.", lang: "python",
        hint: "Take the last digit with n % 10, add it to result * 10, then drop it with n //= 10.",
        solution: py`n = 12345
result = 0
while n > 0:
    result = result * 10 + n % 10
    n //= 10
print(result)`,
        output: "54321" },
      { task: "Count how many times you can halve 1000 (integer division by 2) before it drops below 1. Print `Halvings: 10`.", lang: "python",
        solution: py`n = 1000
halvings = 0
while n >= 1:
    n //= 2
    halvings += 1
print("Halvings:", halvings)`,
        output: "Halvings: 10" },
      { task: "Keep reading numbers with input() and add them up until the user types `0`, then print the total. The Input box holds `5`, `10`, `7` and `0`.", lang: "python", stdin: "5\n10\n7\n0",
        solution: py`total = 0
while True:
    n = int(input("Number (0 to stop): "))
    if n == 0:
        break
    total += n
print("Total:", total)`,
        output: py`Number (0 to stop): 5
Number (0 to stop): 10
Number (0 to stop): 7
Number (0 to stop): 0
Total: 22` },
    ],
    quiz: [
      { q: "`x = 10` then `while x < 5: print(x)`. How many times does print run?", options: ["0", "5", "10", "Forever"], answer: 0, why: "The condition is false on the first check, so the body never runs." },
      { q: "Which is the best fit for “retry clicking until the button is enabled, at most 5 times”?", options: ["for over a list", "while with a counter limit", "if/else", "A nested for"], answer: 1, why: "You repeat until a condition is met, with a cap to prevent an endless wait." },
      { q: "What is `4096 % 10`?", options: ["409", "6", "40", "0"], answer: 1, why: "The remainder after dividing by 10 is the last digit." },
    ],
  },

  /* ───────────── Practice ───────────── */
  {
    slug: "practice-loop-problems",
    title: "Practice: loop problems",
    minutes: 25,
    objectives: [
      "Solve the loop programs most often asked in QA coding rounds",
      "Choose between for, while, break and continue for each problem",
    ],
    blocks: [
      { type: "p", text: "These are the programs interviewers ask testers again and again. Try each one before revealing the solution, and test it with more than one input: edge cases like 0, 1 or an empty string are where bugs hide." },
      { type: "callout", tone: "tip", title: "Work like a tester", text: "After your solution matches, change the input. Does your palindrome check handle `\"Madam\"` with a capital? Does your prime check handle 1 and 2? Write down what you'd test first." },
    ],
    keyPoints: [
      "Most interview programs are a loop plus a counter, a flag or a new string.",
      "Test with edge values: 0, 1, empty strings, mixed case.",
      "Explain your approach out loud before coding. Interviewers grade the thinking too.",
    ],
    practice: [
      { task: "**Palindrome.** Check whether `\"Racecar\"` reads the same backwards, ignoring case. Print `Palindrome` or `Not a palindrome`.", lang: "python",
        solution: py`word = "Racecar"
w = word.lower()
reversed_w = ""
for ch in w:
    reversed_w = ch + reversed_w
print("Palindrome" if w == reversed_w else "Not a palindrome")`,
        output: "Palindrome" },
      { task: "**Prime check.** Print whether `n = 29` is prime. A prime is greater than 1 and divisible only by 1 and itself.", lang: "python",
        hint: "Try divisors from 2 up to n - 1 (or up to the square root). If any divides evenly, it's not prime: use break and loop else.",
        solution: py`n = 29
if n < 2:
    print(n, "is not prime")
else:
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            print(n, "is not prime")
            break
    else:
        print(n, "is prime")`,
        output: "29 is prime" },
      { task: "**Fibonacci.** Print the first 10 Fibonacci numbers on one line: `0 1 1 2 3 5 8 13 21 34`.", lang: "python",
        solution: py`a, b = 0, 1
for _ in range(10):
    print(a, end=" ")
    a, b = b, a + b
print()`,
        output: "0 1 1 2 3 5 8 13 21 34" },
      { task: "**Factorial.** Print the factorial of 6 (6 × 5 × 4 × 3 × 2 × 1).", lang: "python",
        solution: py`n = 6
result = 1
for i in range(2, n + 1):
    result *= i
print(f"{n}! = {result}")`,
        output: "6! = 720" },
      { task: "**Armstrong number.** A 3-digit number is an Armstrong number if the sum of the cubes of its digits equals the number (153 = 1³ + 5³ + 3³). Print every Armstrong number from 100 to 999 on one line.", lang: "python",
        solution: py`for n in range(100, 1000):
    total = 0
    temp = n
    while temp > 0:
        total += (temp % 10) ** 3
        temp //= 10
    if total == n:
        print(n, end=" ")
print()`,
        output: "153 370 371 407" },
      { task: "**Star pattern.** Print a right-angled triangle of 4 rows: `*`, `* *`, `* * *`, `* * * *`.", lang: "python",
        solution: py`for row in range(1, 5):
    print(" ".join("*" * row))`,
        output: py`*
* *
* * *
* * * *` },
      { task: "**FizzBuzz.** For 1 to 15, print `Fizz` for multiples of 3, `Buzz` for multiples of 5, `FizzBuzz` for both, otherwise the number. One value per line.", lang: "python",
        hint: "Check the “both” case (divisible by 15) first.",
        solution: py`for n in range(1, 16):
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)`,
        output: py`1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz` },
    ],
    quiz: [
      { q: "In FizzBuzz, why must the “divisible by 15” check come first?", options: ["It's faster", "Otherwise 15 would print Fizz and stop", "Python requires it", "It doesn't matter"], answer: 1, why: "Only the first true branch runs, and 15 % 3 == 0 would match earlier." },
      { q: "For a prime check, which inputs are the most important edge cases?", options: ["50 and 60", "0, 1 and 2", "97 and 99", "100 and 1000"], answer: 1, why: "0 and 1 aren't prime and 2 is the smallest prime. Those boundaries catch most bugs." },
    ],
  },
];

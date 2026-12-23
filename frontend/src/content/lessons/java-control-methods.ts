import type { Lesson } from "../types";
import { applySplits } from "../split";
import { javaSplits } from "../splits/java";

const java = String.raw;

const javaControlMethodsRaw: Lesson[] = [
  /* ───────────── if / switch ───────────── */
  {
    slug: "if-else-and-switch",
    title: "if, else and switch",
    minutes: 14,
    objectives: [
      "Branch with if, else if and else",
      "Use classic switch and the modern switch expression",
      "Avoid fall-through and dangling-else bugs",
    ],
    blocks: [
      { type: "p", text: "Java's `if` works like Python's, with two differences: the condition goes in **brackets**, and the block uses **curly braces** instead of indentation." },
      { type: "code", lang: "java", code: java`int responseMs = 1850;
String rating;
if (responseMs <= 500) {
    rating = "Fast";
} else if (responseMs <= 1000) {
    rating = "Acceptable";
} else if (responseMs <= 2000) {
    rating = "Slow";
} else {
    rating = "Unacceptable";
}
System.out.println(responseMs + " ms -> " + rating);` },
      { type: "code", lang: "text", caption: "Output", code: "1850 ms -> Slow" },
      { type: "callout", tone: "warn", title: "Always use braces", text: "Braces are optional for a single statement, but leaving them out causes real bugs: add a second line later and it runs **unconditionally**, despite the indentation. Most team style guides require braces every time." },
      { type: "code", lang: "java", caption: "The missing-braces bug", code: java`boolean loggedIn = false;
if (loggedIn)
    System.out.println("Showing dashboard");
    System.out.println("Loading user widgets");   // NOT part of the if!` },
      { type: "code", lang: "text", caption: "Output", code: "Loading user widgets" },
      { type: "h", text: "Classic switch" },
      { type: "p", text: "`switch` picks a branch by matching one value against constants. It works with `int`, `char`, `String` and enums. Each `case` needs a `break`; without one, execution **falls through** into the next case." },
      { type: "code", lang: "java", code: java`String browser = "firefox";
switch (browser) {
    case "chrome":
    case "edge":                       // two cases share one branch
        System.out.println("Chromium-based driver");
        break;
    case "firefox":
        System.out.println("GeckoDriver");
        break;
    default:
        System.out.println("Unsupported browser: " + browser);
}` },
      { type: "code", lang: "text", caption: "Output", code: "GeckoDriver" },
      { type: "code", lang: "java", caption: "Fall-through when break is forgotten", code: java`int priority = 2;
switch (priority) {
    case 1: System.out.println("P1");
    case 2: System.out.println("P2");
    case 3: System.out.println("P3");
    default: System.out.println("default");
}` },
      { type: "code", lang: "text", caption: "Output", code: java`P2
P3
default` },
      { type: "h", text: "Modern switch expressions (Java 14+)" },
      { type: "p", text: "The arrow form has **no fall-through**, can match several values per case, and can **return a value**. Prefer it in new code." },
      { type: "code", lang: "java", code: java`int status = 404;
String category = switch (status / 100) {
    case 2 -> "Success";
    case 3 -> "Redirect";
    case 4 -> "Client error";
    case 5 -> "Server error";
    default -> "Unknown";
};
System.out.println(status + " is a " + category);

String day = "SAT";
boolean weekend = switch (day) {
    case "SAT", "SUN" -> true;
    default -> false;
};
System.out.println("Weekend run? " + weekend);` },
      { type: "code", lang: "text", caption: "Output", code: java`404 is a Client error
Weekend run? true` },
      { type: "callout", tone: "interview", title: "if or switch?", text: "Use `switch` to choose by **one value** from fixed options (browser name, status code family, environment). Use `if` for **ranges** and combined conditions (`age >= 18 && hasId`). A classic switch can't test ranges." },
    ],
    keyPoints: [
      "if (condition) { … } else if (…) { … } else { … }",
      "Always use braces, even for one line.",
      "Classic switch needs break, or it falls through.",
      "Switch expressions (case X -> value) don't fall through and return a value.",
    ],
    practice: [
      { task: "Classify a number of affected users into a severity: 0 → `None`, 1–9 → `Low`, 10–99 → `Medium`, 100+ → `High`. Print `Severity: High` for 150.", lang: "java",
        solution: java`int users = 150;
String severity;
if (users == 0) {
    severity = "None";
} else if (users < 10) {
    severity = "Low";
} else if (users < 100) {
    severity = "Medium";
} else {
    severity = "High";
}
System.out.println("Severity: " + severity);`,
        output: "Severity: High" },
      { task: "Use a switch expression to map an environment name to a base URL: `qa` → `https://qa.example.com`, `staging` → `https://staging.example.com`, anything else → `http://localhost:8080`. Print it for `staging`.", lang: "java",
        solution: java`String env = "staging";
String baseUrl = switch (env) {
    case "qa" -> "https://qa.example.com";
    case "staging" -> "https://staging.example.com";
    default -> "http://localhost:8080";
};
System.out.println(baseUrl);`,
        output: "https://staging.example.com" },
      { task: "**Leap year.** Print whether 1900, 2000 and 2024 are leap years, one per line as `1900 false` etc. (Divisible by 4, except by 100, unless by 400.)", lang: "java",
        solution: java`int[] years = {1900, 2000, 2024};
for (int y : years) {
    boolean leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    System.out.println(y + " " + leap);
}`,
        output: java`1900 false
2000 true
2024 true` },
    ],
    quiz: [
      { q: "What happens in a classic switch when a case has no break?", options: ["Compile error", "Execution continues into the next case", "The switch exits", "default runs only"], answer: 1, why: "That's fall-through." },
      { q: "Which can a classic switch NOT do?", options: ["Match a String", "Match an enum", "Test a range like x > 10", "Share a branch between cases"], answer: 2, why: "Cases are constant values; ranges need if/else." },
    ],
  },

  /* ───────────── loops ───────────── */
  {
    slug: "for-while-and-do-while-loops",
    title: "for, while and do-while loops",
    minutes: 14,
    objectives: [
      "Write counting for loops and enhanced for-each loops",
      "Use while and do-while for condition-based repetition",
      "Choose the right loop and avoid off-by-one errors",
    ],
    blocks: [
      { type: "h", text: "The for loop" },
      { type: "p", text: "A Java `for` has three parts: **initialise; condition; update**. The condition is checked before every iteration." },
      { type: "code", lang: "java", code: java`for (int attempt = 1; attempt <= 3; attempt++) {
    System.out.println("Attempt " + attempt + " of 3");
}
for (int i = 10; i > 0; i -= 3) {
    System.out.print(i + " ");
}
System.out.println();` },
      { type: "code", lang: "text", caption: "Output", code: java`Attempt 1 of 3
Attempt 2 of 3
Attempt 3 of 3
10 7 4 1` },
      { type: "h", text: "Enhanced for (for-each)" },
      { type: "p", text: "When you just need every element of an array or collection, the for-each loop is shorter and can't go out of bounds." },
      { type: "code", lang: "java", code: java`String[] browsers = {"chrome", "firefox", "edge"};
for (String browser : browsers) {
    System.out.println("Running smoke suite on " + browser);
}

int[] responseTimes = {320, 1450, 610, 2200, 480};
int total = 0, slow = 0;
for (int ms : responseTimes) {
    total += ms;
    if (ms > 1000) slow++;
}
System.out.println("Average: " + total / responseTimes.length + " ms, slow: " + slow);` },
      { type: "code", lang: "text", caption: "Output", code: java`Running smoke suite on chrome
Running smoke suite on firefox
Running smoke suite on edge
Average: 1012 ms, slow: 2` },
      { type: "h", text: "while" },
      { type: "p", text: "Repeat **while a condition is true**: retries, polling, digit problems. Something inside must eventually make the condition false." },
      { type: "code", lang: "java", code: java`String[] polls = {"QUEUED", "RUNNING", "RUNNING", "DONE"};
int attempt = 0;
String status = "";
while (!status.equals("DONE") && attempt < 10) {
    status = polls[attempt];
    attempt++;
    System.out.println("Poll " + attempt + ": " + status);
}

int n = 4096, sum = 0;
while (n > 0) {
    sum += n % 10;      // last digit
    n /= 10;            // drop it
}
System.out.println("Digit sum: " + sum);` },
      { type: "code", lang: "text", caption: "Output", code: java`Poll 1: QUEUED
Poll 2: RUNNING
Poll 3: RUNNING
Poll 4: DONE
Digit sum: 19` },
      { type: "h", text: "do-while" },
      { type: "p", text: "The body runs **at least once**, because the condition is checked at the end. That's useful when you must act before you can check, such as reading input or sending a first request." },
      { type: "code", lang: "java", code: java`int count = 10;
do {
    System.out.println("Runs once even though count is " + count);
} while (count < 5);` },
      { type: "table", head: ["Loop", "Use when"], rows: [
        ["`for`", "You know how many times (counting, indexes)"],
        ["for-each", "Every element of an array or collection"],
        ["`while`", "Until something happens; may run zero times"],
        ["`do-while`", "Until something happens; must run at least once"],
      ] },
      { type: "callout", tone: "warn", title: "Off-by-one errors", text: "Array indexes run from `0` to `length - 1`. `for (int i = 0; i <= arr.length; i++)` goes one too far and throws `ArrayIndexOutOfBoundsException`. Use `<`, or a for-each loop." },
    ],
    keyPoints: [
      "for (init; condition; update) for counting.",
      "for (Type x : collection) visits every element safely.",
      "while checks first; do-while runs at least once.",
      "Watch boundaries: i < length, not <=.",
    ],
    practice: [
      { task: "Print the 7 times table from 7 x 1 to 7 x 10 as `7 x 1 = 7`.", lang: "java",
        solution: java`for (int i = 1; i <= 10; i++) {
    System.out.println("7 x " + i + " = " + 7 * i);
}`,
        output: java`7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70` },
      { task: "Reverse the digits of 12345 with a while loop and print `54321`.", lang: "java",
        solution: java`int n = 12345, reversed = 0;
while (n > 0) {
    reversed = reversed * 10 + n % 10;
    n /= 10;
}
System.out.println(reversed);`,
        output: "54321" },
      { task: "Count PASS, FAIL and SKIP in `{\"PASS\", \"FAIL\", \"PASS\", \"PASS\", \"SKIP\", \"FAIL\"}` with a for-each loop and print `PASS: 3, FAIL: 2, SKIP: 1`.", lang: "java",
        solution: java`String[] results = {"PASS", "FAIL", "PASS", "PASS", "SKIP", "FAIL"};
int pass = 0, fail = 0, skip = 0;
for (String r : results) {
    switch (r) {
        case "PASS" -> pass++;
        case "FAIL" -> fail++;
        default -> skip++;
    }
}
System.out.println("PASS: " + pass + ", FAIL: " + fail + ", SKIP: " + skip);`,
        output: "PASS: 3, FAIL: 2, SKIP: 1" },
    ],
    quiz: [
      { q: "How many times does `for (int i = 0; i < 5; i++)` run?", options: ["4", "5", "6", "Forever"], answer: 1, why: "i takes 0, 1, 2, 3, 4." },
      { q: "Which loop always runs its body at least once?", options: ["for", "while", "do-while", "for-each"], answer: 2, why: "do-while checks its condition after the body." },
    ],
  },

  /* ───────────── break / continue ───────────── */
  {
    slug: "break-and-continue",
    title: "break and continue",
    minutes: 10,
    objectives: [
      "Exit a loop early with break",
      "Skip an iteration with continue",
      "Break out of nested loops with a label",
    ],
    blocks: [
      { type: "code", lang: "java", code: java`int[] statuses = {200, 200, 503, 200, 500};
for (int i = 0; i < statuses.length; i++) {
    if (statuses[i] >= 500) {
        System.out.println("First server error at request " + i + ": " + statuses[i]);
        break;                       // stop searching
    }
    System.out.println("Request " + i + " OK");
}

String[] tests = {"test_login", "skip_payment", "test_logout"};
for (String t : tests) {
    if (t.startsWith("skip_")) {
        continue;                    // jump to the next test
    }
    System.out.println("Running " + t);
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Request 0 OK
Request 1 OK
First server error at request 2: 503
Running test_login
Running test_logout` },
      { type: "h", text: "Searching with a flag" },
      { type: "p", text: "Java has no loop-`else` like Python. To report “not found”, use a boolean flag:" },
      { type: "code", lang: "java", code: java`String[] menu = {"Home", "Orders", "Profile"};
String target = "Settings";
boolean found = false;
for (String item : menu) {
    if (item.equals(target)) {
        found = true;
        break;
    }
}
System.out.println(found ? target + " found" : target + " is missing from the menu");` },
      { type: "h", text: "Labelled break for nested loops" },
      { type: "p", text: "A plain `break` exits only the **innermost** loop. To leave both loops, label the outer one:" },
      { type: "code", lang: "java", code: java`String[][] grid = {
    {"ok", "ok", "ok"},
    {"ok", "ERROR", "ok"},
    {"ok", "ok", "ok"},
};
search:
for (int row = 0; row < grid.length; row++) {
    for (int col = 0; col < grid[row].length; col++) {
        if (grid[row][col].equals("ERROR")) {
            System.out.println("Error cell at row " + row + ", column " + col);
            break search;            // exits BOTH loops
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "Error cell at row 1, column 1" },
      { type: "callout", tone: "tip", title: "Keep it readable", text: "If a loop needs several breaks, continues or labels, moving it into a method that `return`s the answer is usually clearer. You'll learn methods in the next module." },
    ],
    keyPoints: [
      "break exits the loop; continue skips to the next iteration.",
      "Use a boolean flag to detect “not found”.",
      "A labelled break exits nested loops.",
    ],
    practice: [
      { task: "Print the odd numbers from 1 to 15 on one line, separated by spaces, using `continue` to skip the even ones.", lang: "java",
        solution: java`for (int i = 1; i <= 15; i++) {
    if (i % 2 == 0) continue;
    System.out.print(i + " ");
}
System.out.println();`,
        output: "1 3 5 7 9 11 13 15" },
      { task: "Find the first number in `{7, 13, 22, 35, 40}` divisible by 5 and print `First multiple of 5: 35`.", lang: "java",
        solution: java`int[] nums = {7, 13, 22, 35, 40};
for (int n : nums) {
    if (n % 5 == 0) {
        System.out.println("First multiple of 5: " + n);
        break;
    }
}`,
        output: "First multiple of 5: 35" },
    ],
    quiz: [
      { q: "Inside nested loops, a plain `break` exits…", options: ["All loops", "Only the innermost loop", "The method", "The program"], answer: 1, why: "Use a labelled break to exit outer loops." },
      { q: "What does `continue` do in a for loop?", options: ["Exits the loop", "Skips to the update step and the next iteration", "Restarts from i = 0", "Pauses"], answer: 1, why: "The rest of the body is skipped; the loop carries on." },
    ],
  },

  /* ───────────── Practice: number & pattern programs ───────────── */
  {
    slug: "practice-number-and-pattern-programs",
    title: "Practice: number and pattern programs",
    minutes: 30,
    objectives: [
      "Solve the number programs most often asked in QA coding rounds",
      "Print star and number patterns with nested loops",
    ],
    blocks: [
      { type: "p", text: "These programs come up again and again in tester interviews, often on paper or in a shared editor without an IDE. Try each one yourself before revealing the solution, then test it with edge values such as 0, 1 and negative numbers." },
      { type: "callout", tone: "tip", title: "Patterns: think in rows and columns", text: "For any pattern, the **outer loop** counts rows and the **inner loop** prints what goes on each row. Write down, for row *i*, how many spaces and how many stars it needs, then turn that into loop bounds." },
    ],
    keyPoints: [
      "Digits: n % 10 gives the last digit; n / 10 removes it.",
      "Prime checks only need divisors up to √n.",
      "Patterns: outer loop = rows, inner loops = spaces and symbols.",
      "Test edge cases: 0, 1, negative numbers, very large values.",
    ],
    practice: [
      { task: "**Prime check.** Print whether 29 is prime, as `29 is prime`.", lang: "java",
        solution: java`int n = 29;
boolean prime = n > 1;
for (int d = 2; (long) d * d <= n; d++) {
    if (n % d == 0) {
        prime = false;
        break;
    }
}
System.out.println(n + (prime ? " is prime" : " is not prime"));`,
        output: "29 is prime" },
      { task: "**Fibonacci.** Print the first 10 Fibonacci numbers on one line: `0 1 1 2 3 5 8 13 21 34`.", lang: "java",
        solution: java`int a = 0, b = 1;
for (int i = 0; i < 10; i++) {
    System.out.print(a + " ");
    int next = a + b;
    a = b;
    b = next;
}
System.out.println();`,
        output: "0 1 1 2 3 5 8 13 21 34" },
      { task: "**Factorial.** Print `10! = 3628800`. Use `long`, since factorials grow fast.", lang: "java",
        solution: java`int n = 10;
long fact = 1;
for (int i = 2; i <= n; i++) {
    fact *= i;
}
System.out.println(n + "! = " + fact);`,
        output: "10! = 3628800" },
      { task: "**Palindrome number.** Print whether 12321 reads the same backwards: `12321 is a palindrome`.", lang: "java",
        solution: java`int original = 12321, n = original, reversed = 0;
while (n > 0) {
    reversed = reversed * 10 + n % 10;
    n /= 10;
}
System.out.println(original + (original == reversed ? " is a palindrome" : " is not a palindrome"));`,
        output: "12321 is a palindrome" },
      { task: "**Armstrong numbers.** Print all 3-digit Armstrong numbers (sum of the cubes of the digits equals the number) on one line.", lang: "java",
        solution: java`for (int n = 100; n <= 999; n++) {
    int sum = 0, t = n;
    while (t > 0) {
        int d = t % 10;
        sum += d * d * d;
        t /= 10;
    }
    if (sum == n) System.out.print(n + " ");
}
System.out.println();`,
        output: "153 370 371 407" },
      { task: "**Swap without a third variable.** Swap `a = 10, b = 20` using only arithmetic and print `a=20 b=10`.", lang: "java",
        solution: java`int a = 10, b = 20;
a = a + b;
b = a - b;
a = a - b;
System.out.println("a=" + a + " b=" + b);`,
        output: "a=20 b=10" },
      { task: "**Right triangle.** Print 4 rows of stars: `*`, `* *`, `* * *`, `* * * *`.", lang: "java",
        solution: java`for (int row = 1; row <= 4; row++) {
    for (int col = 1; col <= row; col++) {
        System.out.print(col < row ? "* " : "*");
    }
    System.out.println();
}`,
        output: java`*
* *
* * *
* * * *` },
      { task: "**Pyramid.** Print a centred 4-row pyramid of stars (3 spaces then 1 star; 2 spaces then 3 stars; and so on).", lang: "java",
        hint: "Row i has (4 - i) spaces and (2 * i - 1) stars.",
        solution: java`int rows = 4;
for (int i = 1; i <= rows; i++) {
    System.out.print(" ".repeat(rows - i));
    System.out.println("*".repeat(2 * i - 1));
}`,
        output: java`   *
  ***
 *****
*******` },
      { task: "**Floyd's triangle.** Print 4 rows of consecutive numbers: `1`, `2 3`, `4 5 6`, `7 8 9 10`.", lang: "java",
        solution: java`int num = 1;
for (int row = 1; row <= 4; row++) {
    StringBuilder line = new StringBuilder();
    for (int col = 1; col <= row; col++) {
        line.append(num++).append(col < row ? " " : "");
    }
    System.out.println(line);
}`,
        output: java`1
2 3
4 5 6
7 8 9 10` },
    ],
    quiz: [
      { q: "Why check divisors only up to √n for a prime test?", options: ["Java requires it", "Any factor above √n pairs with one below it", "It's a guess", "To avoid overflow"], answer: 1, why: "If n = a × b with a ≤ b, then a ≤ √n, so you'd already have found it." },
      { q: "Factorial of 20 should be stored in…", options: ["int", "long", "short", "char"], answer: 1, why: "20! ≈ 2.4 × 10¹⁸ overflows int but fits in long." },
    ],
  },

  /* ───────────── Methods ───────────── */
  {
    slug: "writing-and-calling-methods",
    title: "Writing and calling methods",
    minutes: 12,
    objectives: [
      "Define static methods with parameters and a return type",
      "Call methods and use their return values",
      "Break a program into small, named, testable steps",
    ],
    blocks: [
      { type: "p", text: "A **method** is a named block of code you can call whenever you need it. It's Java's version of a Python function, but every method lives inside a class and declares the **type** it returns. Selenium page objects are mostly methods: `login()`, `search()`, `getErrorMessage()`." },
      { type: "code", lang: "java", code: java`public class Report {

    // modifiers  return type  name   parameters
    static        boolean      isSuccess(int statusCode) {
        return statusCode >= 200 && statusCode < 300;
    }

    static void printBanner(String title) {      // void: returns nothing
        System.out.println("=".repeat(20));
        System.out.println(" " + title);
        System.out.println("=".repeat(20));
    }

    static double passRate(int passed, int total) {
        if (total == 0) {
            return 0;                            // early return
        }
        return passed * 100.0 / total;
    }

    public static void main(String[] args) {
        printBanner("Nightly run");
        System.out.println(isSuccess(204));
        System.out.printf("Pass rate: %.1f%%%n", passRate(47, 50));
        System.out.println(passRate(0, 0));
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`====================
 Nightly run
====================
true
Pass rate: 94.0%
0.0` },
      { type: "h", text: "Anatomy of a method" },
      { type: "table", head: ["Part", "In the example", "Meaning"], rows: [
        ["Modifiers", "`static`", "Belongs to the class. Until the OOP module, mark your helper methods static so `main` can call them directly"],
        ["Return type", "`boolean`, `void`, `double`", "What the method gives back; `void` means nothing"],
        ["Name", "`isSuccess`", "camelCase verb; `is…`/`has…` for booleans"],
        ["Parameters", "`(int passed, int total)`", "Inputs, each with a type"],
        ["Body", "`{ … }`", "The code; must `return` a value of the declared type on every path"],
      ] },
      { type: "callout", tone: "warn", title: "missing return statement", text: "If a method declares a return type, **every** path must return. `static int sign(int n) { if (n > 0) return 1; }` doesn't compile, because nothing is returned when n ≤ 0." },
      { type: "h", text: "Methods calling methods" },
      { type: "code", lang: "java", code: java`public class Validator {
    static boolean hasMinLength(String s, int min) { return s.length() >= min; }

    static boolean hasDigit(String s) {
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) return true;
        }
        return false;
    }

    static boolean isStrongPassword(String pwd) {
        return hasMinLength(pwd, 8) && hasDigit(pwd);
    }

    public static void main(String[] args) {
        String[] candidates = {"abc", "abcdefgh", "abcdefg1"};
        for (String c : candidates) {
            System.out.println(c + " -> " + isStrongPassword(c));
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`abc -> false
abcdefgh -> false
abcdefg1 -> true` },
      { type: "callout", tone: "interview", title: "Small methods are testable methods", text: "Each small method does one thing and can be unit tested on its own. Interviewers notice when your coding-round solution is split into well-named methods instead of one long `main`." },
    ],
    keyPoints: [
      "Methods declare modifiers, a return type, a name and typed parameters.",
      "void methods return nothing; others must return on every path.",
      "Static methods can be called directly from main.",
      "Small, well-named methods make code readable and testable.",
    ],
    practice: [
      { task: "Write `static String grade(int score)` returning `A` (90+), `B` (75–89), `C` (60–74) or `F`, and print the grades for 95, 75, 59 on one line: `A B F`.", lang: "java",
        solution: java`public class Main {
    static String grade(int score) {
        if (score >= 90) return "A";
        if (score >= 75) return "B";
        if (score >= 60) return "C";
        return "F";
    }

    public static void main(String[] args) {
        System.out.println(grade(95) + " " + grade(75) + " " + grade(59));
    }
}`,
        output: "A B F" },
      { task: "Write `static int countVowels(String s)` and print the count for `\"Automation Testing\"` (8).", lang: "java",
        solution: java`public class Main {
    static int countVowels(String s) {
        int count = 0;
        for (char c : s.toLowerCase().toCharArray()) {
            if ("aeiou".indexOf(c) >= 0) count++;
        }
        return count;
    }

    public static void main(String[] args) {
        System.out.println(countVowels("Automation Testing"));
    }
}`,
        output: "8" },
    ],
    quiz: [
      { q: "What does `void` mean on a method?", options: ["It's empty", "It returns nothing", "It's private", "It can't be called"], answer: 1, why: "void methods perform actions but return no value." },
      { q: "Why must helper methods be `static` to call them directly from `main` (for now)?", options: ["Speed", "main is static and has no object to call instance methods on", "Java requires all methods to be static", "To make them private"], answer: 1, why: "Static code can call other static members without creating an object." },
    ],
  },

  /* ───────────── Params / pass-by-value ───────────── */
  {
    slug: "parameters-return-values-and-pass-by-value",
    title: "Parameters, return values and pass-by-value",
    minutes: 13,
    objectives: [
      "Explain why Java is always pass-by-value",
      "Predict what happens when a method changes a primitive, an array or an object",
      "Return several results using an array or an object",
    ],
    blocks: [
      { type: "p", text: "When you call a method, Java **copies** each argument into the parameter. That rule, **always pass-by-value**, explains everything below. What gets copied depends on the type." },
      { type: "h", text: "Primitives: the method gets a copy of the value" },
      { type: "code", lang: "java", code: java`public class Main {
    static void addRetry(int retries) {
        retries++;                                  // changes the copy only
        System.out.println("inside: " + retries);
    }

    public static void main(String[] args) {
        int retries = 2;
        addRetry(retries);
        System.out.println("outside: " + retries);  // unchanged
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`inside: 3
outside: 2` },
      { type: "h", text: "Arrays and objects: the method gets a copy of the reference" },
      { type: "p", text: "A variable of an array or object type holds a **reference**, like an address. The method gets a copy of that address, so it can **change the object it points to**. But re-pointing its own copy to a new object doesn't affect the caller." },
      { type: "code", lang: "java", code: java`import java.util.Arrays;

public class Main {
    static void markFirstFailed(String[] results) {
        results[0] = "FAIL";                  // changes the shared array
    }

    static void replace(String[] results) {
        results = new String[]{"NEW"};       // re-points the local copy only
    }

    public static void main(String[] args) {
        String[] results = {"PASS", "PASS"};
        markFirstFailed(results);
        System.out.println(Arrays.toString(results));
        replace(results);
        System.out.println(Arrays.toString(results));
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`[FAIL, PASS]
[FAIL, PASS]` },
      { type: "table", head: ["What you pass", "Method can change caller's…", "Why"], rows: [
        ["Primitive (`int`, `double`…)", "Nothing", "It received a copy of the value"],
        ["Array / object", "The contents of the object", "It received a copy of the reference to the same object"],
        ["Array / object, then reassigned", "Nothing", "Reassigning changes only the method's copy of the reference"],
        ["`String`", "Nothing", "Strings are immutable: they can't be changed at all"],
      ] },
      { type: "callout", tone: "interview", title: "“Is Java pass-by-reference?”", text: "No: Java is **always pass-by-value**. For objects, the value being copied is the reference. That's why a method can modify an object's contents but can't make the caller's variable point to a different object. This exact question is common in SDET interviews." },
      { type: "h", text: "Returning more than one value" },
      { type: "p", text: "A method returns one value, but that value can be an array, or an object holding several fields. A `record` (Java 16+) is the quickest way to define a small data carrier." },
      { type: "code", lang: "java", code: java`public class Main {
    record Stats(int min, int max, double avg) {}

    static Stats analyse(int[] times) {
        int min = times[0], max = times[0], sum = 0;
        for (int t : times) {
            min = Math.min(min, t);
            max = Math.max(max, t);
            sum += t;
        }
        return new Stats(min, max, (double) sum / times.length);
    }

    public static void main(String[] args) {
        Stats s = analyse(new int[]{420, 380, 515, 290});
        System.out.println(s);
        System.out.println("max=" + s.max());
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Stats[min=290, max=515, avg=401.25]
max=515` },
      { type: "h", text: "Variable arguments (varargs)" },
      { type: "code", lang: "java", code: java`public class Main {
    static int sum(int... numbers) {        // numbers is an int[]
        int total = 0;
        for (int n : numbers) total += n;
        return total;
    }

    public static void main(String[] args) {
        System.out.println(sum(1, 2) + " " + sum(3, 4, 5, 6) + " " + sum());
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "3 18 0" },
    ],
    keyPoints: [
      "Java is always pass-by-value.",
      "Primitives: the method can't affect the caller's variable.",
      "Objects/arrays: the method can change the object's contents, not the caller's reference.",
      "Return an array or a record to hand back several values.",
      "Type... name accepts any number of arguments as an array.",
    ],
    practice: [
      { task: "Write `static void doubleAll(int[] values)` that doubles every element in place. Call it on `{1, 2, 3}` and print the array with `Arrays.toString`: `[2, 4, 6]`.", lang: "java",
        solution: java`import java.util.Arrays;

public class Main {
    static void doubleAll(int[] values) {
        for (int i = 0; i < values.length; i++) {
            values[i] *= 2;
        }
    }

    public static void main(String[] args) {
        int[] v = {1, 2, 3};
        doubleAll(v);
        System.out.println(Arrays.toString(v));
    }
}`,
        output: "[2, 4, 6]" },
      { task: "Predict the output, then run it: a method `static void change(String s) { s = s + \" World\"; }` is called with `String msg = \"Hello\";`, and then `msg` is printed.", lang: "java",
        solution: java`public class Main {
    static void change(String s) {
        s = s + " World";
    }

    public static void main(String[] args) {
        String msg = "Hello";
        change(msg);
        System.out.println(msg);
    }
}`,
        output: "Hello" },
    ],
    quiz: [
      { q: "A method sets `arr[0] = 99` on an array it received. In the caller, arr[0] is…", options: ["Unchanged", "99", "0", "A compile error"], answer: 1, why: "Both references point to the same array object." },
      { q: "Java passes object arguments by…", options: ["Reference", "Value (a copy of the reference)", "Name", "Pointer arithmetic"], answer: 1, why: "Java is always pass-by-value; for objects the value is the reference." },
    ],
  },

  /* ───────────── Overloading ───────────── */
  {
    slug: "method-overloading",
    title: "Method overloading",
    minutes: 10,
    objectives: [
      "Define several methods with the same name and different parameters",
      "Predict which overload Java calls",
      "Know what doesn't count as overloading",
    ],
    blocks: [
      { type: "p", text: "**Overloading** means several methods share a name but take **different parameter lists**: a different number of parameters, different types, or a different order of types. Java picks the right one at **compile time** from the arguments you pass. It's how one friendly name like `click` or `log` can handle several situations." },
      { type: "code", lang: "java", code: java`public class Waits {
    static String waitFor(String locator) {
        return waitFor(locator, 10);                      // delegate with a default
    }

    static String waitFor(String locator, int seconds) {
        return "Waiting up to " + seconds + "s for " + locator;
    }

    static String waitFor(int milliseconds) {
        return "Sleeping " + milliseconds + "ms";
    }

    public static void main(String[] args) {
        System.out.println(waitFor("#login"));
        System.out.println(waitFor("#login", 30));
        System.out.println(waitFor(500));
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Waiting up to 10s for #login
Waiting up to 30s for #login
Sleeping 500ms` },
      { type: "p", text: "Java has no default parameter values, so overloads that call each other (as `waitFor(String)` does) are the standard way to offer optional arguments." },
      { type: "h", text: "What counts as different?" },
      { type: "table", head: ["Change", "Valid overload?"], rows: [
        ["Number of parameters: `log(String)` / `log(String, int)`", "Yes"],
        ["Types: `print(int)` / `print(double)`", "Yes"],
        ["Order of types: `f(int, String)` / `f(String, int)`", "Yes"],
        ["**Only** the return type: `int total()` / `double total()`", "**No**: compile error"],
        ["Only parameter names: `f(int a)` / `f(int b)`", "No: same signature"],
      ] },
      { type: "h", text: "Which overload wins?" },
      { type: "p", text: "Java looks for an exact match first, then **widening** (int → long → float → double), then autoboxing (int → Integer), then varargs." },
      { type: "code", lang: "java", code: java`public class Main {
    static void show(long x)    { System.out.println("long " + x); }
    static void show(double x)  { System.out.println("double " + x); }
    static void show(Object x)  { System.out.println("Object " + x); }

    public static void main(String[] args) {
        show(5);          // int: widening to long beats double and boxing
        show(5.0f);       // float: widening to double
        show("text");     // String is an Object
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`long 5
double 5.0
Object text` },
      { type: "callout", tone: "interview", title: "Overloading vs overriding (preview)", text: "**Overloading**: same name, different parameters, same class, decided at **compile time** (static polymorphism). **Overriding**: a subclass redefines a parent method with the same signature, decided at **runtime** (dynamic polymorphism). The OOP module covers overriding in full. `System.out.println` itself is overloaded for every type." },
    ],
    keyPoints: [
      "Overloads share a name but differ in parameter number, types or order.",
      "The return type alone can't distinguish overloads.",
      "Overloads that call each other give you default-argument behaviour.",
      "Resolution order: exact match → widening → boxing → varargs.",
    ],
    practice: [
      { task: "Write three overloads of `area`: one int parameter (square), two int parameters (rectangle), and one double parameter (circle, `Math.PI * r * r`). Print `area(4)`, `area(3, 5)` and the circle with r = 1 rounded to 2 decimals: `16 15 3.14`.", lang: "java",
        solution: java`public class Main {
    static int area(int side) { return side * side; }
    static int area(int w, int h) { return w * h; }
    static double area(double r) { return Math.PI * r * r; }

    public static void main(String[] args) {
        System.out.printf("%d %d %.2f%n", area(4), area(3, 5), area(1.0));
    }
}`,
        output: "16 15 3.14" },
    ],
    quiz: [
      { q: "Which pair is NOT a valid overload?", options: ["sum(int) / sum(int, int)", "sum(int) / sum(double)", "int sum(int) / double sum(int)", "f(int, String) / f(String, int)"], answer: 2, why: "Differing only by return type isn't allowed." },
      { q: "When is the overload chosen?", options: ["At runtime", "At compile time", "Randomly", "By the JIT"], answer: 1, why: "Overload resolution is static, based on argument types at compile time." },
    ],
  },
];

export const javaControlMethods: Lesson[] = applySplits(javaControlMethodsRaw, javaSplits);

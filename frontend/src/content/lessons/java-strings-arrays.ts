import type { Lesson } from "../types";
import { applySplits } from "../split";
import { javaSplits } from "../splits/java";

const java = String.raw;

const javaStringsArraysRaw: Lesson[] = [
  /* ───────────── Strings & immutability ───────────── */
  {
    slug: "strings-and-immutability",
    title: "Strings and immutability",
    minutes: 13,
    objectives: [
      "Explain why Strings are immutable and what that means in practice",
      "Describe the String pool and literal vs new String()",
      "Compare Strings correctly with equals, equalsIgnoreCase and compareTo",
    ],
    blocks: [
      { type: "p", text: "Page titles, locators, API responses, log lines, error messages: testers handle text all day. In Java, text is a `String` object, and Strings have one property that shapes everything about them: they are **immutable**. Once created, a String can never change." },
      { type: "code", lang: "java", code: java`String status = "pass";
status.toUpperCase();              // creates "PASS" but we ignore it
System.out.println(status);        // still "pass"

status = status.toUpperCase();     // point the variable at the NEW string
System.out.println(status);` },
      { type: "code", lang: "text", caption: "Output", code: java`pass
PASS` },
      { type: "p", text: "Every “changing” method (`toUpperCase`, `replace`, `trim`, `concat`, `substring`) **returns a new String**. The original is untouched. Forgetting to use the return value is one of the most common beginner bugs." },
      { type: "h", text: "The String pool" },
      { type: "p", text: "Because Strings can't change, Java safely **reuses** identical literals. Literals live in a special area called the **String pool**; `new String(...)` always creates a separate object outside it." },
      { type: "code", lang: "java", code: java`String a = "QA";
String b = "QA";                   // same pooled object as a
String c = new String("QA");       // a brand-new object
String d = c.intern();             // the pooled version of c's text

System.out.println(a == b);        // true: same object
System.out.println(a == c);        // false: different objects
System.out.println(a.equals(c));   // true: same characters
System.out.println(a == d);        // true` },
      { type: "code", lang: "text", caption: "Output", code: java`true
false
true
true` },
      { type: "callout", tone: "warn", title: "== works “sometimes”: that's the danger", text: "`a == b` happened to be true above because both were literals. Text from a web page, a file or an API is never pooled, so `==` fails there. **Always use `.equals()`** for content." },
      { type: "h", text: "Why immutable?" },
      { type: "list", items: [
        "**Safe sharing:** many variables can point at one pooled String without risk.",
        "**Security:** a URL, file path or password String can't be altered after it's been checked.",
        "**Thread safety:** immutable objects can be shared between threads, as in parallel test runs, without locks.",
        "**Cached hash code:** Strings make fast, reliable `HashMap` keys.",
      ] },
      { type: "h", text: "Comparing Strings" },
      { type: "code", lang: "java", code: java`String expected = "Order Placed";
String actual = "order placed ";

System.out.println(expected.equals(actual));                    // false
System.out.println(expected.equalsIgnoreCase(actual.trim()));   // true
System.out.println("apple".compareTo("banana"));                // negative: apple comes first
System.out.println("b".compareTo("a"));                         // positive
System.out.println(actual.contains("placed"));
String missing = null;
System.out.println("Done".equals(missing));                     // literal first: null-safe` },
      { type: "code", lang: "text", caption: "Output", code: java`false
true
-1
1
true
false` },
      { type: "callout", tone: "tip", title: "Null-safe comparisons", text: "`missing.equals(\"Done\")` would throw `NullPointerException`. Putting the literal first, as in `\"Done\".equals(missing)`, simply returns false. `Objects.equals(a, b)` is null-safe for both sides." },
      { type: "callout", tone: "interview", title: "How many objects?", text: "“How many objects does `String s = new String(\"QA\");` create?” Up to **two**: the literal `\"QA\"` in the pool (if not already there) and the new heap object. A classic Java interview question." },
    ],
    keyPoints: [
      "Strings are immutable; methods return new Strings.",
      "Literals are pooled; new String() always makes a new object.",
      "== compares references; equals compares characters.",
      "Use equalsIgnoreCase, trim and contains for UI text checks.",
      "Put the literal first, or use Objects.equals, to avoid NullPointerException.",
    ],
    practice: [
      { task: "A page title reads `\"  Welcome, QA_User!  \"`. Check (ignoring case and surrounding spaces) that it equals `\"welcome, qa_user!\"` and print `true`.", lang: "java",
        solution: java`String title = "  Welcome, QA_User!  ";
System.out.println(title.trim().equalsIgnoreCase("welcome, qa_user!"));`,
        output: "true" },
      { task: "Predict and print the four results of: `s1 = \"test\"`, `s2 = \"te\" + \"st\"`, `s3 = new String(\"test\")`; print `s1 == s2`, `s1 == s3`, `s1.equals(s3)`, `s1 == s3.intern()`, one per line.", lang: "java",
        hint: "\"te\" + \"st\" is joined at compile time, so it's the same pooled literal.",
        solution: java`String s1 = "test";
String s2 = "te" + "st";
String s3 = new String("test");
System.out.println(s1 == s2);
System.out.println(s1 == s3);
System.out.println(s1.equals(s3));
System.out.println(s1 == s3.intern());`,
        output: java`true
false
true
true` },
    ],
    quiz: [
      { q: "After `String s = \"abc\"; s.toUpperCase();`, what is s?", options: ["ABC", "abc", "null", "Compile error"], answer: 1, why: "toUpperCase returns a new String; s still refers to the original." },
      { q: "Which comparison should a UI test use for text?", options: ["==", "equals()", "hashCode() ==", "compareTo() > 0"], answer: 1, why: "equals compares character content." },
      { q: "Where do String literals live?", options: ["On the stack", "In the String pool", "In a file", "In the JIT cache"], answer: 1, why: "Identical literals share one pooled object." },
    ],
  },

  /* ───────────── StringBuilder & methods ───────────── */
  {
    slug: "stringbuilder-and-common-string-methods",
    title: "StringBuilder and common String methods",
    minutes: 15,
    objectives: [
      "Use the String methods testers rely on most",
      "Split, join and format text",
      "Build strings efficiently with StringBuilder and know when it matters",
    ],
    blocks: [
      { type: "h", text: "The everyday toolkit" },
      { type: "code", lang: "java", code: java`String msg = "  Order #ORD-1042 placed for Asha  ";
String s = msg.trim();

System.out.println(s.length());                       // 31
System.out.println(s.charAt(0));                      // O
System.out.println(s.indexOf("#"));                   // 6
System.out.println(s.substring(7, 15));               // ORD-1042
System.out.println(s.toLowerCase().startsWith("order"));
System.out.println(s.endsWith("Asha"));
System.out.println(s.replace("Asha", "Ravi"));
System.out.println(s.isEmpty() + " " + "   ".isBlank());` },
      { type: "code", lang: "text", caption: "Output", code: java`31
O
6
ORD-1042
true
true
Order #ORD-1042 placed for Ravi
false true` },
      { type: "table", head: ["Method", "Returns"], rows: [
        ["`length()`", "Number of characters"],
        ["`charAt(i)`", "Character at index i (0-based)"],
        ["`indexOf(x)` / `lastIndexOf(x)`", "First / last position of x, or −1"],
        ["`substring(start, end)`", "Characters from start up to (not including) end"],
        ["`contains`, `startsWith`, `endsWith`", "true / false"],
        ["`replace(a, b)`", "New string with every a replaced by b"],
        ["`trim()` / `strip()`", "Without leading/trailing whitespace (strip also handles Unicode spaces)"],
        ["`toUpperCase()` / `toLowerCase()`", "Case-changed copy"],
        ["`isEmpty()` / `isBlank()`", "Length 0 / only whitespace"],
        ["`split(regex)`", "Array of pieces"],
        ["`String.join(sep, parts)`", "Pieces joined with a separator"],
        ["`toCharArray()`", "A `char[]` to loop over"],
        ["`repeat(n)`", "The string repeated n times"],
      ] },
      { type: "h", text: "split and join" },
      { type: "code", lang: "java", code: java`import java.util.Arrays;

String csvRow = "qa_user,Valid#1,success";
String[] parts = csvRow.split(",");
System.out.println(parts.length + " fields, username=" + parts[0]);

String log = "2026-12-01 10:00:05 ERROR Payment gateway timeout";
String[] words = log.split("\\s+", 4);          // regex: one or more spaces; max 4 parts
System.out.println(words[2] + " -> " + words[3]);

String path = String.join("/", "api", "v1", "orders");
System.out.println(path);
System.out.println(Arrays.toString("a.b.c".split("\\.")));   // . must be escaped in a regex` },
      { type: "code", lang: "text", caption: "Output", code: java`3 fields, username=qa_user
ERROR -> Payment gateway timeout
api/v1/orders
[a, b, c]` },
      { type: "callout", tone: "warn", title: "split takes a regular expression", text: "Characters like `.`, `|`, `$` and `*` have special meanings. `\"a.b\".split(\".\")` returns an **empty** array! Escape them (`\"\\\\.\"`) or use `Pattern.quote(\".\")`." },
      { type: "h", text: "StringBuilder" },
      { type: "p", text: "Because Strings are immutable, `result += x` in a loop creates a new String every time. `StringBuilder` is a **mutable** buffer that grows in place, which is much faster when building text piece by piece." },
      { type: "code", lang: "java", code: java`StringBuilder report = new StringBuilder();
String[] tests = {"login", "search", "checkout"};
boolean[] passed = {true, false, true};
for (int i = 0; i < tests.length; i++) {
    report.append(tests[i]).append(": ").append(passed[i] ? "PASS" : "FAIL").append('\n');
}
System.out.print(report);

StringBuilder sb = new StringBuilder("selenium");
System.out.println(sb.reverse());                 // reverses in place
sb.reverse().insert(0, "[").append("]").setCharAt(1, 'S');
System.out.println(sb + " length=" + sb.length());
sb.deleteCharAt(0).deleteCharAt(sb.length() - 1);
System.out.println(sb);` },
      { type: "code", lang: "text", caption: "Output", code: java`login: PASS
search: FAIL
checkout: PASS
muineles
[Selenium] length=10
Selenium` },
      { type: "table", head: ["", "String", "StringBuilder", "StringBuffer"], rows: [
        ["Mutable?", "No", "Yes", "Yes"],
        ["Thread-safe?", "Yes (immutable)", "No", "Yes (synchronized)"],
        ["Speed for many edits", "Slow", "Fast", "Slightly slower than StringBuilder"],
        ["Use for", "Most text", "Building text in a loop", "Legacy code shared across threads"],
      ] },
      { type: "callout", tone: "interview", title: "String vs StringBuilder vs StringBuffer", text: "A guaranteed interview question. Answer with the table: immutability, thread safety and performance. Then add that the compiler already turns a simple `a + b + c` into efficient code. StringBuilder matters for **loops**." },
    ],
    keyPoints: [
      "substring(start, end) excludes end; indexOf returns −1 when not found.",
      "split uses regex, so escape . | $ *; String.join rejoins.",
      "StringBuilder is mutable: append, insert, reverse, deleteCharAt.",
      "Use StringBuilder when concatenating in loops.",
    ],
    practice: [
      { task: "Extract the order number from `\"Your order ORD-58213 has shipped\"` using `indexOf` and `substring` (it's always `ORD-` plus 5 digits). Print `ORD-58213`.", lang: "java",
        solution: java`String msg = "Your order ORD-58213 has shipped";
int start = msg.indexOf("ORD-");
System.out.println(msg.substring(start, start + 9));`,
        output: "ORD-58213" },
      { task: "Convert the test name `\"user can reset password\"` to `\"UserCanResetPassword\"` (PascalCase) using split and StringBuilder.", lang: "java",
        solution: java`String name = "user can reset password";
StringBuilder sb = new StringBuilder();
for (String w : name.split(" ")) {
    sb.append(Character.toUpperCase(w.charAt(0))).append(w.substring(1));
}
System.out.println(sb);`,
        output: "UserCanResetPassword" },
      { task: "Mask an email for a log: `\"priya.sharma@example.com\"` → `\"p***********@example.com\"` (keep the first character; star the rest of the name).", lang: "java",
        solution: java`String email = "priya.sharma@example.com";
int at = email.indexOf('@');
String masked = email.charAt(0) + "*".repeat(at - 1) + email.substring(at);
System.out.println(masked);`,
        output: "p***********@example.com" },
    ],
    quiz: [
      { q: "What does `\"automation\".substring(2, 5)` return?", options: ["tom", "uto", "toma", "utom"], answer: 0, why: "Indexes 2, 3 and 4: t, o, m." },
      { q: "What does `\"a.b.c\".split(\".\").length` give?", options: ["3", "0", "5", "1"], answer: 1, why: "\".\" is a regex matching every character, so all pieces are empty and get removed." },
      { q: "Which is NOT thread-safe?", options: ["String", "StringBuffer", "StringBuilder", "All are safe"], answer: 2, why: "StringBuilder trades thread safety for speed." },
    ],
  },

  /* ───────────── Arrays ───────────── */
  {
    slug: "arrays",
    title: "Arrays",
    minutes: 15,
    objectives: [
      "Declare, initialise, read and update arrays",
      "Use java.util.Arrays to print, sort, search, copy and compare",
      "Work with 2D arrays as test-data tables",
    ],
    blocks: [
      { type: "p", text: "An **array** stores a fixed number of values of **one type**, in order. Its length is set when it's created and never changes. (When you need a list that grows, use `ArrayList` from the Collections module.)" },
      { type: "code", lang: "java", code: java`int[] responseTimes = {320, 1450, 610};          // declare + initialise
String[] browsers = new String[3];               // 3 empty slots: null, null, null
browsers[0] = "chrome";
browsers[1] = "firefox";

System.out.println(responseTimes.length);        // length is a field, not a method
System.out.println(responseTimes[1]);
System.out.println(browsers[2]);                 // default value for objects
int[] counts = new int[2];
System.out.println(counts[0]);                   // default for int` },
      { type: "code", lang: "text", caption: "Output", code: java`3
1450
null
0` },
      { type: "table", head: ["Element type", "Default value"], rows: [
        ["`int`, `long`, `short`, `byte`", "0"],
        ["`double`, `float`", "0.0"],
        ["`boolean`", "false"],
        ["`char`", "'\\u0000' (the null character)"],
        ["Objects (`String`…)", "null"],
      ] },
      { type: "callout", tone: "warn", title: "ArrayIndexOutOfBoundsException", text: "Valid indexes are `0` to `length - 1`. `responseTimes[3]` on a 3-element array throws `ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3`. Note `length` for arrays, `length()` for Strings, `size()` for collections: an interview trick question." },
      { type: "h", text: "The Arrays helper class" },
      { type: "code", lang: "java", code: java`import java.util.Arrays;

int[] times = {610, 320, 1450, 480};
System.out.println(times);                          // just a type and hash code!
System.out.println(Arrays.toString(times));

int[] sorted = Arrays.copyOf(times, times.length);  // copy before sorting
Arrays.sort(sorted);
System.out.println(Arrays.toString(sorted));
System.out.println(Arrays.binarySearch(sorted, 610));   // index in the SORTED array

int[] expected = {320, 480, 610, 1450};
System.out.println(sorted == expected);                 // false: different objects
System.out.println(Arrays.equals(sorted, expected));    // true: same contents

int[] filled = new int[4];
Arrays.fill(filled, 7);
System.out.println(Arrays.toString(filled));
System.out.println(Arrays.stream(times).sum() + " " + Arrays.stream(times).max().getAsInt());` },
      { type: "code", lang: "text", caption: "Sample output (first line differs every run)", code: java`[I@4e50df2e
[610, 320, 1450, 480]
[320, 480, 610, 1450]
2
false
true
[7, 7, 7, 7]
2860 1450` },
      { type: "h", text: "Looping" },
      { type: "code", lang: "java", code: java`String[] steps = {"Open login page", "Enter credentials", "Click Sign in"};
for (int i = 0; i < steps.length; i++) {          // when you need the index
    System.out.println("Step " + (i + 1) + ": " + steps[i]);
}
for (String step : steps) {                        // when you only need values
    if (step.startsWith("Click")) System.out.println("Action: " + step);
}` },
      { type: "h", text: "2D arrays: tables of test data" },
      { type: "code", lang: "java", code: java`String[][] loginData = {
    {"qa_user", "Valid#1", "success"},
    {"qa_user", "wrong",   "error"},
    {"",        "Valid#1", "error"},
};
System.out.println("Rows: " + loginData.length + ", columns: " + loginData[0].length);
for (String[] row : loginData) {
    String user = row[0].isEmpty() ? "<blank>" : row[0];
    System.out.printf("%-8s %-8s -> %s%n", user, row[1], row[2]);
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Rows: 3, columns: 3
qa_user  Valid#1  -> success
qa_user  wrong    -> error
<blank>  Valid#1  -> error` },
      { type: "callout", tone: "interview", title: "TestNG data providers", text: "TestNG's `@DataProvider` returns exactly this shape, `Object[][]`, and runs the test once per row. You'll use it in the Selenium track." },
    ],
    keyPoints: [
      "Arrays have a fixed length and a single element type.",
      "Indexes run from 0 to length - 1; out of range throws an exception.",
      "Arrays.toString / sort / equals / copyOf / fill are everyday helpers.",
      "== on arrays compares references; Arrays.equals compares contents.",
      "2D arrays (Type[][]) model tables of test data.",
    ],
    practice: [
      { task: "Find the maximum and minimum of `{45, 82, 17, 99, 63}` in a single loop (no sorting) and print `max=99 min=17`.", lang: "java",
        solution: java`int[] nums = {45, 82, 17, 99, 63};
int max = nums[0], min = nums[0];
for (int n : nums) {
    if (n > max) max = n;
    if (n < min) min = n;
}
System.out.println("max=" + max + " min=" + min);`,
        output: "max=99 min=17" },
      { task: "Reverse `{1, 2, 3, 4, 5}` **in place** (swap from both ends) and print it with `Arrays.toString`.", lang: "java",
        solution: java`import java.util.Arrays;

int[] a = {1, 2, 3, 4, 5};
for (int i = 0, j = a.length - 1; i < j; i++, j--) {
    int tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
}
System.out.println(Arrays.toString(a));`,
        output: "[5, 4, 3, 2, 1]" },
      { task: "Sum each row of the 2D array `{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}` and print `Row 0: 6`, `Row 1: 15`, `Row 2: 24`.", lang: "java",
        solution: java`int[][] grid = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
for (int r = 0; r < grid.length; r++) {
    int sum = 0;
    for (int v : grid[r]) sum += v;
    System.out.println("Row " + r + ": " + sum);
}`,
        output: java`Row 0: 6
Row 1: 15
Row 2: 24` },
    ],
    quiz: [
      { q: "Default value of elements in `new boolean[3]`?", options: ["true", "false", "null", "0"], answer: 1, why: "boolean elements default to false." },
      { q: "How do you get an array's size?", options: ["arr.length()", "arr.size()", "arr.length", "Arrays.size(arr)"], answer: 2, why: "length is a field on arrays." },
      { q: "Best way to compare two arrays' contents?", options: ["a == b", "a.equals(b)", "Arrays.equals(a, b)", "a.compareTo(b)"], answer: 2, why: "== and equals compare references for arrays." },
    ],
  },

  /* ───────────── Practice ───────────── */
  {
    slug: "practice-string-and-array-programs",
    title: "Practice: string and array programs",
    minutes: 30,
    objectives: [
      "Solve the string and array programs most often asked of testers",
      "Choose between char arrays, StringBuilder and counting arrays",
    ],
    blocks: [
      { type: "p", text: "These are the coding-round staples for QA and SDET roles. Talk through your approach first (“I'll walk the string once and count with an int array…”), handle edge cases like an empty string or a single element, then code." },
      { type: "callout", tone: "tip", title: "A counting trick", text: "For lowercase letters, `int[] counts = new int[26]` with `counts[c - 'a']++` counts every letter in one pass, with no collections needed. `c - 'a'` turns 'a'..'z' into 0..25." },
    ],
    keyPoints: [
      "Reverse: loop from the end, or StringBuilder.reverse().",
      "Palindrome: compare characters from both ends.",
      "Anagram: same letter counts (or sorted char arrays are equal).",
      "Arrays: one pass with tracking variables beats sorting.",
    ],
    practice: [
      { task: "**Reverse a string without StringBuilder.reverse()**: `\"Selenium\"` → `\"muineleS\"`.", lang: "java",
        solution: java`String s = "Selenium";
char[] chars = s.toCharArray();
for (int i = 0, j = chars.length - 1; i < j; i++, j--) {
    char t = chars[i];
    chars[i] = chars[j];
    chars[j] = t;
}
System.out.println(new String(chars));`,
        output: "muineleS" },
      { task: "**Palindrome (ignoring case and non-letters)**: check `\"A man, a plan, a canal: Panama\"` and print `true`.", lang: "java",
        solution: java`String s = "A man, a plan, a canal: Panama";
String clean = s.toLowerCase().replaceAll("[^a-z0-9]", "");
boolean palindrome = true;
for (int i = 0, j = clean.length() - 1; i < j; i++, j--) {
    if (clean.charAt(i) != clean.charAt(j)) {
        palindrome = false;
        break;
    }
}
System.out.println(palindrome);`,
        output: "true" },
      { task: "**Anagram**: print whether `\"Listen\"` and `\"Silent\"` are anagrams, using a 26-element counting array.", lang: "java",
        solution: java`String a = "Listen".toLowerCase(), b = "Silent".toLowerCase();
boolean anagram = a.length() == b.length();
int[] counts = new int[26];
for (int i = 0; anagram && i < a.length(); i++) {
    counts[a.charAt(i) - 'a']++;
    counts[b.charAt(i) - 'a']--;
}
for (int c : counts) if (c != 0) anagram = false;
System.out.println(anagram);`,
        output: "true" },
      { task: "**Reverse each word, keep word order**: `\"Java is fun\"` → `\"avaJ si nuf\"`.", lang: "java",
        solution: java`String s = "Java is fun";
StringBuilder out = new StringBuilder();
for (String w : s.split(" ")) {
    if (out.length() > 0) out.append(' ');
    out.append(new StringBuilder(w).reverse());
}
System.out.println(out);`,
        output: "avaJ si nuf" },
      { task: "**Second largest** in `{45, 82, 17, 82, 63}` (duplicates of the max don't count), in one pass. Print `63`.", lang: "java",
        solution: java`int[] nums = {45, 82, 17, 82, 63};
int first = Integer.MIN_VALUE, second = Integer.MIN_VALUE;
for (int n : nums) {
    if (n > first) {
        second = first;
        first = n;
    } else if (n > second && n != first) {
        second = n;
    }
}
System.out.println(second);`,
        output: "63" },
      { task: "**Move zeros to the end** of `{0, 3, 0, 1, 12}` keeping the order of the others: `[3, 1, 12, 0, 0]`.", lang: "java",
        solution: java`import java.util.Arrays;

int[] a = {0, 3, 0, 1, 12};
int write = 0;
for (int n : a) {
    if (n != 0) a[write++] = n;
}
while (write < a.length) a[write++] = 0;
System.out.println(Arrays.toString(a));`,
        output: "[3, 1, 12, 0, 0]" },
      { task: "**Count vowels, consonants, digits and spaces** in `\"QA Arena 2026\"` and print `vowels=4 consonants=3 digits=4 spaces=2`.", lang: "java",
        solution: java`String s = "QA Arena 2026";
int v = 0, c = 0, d = 0, sp = 0;
for (char ch : s.toLowerCase().toCharArray()) {
    if ("aeiou".indexOf(ch) >= 0) v++;
    else if (Character.isLetter(ch)) c++;
    else if (Character.isDigit(ch)) d++;
    else if (ch == ' ') sp++;
}
System.out.println("vowels=" + v + " consonants=" + c + " digits=" + d + " spaces=" + sp);`,
        output: "vowels=4 consonants=3 digits=4 spaces=2" },
    ],
    quiz: [
      { q: "What does `'c' - 'a'` evaluate to?", options: ["'b'", "2", "\"ca\"", "A compile error"], answer: 1, why: "chars are numbers; c (99) minus a (97) is 2." },
      { q: "Most efficient way to find the largest element?", options: ["Sort, then take the last", "One pass tracking the max", "Nested loops", "Convert to a String"], answer: 1, why: "A single pass is O(n); sorting is O(n log n)." },
    ],
  },
];

export const javaStringsArrays: Lesson[] = applySplits(javaStringsArraysRaw, javaSplits);

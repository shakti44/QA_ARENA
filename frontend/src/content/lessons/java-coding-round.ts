import type { Lesson } from "../types";

const java = String.raw;

export const javaCodingRound: Lesson[] = [
  /* ───────────── String problems ───────────── */
  {
    slug: "string-problems-reverse-palindrome-anagram",
    title: "String problems: reverse, palindrome, anagram",
    minutes: 25,
    objectives: [
      "Solve each classic string problem in more than one way",
      "State time and space complexity for each approach",
      "Talk through edge cases like an interviewer expects",
    ],
    blocks: [
      { type: "p", text: "In a QA coding round the interviewer watches **how** you work as much as the result. A reliable routine: restate the problem, ask about edge cases (empty? null? case? spaces?), say your approach and its complexity, code it, then **test it out loud** with 2–3 inputs. You're a tester; this is where you shine." },
      { type: "h", text: "Reverse a string: three ways" },
      { type: "code", lang: "java", code: java`public class Main {
    static String withBuilder(String s) {               // O(n), the idiomatic answer
        return new StringBuilder(s).reverse().toString();
    }

    static String withLoop(String s) {                  // O(n): "without built-ins"
        char[] out = new char[s.length()];
        for (int i = 0; i < s.length(); i++) {
            out[i] = s.charAt(s.length() - 1 - i);
        }
        return new String(out);
    }

    static String withRecursion(String s) {             // O(n²) because of substring copies
        if (s.length() <= 1) return s;
        return withRecursion(s.substring(1)) + s.charAt(0);
    }

    public static void main(String[] args) {
        for (String s : new String[]{"Playwright", "", "a"}) {
            System.out.println("[" + withBuilder(s) + "] [" + withLoop(s) + "] [" + withRecursion(s) + "]");
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`[thgirwyalP] [thgirwyalP] [thgirwyalP]
[] [] []
[a] [a] [a]` },
      { type: "h", text: "Reverse the order of words" },
      { type: "code", lang: "java", code: java`String sentence = "  QA   engineers   automate  ";
String[] words = sentence.trim().split("\\s+");       // handles repeated spaces
StringBuilder sb = new StringBuilder();
for (int i = words.length - 1; i >= 0; i--) {
    sb.append(words[i]);
    if (i > 0) sb.append(' ');
}
System.out.println("[" + sb + "]");` },
      { type: "code", lang: "text", caption: "Output", code: "[automate engineers QA]" },
      { type: "h", text: "Palindrome: two pointers" },
      { type: "code", lang: "java", code: java`public class Main {
    // O(n) time, O(1) extra space: skips non-alphanumerics without building a new string
    static boolean isPalindrome(String s) {
        int i = 0, j = s.length() - 1;
        while (i < j) {
            char a = s.charAt(i), b = s.charAt(j);
            if (!Character.isLetterOrDigit(a)) { i++; continue; }
            if (!Character.isLetterOrDigit(b)) { j--; continue; }
            if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
            i++;
            j--;
        }
        return true;
    }

    public static void main(String[] args) {
        String[] tests = {"Madam", "Was it a car or a cat I saw?", "Selenium", "", "a."};
        for (String t : tests) System.out.println(isPalindrome(t) + "  \"" + t + "\"");
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`true  "Madam"
true  "Was it a car or a cat I saw?"
false  "Selenium"
true  ""
true  "a."` },
      { type: "h", text: "Anagram: sort or count" },
      { type: "code", lang: "java", code: java`import java.util.*;

public class Main {
    static boolean bySorting(String a, String b) {               // O(n log n)
        char[] x = a.replaceAll("\\s", "").toLowerCase().toCharArray();
        char[] y = b.replaceAll("\\s", "").toLowerCase().toCharArray();
        Arrays.sort(x);
        Arrays.sort(y);
        return Arrays.equals(x, y);
    }

    static boolean byCounting(String a, String b) {              // O(n), works for any characters
        Map<Character, Integer> counts = new HashMap<>();
        for (char c : a.replaceAll("\\s", "").toLowerCase().toCharArray()) counts.merge(c, 1, Integer::sum);
        for (char c : b.replaceAll("\\s", "").toLowerCase().toCharArray()) counts.merge(c, -1, Integer::sum);
        for (int v : counts.values()) if (v != 0) return false;
        return true;
    }

    public static void main(String[] args) {
        String[][] pairs = {{"Listen", "Silent"}, {"Dormitory", "Dirty room"}, {"test", "taste"}};
        for (String[] p : pairs) {
            System.out.println(p[0] + " / " + p[1] + ": " + bySorting(p[0], p[1]) + " " + byCounting(p[0], p[1]));
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Listen / Silent: true true
Dormitory / Dirty room: true true
test / taste: false false` },
      { type: "callout", tone: "interview", title: "Say the complexity", text: "“Sorting is O(n log n); counting is O(n) time and O(k) space for k distinct characters.” Even when you code the simpler version, naming the trade-off shows seniority." },
    ],
    keyPoints: [
      "Clarify edge cases first: empty, null, case, spaces, punctuation.",
      "Reverse: StringBuilder.reverse(), or a char loop when built-ins are banned.",
      "Palindrome: two pointers, O(n) time, O(1) space.",
      "Anagram: sort-and-compare O(n log n), or count characters O(n).",
      "Test your solution aloud with normal, edge and negative inputs.",
    ],
    practice: [
      { task: "**First non-repeating character** of `\"automation\"`. Print `u`. Use a LinkedHashMap so the first one in order wins.", lang: "java",
        solution: java`import java.util.*;

String s = "automation";
Map<Character, Integer> counts = new LinkedHashMap<>();
for (char c : s.toCharArray()) counts.merge(c, 1, Integer::sum);
for (Map.Entry<Character, Integer> e : counts.entrySet()) {
    if (e.getValue() == 1) {
        System.out.println(e.getKey());
        break;
    }
}`,
        output: "u" },
      { task: "**Is one string a rotation of another?** Print whether `\"waterbottle\"` is a rotation of `\"erbottlewat\"` (`true`). Hint: concatenate the first string with itself.", lang: "java",
        solution: java`String a = "waterbottle", b = "erbottlewat";
System.out.println(a.length() == b.length() && (a + a).contains(b));`,
        output: "true" },
      { task: "**Remove duplicate characters**, keeping first occurrences: `\"programming\"` → `\"progamin\"`.", lang: "java",
        solution: java`import java.util.*;

String s = "programming";
Set<Character> seen = new LinkedHashSet<>();
for (char c : s.toCharArray()) seen.add(c);
StringBuilder sb = new StringBuilder();
for (char c : seen) sb.append(c);
System.out.println(sb);`,
        output: "progamin" },
      { task: "**Capitalise the first letter of each word**: `\"page object model pattern\"` → `\"Page Object Model Pattern\"`.", lang: "java",
        solution: java`String s = "page object model pattern";
StringBuilder sb = new StringBuilder();
for (String w : s.split(" ")) {
    if (sb.length() > 0) sb.append(' ');
    sb.append(Character.toUpperCase(w.charAt(0))).append(w.substring(1));
}
System.out.println(sb);`,
        output: "Page Object Model Pattern" },
    ],
    quiz: [
      { q: "Time complexity of the sort-based anagram check?", options: ["O(n)", "O(n log n)", "O(n²)", "O(1)"], answer: 1, why: "Sorting dominates." },
      { q: "Best first step when given a coding problem?", options: ["Start typing", "Clarify inputs and edge cases", "Ask for the answer", "Write tests later"], answer: 1, why: "Clarifying avoids solving the wrong problem." },
    ],
  },

  /* ───────────── Array problems ───────────── */
  {
    slug: "array-problems-largest-second-largest-missing-number",
    title: "Array problems: largest, second largest, missing number",
    minutes: 25,
    objectives: [
      "Find extremes in one pass",
      "Find a missing number with arithmetic or XOR",
      "Solve pair-sum and duplicate problems with a HashSet",
    ],
    blocks: [
      { type: "p", text: "Array questions reward **one-pass thinking**: keep a few tracking variables as you walk the array instead of sorting it first. Sorting is O(n log n); a single pass is O(n)." },
      { type: "h", text: "Largest and second largest" },
      { type: "code", lang: "java", code: java`public class Main {
    // Returns {largest, secondLargest}; Integer.MIN_VALUE means "no second largest"
    static int[] topTwo(int[] a) {
        int first = Integer.MIN_VALUE, second = Integer.MIN_VALUE;
        for (int n : a) {
            if (n > first) {
                second = first;
                first = n;
            } else if (n > second && n < first) {      // n < first skips duplicates of the max
                second = n;
            }
        }
        return new int[]{first, second};
    }

    public static void main(String[] args) {
        int[][] inputs = {{12, 35, 1, 10, 34, 1}, {10, 10, 10}, {-3, -1, -7}};
        for (int[] in : inputs) {
            int[] r = topTwo(in);
            System.out.println("largest=" + r[0] + " second=" + (r[1] == Integer.MIN_VALUE ? "none" : r[1]));
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`largest=35 second=34
largest=10 second=none
largest=-1 second=-3` },
      { type: "callout", tone: "tip", title: "Test with these inputs", text: "All equal values, negatives only, max at the start, max at the end, a single element. Interviewers deliberately ask “what about `{10, 10, 10}`?”" },
      { type: "h", text: "Missing number from 1..n" },
      { type: "code", lang: "java", code: java`public class Main {
    static int bySum(int[] a, int n) {                 // expected sum minus actual sum
        long expected = (long) n * (n + 1) / 2;         // long avoids overflow for big n
        long actual = 0;
        for (int x : a) actual += x;
        return (int) (expected - actual);
    }

    static int byXor(int[] a, int n) {                 // x ^ x = 0, so pairs cancel out
        int x = 0;
        for (int i = 1; i <= n; i++) x ^= i;
        for (int v : a) x ^= v;
        return x;
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 4, 6, 3, 7, 8};                // n = 8, one missing
        System.out.println(bySum(a, 8) + " " + byXor(a, 8));
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "5 5" },
      { type: "h", text: "Pair with a target sum" },
      { type: "code", lang: "java", code: java`import java.util.*;

int[] prices = {499, 1299, 799, 201, 1001};
int budget = 1500;
Set<Integer> seen = new HashSet<>();
for (int p : prices) {
    int need = budget - p;
    if (seen.contains(need)) {
        System.out.println(need + " + " + p + " = " + budget);
    }
    seen.add(p);
}` },
      { type: "code", lang: "text", caption: "Output", code: java`1299 + 201 = 1500
499 + 1001 = 1500` },
      { type: "h", text: "Find duplicates" },
      { type: "code", lang: "java", code: java`import java.util.*;

int[] ids = {4, 7, 2, 7, 9, 4, 4};
Set<Integer> seen = new HashSet<>();
Set<Integer> dupes = new TreeSet<>();
for (int id : ids) {
    if (!seen.add(id)) dupes.add(id);              // add() returns false if already present
}
System.out.println("Duplicates: " + dupes);` },
      { type: "code", lang: "text", caption: "Output", code: "Duplicates: [4, 7]" },
      { type: "table", head: ["Problem", "Approach", "Time", "Space"], rows: [
        ["Largest / second largest", "One pass, two variables", "O(n)", "O(1)"],
        ["Missing number", "Sum formula or XOR", "O(n)", "O(1)"],
        ["Pair with sum", "HashSet of seen values", "O(n)", "O(n)"],
        ["Duplicates", "HashSet.add returns false", "O(n)", "O(n)"],
        ["Any of the above by sorting first", "Sort then scan", "O(n log n)", "Depends"],
      ] },
    ],
    keyPoints: [
      "Prefer one pass with tracking variables over sorting.",
      "Handle duplicates of the max when finding the second largest.",
      "Missing number: n(n+1)/2 minus the sum (use long), or XOR.",
      "HashSet turns ‘have I seen this?’ into an O(1) check.",
    ],
    practice: [
      { task: "**Rotate an array right by k**: `{1, 2, 3, 4, 5}` with k = 2 → `[4, 5, 1, 2, 3]`.", lang: "java",
        hint: "Element at index i moves to (i + k) % n.",
        solution: java`import java.util.Arrays;

int[] a = {1, 2, 3, 4, 5};
int k = 2, n = a.length;
int[] out = new int[n];
for (int i = 0; i < n; i++) out[(i + k) % n] = a[i];
System.out.println(Arrays.toString(out));`,
        output: "[4, 5, 1, 2, 3]" },
      { task: "**Merge two sorted arrays** `{1, 4, 7}` and `{2, 3, 8, 9}` into one sorted array without calling sort: `[1, 2, 3, 4, 7, 8, 9]`.", lang: "java",
        solution: java`import java.util.Arrays;

int[] a = {1, 4, 7}, b = {2, 3, 8, 9};
int[] out = new int[a.length + b.length];
int i = 0, j = 0, k = 0;
while (i < a.length && j < b.length) out[k++] = a[i] <= b[j] ? a[i++] : b[j++];
while (i < a.length) out[k++] = a[i++];
while (j < b.length) out[k++] = b[j++];
System.out.println(Arrays.toString(out));`,
        output: "[1, 2, 3, 4, 7, 8, 9]" },
      { task: "**Maximum subarray sum** (Kadane's algorithm) for `{-2, 1, -3, 4, -1, 2, 1, -5, 4}`. Print `6`.", lang: "java",
        solution: java`int[] a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
int best = a[0], current = a[0];
for (int i = 1; i < a.length; i++) {
    current = Math.max(a[i], current + a[i]);
    best = Math.max(best, current);
}
System.out.println(best);`,
        output: "6" },
    ],
    quiz: [
      { q: "Why use `long` in the missing-number sum?", options: ["Speed", "n(n+1)/2 can overflow int for large n", "Java requires it", "To allow negatives"], answer: 1, why: "For n around 70,000 and up, the sum exceeds Integer.MAX_VALUE." },
      { q: "`set.add(x)` returns false when…", options: ["x is null", "x was already in the set", "The set is full", "Never"], answer: 1, why: "Sets reject duplicates and report it." },
    ],
  },

  /* ───────────── Counting ───────────── */
  {
    slug: "counting-characters-and-words",
    title: "Counting characters and words",
    minutes: 20,
    objectives: [
      "Count characters and words with a Map",
      "Order results by count",
      "Use Java streams for concise counting",
    ],
    blocks: [
      { type: "p", text: "Counting is the most reused pattern in coding rounds, and in real test code: counting failures by error type, log lines by level, or links by status code. The core is always the same: **walk once, update a Map**." },
      { type: "code", lang: "java", code: java`import java.util.*;

String text = "Selenium";
Map<Character, Integer> counts = new LinkedHashMap<>();
for (char c : text.toLowerCase().toCharArray()) {
    counts.put(c, counts.getOrDefault(c, 0) + 1);
}
System.out.println(counts);

for (Map.Entry<Character, Integer> e : counts.entrySet()) {
    if (e.getValue() > 1) System.out.println("Repeated: " + e.getKey() + " x" + e.getValue());
}` },
      { type: "code", lang: "text", caption: "Output", code: java`{s=1, e=2, l=1, n=1, i=1, u=1, m=1}
Repeated: e x2` },
      { type: "h", text: "Word frequency, sorted by count" },
      { type: "code", lang: "java", code: java`import java.util.*;

String log = "timeout error timeout retry error timeout ok";
Map<String, Integer> freq = new HashMap<>();
for (String w : log.split("\\s+")) freq.merge(w, 1, Integer::sum);

List<Map.Entry<String, Integer>> entries = new ArrayList<>(freq.entrySet());
entries.sort(Map.Entry.<String, Integer>comparingByValue().reversed()
        .thenComparing(Map.Entry.comparingByKey()));       // tie-break alphabetically
for (Map.Entry<String, Integer> e : entries) {
    System.out.println(e.getKey() + " " + e.getValue());
}` },
      { type: "code", lang: "text", caption: "Output", code: java`timeout 3
error 2
ok 1
retry 1` },
      { type: "h", text: "The same with streams" },
      { type: "p", text: "Streams (Java 8+) express “group and count” in one statement. Know both styles: some interviewers ask for loops, others are impressed by streams." },
      { type: "code", lang: "java", code: java`import java.util.*;
import java.util.function.Function;
import java.util.stream.*;

List<String> statuses = List.of("PASS", "FAIL", "PASS", "SKIP", "PASS", "FAIL");
Map<String, Long> byStatus = statuses.stream()
        .collect(Collectors.groupingBy(Function.identity(), TreeMap::new, Collectors.counting()));
System.out.println(byStatus);

String sentence = "Automation saves time";
long vowels = sentence.toLowerCase().chars().filter(c -> "aeiou".indexOf(c) >= 0).count();
System.out.println("Vowels: " + vowels);

String longest = Arrays.stream(sentence.split(" ")).max(Comparator.comparingInt(String::length)).orElse("");
System.out.println("Longest word: " + longest);` },
      { type: "code", lang: "text", caption: "Output", code: java`{FAIL=2, PASS=3, SKIP=1}
Vowels: 10
Longest word: Automation` },
      { type: "callout", tone: "interview", title: "Count words: watch the edge cases", text: "`\"  \".split(\" \")` and multiple spaces produce empty strings. Use `trim()` and `split(\"\\\\s+\")`, and return 0 for a blank input. Mention it before the interviewer does." },
    ],
    keyPoints: [
      "Walk once and update a Map: getOrDefault + 1, or merge(k, 1, Integer::sum).",
      "LinkedHashMap keeps first-seen order; TreeMap sorts by key.",
      "Sort entries by value with Map.Entry.comparingByValue().",
      "Streams: groupingBy + counting.",
    ],
    practice: [
      { task: "Count the words in `\"  Test   early,  test   often  \"` (handle extra spaces). Print `4`.", lang: "java",
        solution: java`String s = "  Test   early,  test   often  ";
String t = s.trim();
System.out.println(t.isEmpty() ? 0 : t.split("\\s+").length);`,
        output: "4" },
      { task: "Find the most frequent character in `\"regression\"`. Three characters (r, e, s) appear twice; on a tie, report the one that appears **first** in the string. Print `r=2`.", lang: "java",
        solution: java`import java.util.*;

String s = "regression";
Map<Character, Integer> counts = new LinkedHashMap<>();
for (char c : s.toCharArray()) counts.merge(c, 1, Integer::sum);
char best = s.charAt(0);
for (Map.Entry<Character, Integer> e : counts.entrySet()) {
    if (e.getValue() > counts.get(best)) best = e.getKey();
}
System.out.println(best + "=" + counts.get(best));`,
        output: "r=2" },
      { task: "Count uppercase letters, lowercase letters and digits in `\"QAArena2026v1\"` and print `upper=3 lower=5 digits=5`.", lang: "java",
        solution: java`String s = "QAArena2026v1";
int up = 0, low = 0, dig = 0;
for (char c : s.toCharArray()) {
    if (Character.isUpperCase(c)) up++;
    else if (Character.isLowerCase(c)) low++;
    else if (Character.isDigit(c)) dig++;
}
System.out.println("upper=" + up + " lower=" + low + " digits=" + dig);`,
        output: "upper=3 lower=5 digits=5" },
    ],
    quiz: [
      { q: "Which map keeps characters in first-seen order?", options: ["HashMap", "TreeMap", "LinkedHashMap", "Hashtable"], answer: 2, why: "LinkedHashMap preserves insertion order." },
      { q: "`map.merge(k, 1, Integer::sum)` does what?", options: ["Sets k to 1", "Adds 1 to k's count, starting at 1", "Removes k", "Doubles k"], answer: 1, why: "Inserts 1 if absent, otherwise sums with the existing value." },
    ],
  },

  /* ───────────── Tricky output ───────────── */
  {
    slug: "tricky-java-output-questions",
    title: "Tricky Java output questions",
    minutes: 20,
    objectives: [
      "Predict the output of common Java trick questions",
      "Explain the rule behind each one",
    ],
    blocks: [
      { type: "p", text: "“What does this print?” questions test whether you really know the language rules. Cover the output, predict it, then check. Each one below is real, runnable Java." },
      { type: "h", text: "1. String concatenation order" },
      { type: "code", lang: "java", code: java`System.out.println(1 + 2 + "3" + 4 + 5);
System.out.println("" + 'a' + 'b');
System.out.println('a' + 'b');` },
      { type: "code", lang: "text", caption: "Output", code: java`3345
ab
195` },
      { type: "p", text: "Evaluation runs left to right: `1 + 2` is numeric (3), then everything after the String is concatenation. Two `char`s added together are **numbers** (97 + 98)." },
      { type: "h", text: "2. Integer cache" },
      { type: "code", lang: "java", code: java`Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println(a == b);
System.out.println(c == d);
System.out.println(c.equals(d));` },
      { type: "code", lang: "text", caption: "Output", code: java`true
false
true` },
      { type: "p", text: "Autoboxing reuses cached `Integer` objects for −128..127. Outside that range you get separate objects, so `==` (reference comparison) fails. Always compare wrapper objects with `equals`." },
      { type: "h", text: "3. Integer division and overflow" },
      { type: "code", lang: "java", code: java`System.out.println(7 / 2);
System.out.println(7 / 2.0);
System.out.println(Integer.MAX_VALUE + 1);
System.out.println(0.1 + 0.2 == 0.3);
System.out.println((int) 3.99);` },
      { type: "code", lang: "text", caption: "Output", code: java`3
3.5
-2147483648
false
3` },
      { type: "h", text: "4. Post- and pre-increment" },
      { type: "code", lang: "java", code: java`int i = 5;
int j = i++ + ++i;      // 5 + 7
System.out.println(i + " " + j);
int x = 10;
x = x++;                // x++ returns 10, then x is assigned 10
System.out.println(x);` },
      { type: "code", lang: "text", caption: "Output", code: java`7 12
10` },
      { type: "h", text: "5. finally and return" },
      { type: "code", lang: "java", code: java`public class Main {
    static int test() {
        int x = 1;
        try {
            return x;           // value 1 is saved for return
        } finally {
            x = 99;             // changes the variable, not the saved value
            System.out.println("finally x=" + x);
        }
    }

    public static void main(String[] args) {
        System.out.println(test());
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`finally x=99
1` },
      { type: "h", text: "6. String immutability and equality" },
      { type: "code", lang: "java", code: java`String s = "qa";
s.concat("arena");
System.out.println(s);
String t = "qa" + "arena";
String u = "qaarena";
String part = "qa";
String v = part + "arena";          // built at runtime
System.out.println((t == u) + " " + (u == v) + " " + u.equals(v));` },
      { type: "code", lang: "text", caption: "Output", code: java`qa
true false true` },
      { type: "h", text: "7. Static vs instance dispatch" },
      { type: "code", lang: "java", code: java`class A {
    static String s() { return "A.static"; }
    String i() { return "A.instance"; }
}

class B extends A {
    static String s() { return "B.static"; }
    @Override
    String i() { return "B.instance"; }
}

public class Main {
    public static void main(String[] args) {
        A obj = new B();
        System.out.println(obj.s() + " " + obj.i());
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "A.static B.instance" },
      { type: "h", text: "8. Switch fall-through and char arithmetic" },
      { type: "code", lang: "java", code: java`int n = 1;
switch (n) {
    case 1: System.out.print("one ");
    case 2: System.out.print("two ");
        break;
    case 3: System.out.print("three ");
}
System.out.println();
char c = 'A';
c += 2;
System.out.println(c);
System.out.println((char) ('a' + 25));` },
      { type: "code", lang: "text", caption: "Output", code: java`one two
C
z` },
      { type: "h", text: "9. Arrays and equality" },
      { type: "code", lang: "java", code: java`import java.util.Arrays;

int[] p = {1, 2, 3};
int[] q = {1, 2, 3};
System.out.println(p == q);
System.out.println(p.equals(q));
System.out.println(Arrays.equals(p, q));
System.out.println(Arrays.asList(1, 2, 3).equals(Arrays.asList(1, 2, 3)));` },
      { type: "code", lang: "text", caption: "Output", code: java`false
false
true
true` },
      { type: "callout", tone: "tip", title: "How to answer under pressure", text: "Say the rule as you go: “left to right, so 1 + 2 is 3, then String concatenation…”. A wrong final answer with correct reasoning often scores better than a lucky guess." },
    ],
    keyPoints: [
      "+ evaluates left to right; numbers add until a String appears.",
      "Compare wrappers and Strings with equals; == compares references.",
      "Integer division truncates; int overflow wraps around.",
      "finally runs before the return completes, but can't change an already-evaluated primitive return value.",
      "Static methods use the variable's type; instance methods use the object's.",
    ],
    practice: [
      { task: "Predict, then run: `System.out.println(10 + 20 + \"QA\" + 10 + 20);` and `System.out.println(\"QA\" + (10 + 20));`.", lang: "java",
        solution: java`System.out.println(10 + 20 + "QA" + 10 + 20);
System.out.println("QA" + (10 + 20));`,
        output: java`30QA1020
QA30` },
      { task: "Predict, then run: `String a = null; System.out.println(a + \"!\");` and `System.out.println(\"abc\".compareTo(\"abd\"));`.", lang: "java",
        solution: java`String a = null;
System.out.println(a + "!");
System.out.println("abc".compareTo("abd"));`,
        output: java`null!
-1` },
      { task: "Predict, then run: `int[] arr = new int[3]; arr[1] += 5; System.out.println(arr[0] + arr[1] + arr[2]);` and `System.out.println(Math.round(2.5) + \" \" + Math.round(-2.5));`.", lang: "java",
        solution: java`int[] arr = new int[3];
arr[1] += 5;
System.out.println(arr[0] + arr[1] + arr[2]);
System.out.println(Math.round(2.5) + " " + Math.round(-2.5));`,
        output: java`5
3 -2` },
    ],
    quiz: [
      { q: "`Integer a = 200, b = 200; a == b` is…", options: ["true", "false", "Compile error", "Exception"], answer: 1, why: "200 is outside the Integer cache, so they're different objects." },
      { q: "`System.out.println('a' + 1);` prints…", options: ["a1", "b", "98", "Error"], answer: 2, why: "char + int is numeric: 97 + 1." },
      { q: "`int x = 5; x = x++;` x is now…", options: ["5", "6", "4", "Undefined"], answer: 0, why: "x++ evaluates to 5, which is assigned back." },
    ],
  },
];

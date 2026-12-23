import type { Lesson } from "../types";
import { applySplits } from "../split";
import { javaSplits } from "../splits/java";

const java = String.raw;

const javaCollectionsRaw: Lesson[] = [
  /* ───────────── List, Set, Map ───────────── */
  {
    slug: "list-set-and-map",
    title: "List, Set and Map",
    minutes: 16,
    objectives: [
      "Choose between List, Set and Map for a job",
      "Use ArrayList, HashSet, LinkedHashSet, TreeSet, HashMap and TreeMap",
      "Iterate safely, and remove while iterating without ConcurrentModificationException",
    ],
    blocks: [
      { type: "p", text: "Arrays have a fixed size. The **Collections Framework** (`java.util`) gives you containers that grow and shrink, plus ready-made algorithms. Three interfaces cover almost everything a tester writes." },
      { type: "table", head: ["Interface", "Holds", "Duplicates?", "Order", "Typical use"], rows: [
        ["`List`", "Values by position", "Yes", "Insertion order, by index", "Test steps, search results, all links on a page"],
        ["`Set`", "Unique values", "No", "Depends on implementation", "Unique error codes, removing duplicate IDs"],
        ["`Map`", "Key → value pairs", "Keys unique", "Depends on implementation", "Config, headers, JSON-like data, counting"],
      ] },
      { type: "h", text: "List: ArrayList" },
      { type: "code", lang: "java", code: java`import java.util.*;

List<String> steps = new ArrayList<>();
steps.add("Open login page");
steps.add("Enter credentials");
steps.add("Click Sign in");
steps.add(1, "Accept cookies");               // insert at index 1

System.out.println(steps);
System.out.println(steps.size() + " steps, second = " + steps.get(1));
System.out.println(steps.contains("Click Sign in") + " " + steps.indexOf("Click Sign in"));
steps.remove("Accept cookies");
steps.set(0, "Open /login");
System.out.println(steps);

List<Integer> times = new ArrayList<>(List.of(610, 320, 1450, 480));
Collections.sort(times);
System.out.println(times + " max=" + Collections.max(times));` },
      { type: "code", lang: "text", caption: "Output", code: java`[Open login page, Accept cookies, Enter credentials, Click Sign in]
4 steps, second = Accept cookies
true 3
[Open /login, Enter credentials, Click Sign in]
[320, 480, 610, 1450] max=1450` },
      { type: "callout", tone: "tip", title: "List.of is read-only", text: "`List.of(...)` makes an **immutable** list: `add` throws `UnsupportedOperationException`. Wrap it in `new ArrayList<>(List.of(...))` when you need to change it." },
      { type: "table", head: ["", "ArrayList", "LinkedList"], rows: [
        ["Backed by", "A resizable array", "Linked nodes"],
        ["get(i)", "Fast, O(1)", "Slow, O(n)"],
        ["Insert/remove in the middle", "Slower (shifts elements)", "Fast once you're at the node"],
        ["Use", "Almost always", "Queues/deques; rarely in tests"],
      ] },
      { type: "h", text: "Set: unique values" },
      { type: "code", lang: "java", code: java`import java.util.*;

List<String> errors = List.of("E401", "E500", "E401", "E404", "E500");
Set<String> hash = new HashSet<>(errors);           // no guaranteed order
Set<String> linked = new LinkedHashSet<>(errors);   // keeps first-seen order
Set<String> tree = new TreeSet<>(errors);           // sorted
System.out.println(hash.size() + " unique");
System.out.println(linked);
System.out.println(tree);
System.out.println(linked.add("E401"));              // false: already present

Set<String> expected = new TreeSet<>(List.of("Home", "Orders", "Settings"));
Set<String> actual = new TreeSet<>(List.of("Home", "Orders", "Help"));
Set<String> missing = new TreeSet<>(expected);
missing.removeAll(actual);
Set<String> extra = new TreeSet<>(actual);
extra.removeAll(expected);
System.out.println("Missing: " + missing + ", unexpected: " + extra);` },
      { type: "code", lang: "text", caption: "Output", code: java`3 unique
[E401, E500, E404]
[E401, E404, E500]
false
Missing: [Settings], unexpected: [Help]` },
      { type: "h", text: "Map: key → value" },
      { type: "code", lang: "java", code: java`import java.util.*;

Map<String, String> headers = new LinkedHashMap<>();
headers.put("Content-Type", "application/json");
headers.put("Authorization", "Bearer abc123");
headers.put("Content-Type", "text/plain");          // same key: value replaced
System.out.println(headers);
System.out.println(headers.get("Authorization"));
System.out.println(headers.get("X-Trace-Id"));       // missing key -> null
System.out.println(headers.getOrDefault("X-Trace-Id", "none"));
System.out.println(headers.containsKey("Authorization"));

for (Map.Entry<String, String> e : headers.entrySet()) {
    System.out.println(e.getKey() + " = " + e.getValue());
}

Map<String, Integer> counts = new TreeMap<>();
for (String status : List.of("PASS", "FAIL", "PASS", "SKIP", "PASS")) {
    counts.put(status, counts.getOrDefault(status, 0) + 1);   // or counts.merge(status, 1, Integer::sum)
}
System.out.println(counts);` },
      { type: "code", lang: "text", caption: "Output", code: java`{Content-Type=text/plain, Authorization=Bearer abc123}
Bearer abc123
null
none
true
Content-Type = text/plain
Authorization = Bearer abc123
{FAIL=1, PASS=3, SKIP=1}` },
      { type: "table", head: ["Implementation", "Order", "null keys", "Notes"], rows: [
        ["`HashMap`", "None guaranteed", "One allowed", "Fastest general choice"],
        ["`LinkedHashMap`", "Insertion order", "One allowed", "Predictable printing/reporting"],
        ["`TreeMap`", "Sorted by key", "Not allowed", "Sorted reports"],
        ["`Hashtable`", "None", "Not allowed", "Legacy, synchronized"],
        ["`ConcurrentHashMap`", "None", "Not allowed", "Thread-safe; parallel test runs"],
      ] },
      { type: "h", text: "Removing while iterating" },
      { type: "code", lang: "java", code: java`import java.util.*;

List<String> tests = new ArrayList<>(List.of("login", "skip_payment", "search", "skip_refund"));
try {
    for (String t : tests) {
        if (t.startsWith("skip_")) tests.remove(t);   // modifying during for-each
    }
} catch (ConcurrentModificationException e) {
    System.out.println("ConcurrentModificationException");
}

tests = new ArrayList<>(List.of("login", "skip_payment", "search", "skip_refund"));
Iterator<String> it = tests.iterator();
while (it.hasNext()) {
    if (it.next().startsWith("skip_")) it.remove();   // safe
}
System.out.println(tests);

tests = new ArrayList<>(List.of("login", "skip_payment", "search"));
tests.removeIf(t -> t.startsWith("skip_"));          // simplest (Java 8+)
System.out.println(tests);` },
      { type: "code", lang: "text", caption: "Output", code: java`ConcurrentModificationException
[login, search]
[login, search]` },
      { type: "callout", tone: "interview", title: "Common collection questions", text: "List vs Set vs Map; ArrayList vs LinkedList; HashSet vs TreeSet; HashMap vs Hashtable vs ConcurrentHashMap; how to remove duplicates from a list (`new LinkedHashSet<>(list)`); how to avoid `ConcurrentModificationException` (Iterator.remove or removeIf)." },
    ],
    keyPoints: [
      "List = ordered with duplicates; Set = unique; Map = key → value.",
      "ArrayList, HashMap and HashSet are the defaults; Linked* keeps insertion order; Tree* sorts.",
      "Map.get on a missing key returns null; use getOrDefault.",
      "List.of / Set.of / Map.of are immutable.",
      "Don't remove inside a for-each; use Iterator.remove or removeIf.",
    ],
    practice: [
      { task: "Remove duplicates from `List.of(5, 3, 5, 1, 3, 9)` keeping first-seen order, and print `[5, 3, 1, 9]`.", lang: "java",
        solution: java`import java.util.*;

List<Integer> nums = List.of(5, 3, 5, 1, 3, 9);
List<Integer> unique = new ArrayList<>(new LinkedHashSet<>(nums));
System.out.println(unique);`,
        output: "[5, 3, 1, 9]" },
      { task: "Count how often each word appears in `\"pass fail pass skip pass fail\"` and print the counts sorted by word: `{fail=2, pass=3, skip=1}`.", lang: "java",
        solution: java`import java.util.*;

Map<String, Integer> counts = new TreeMap<>();
for (String w : "pass fail pass skip pass fail".split(" ")) {
    counts.merge(w, 1, Integer::sum);
}
System.out.println(counts);`,
        output: "{fail=2, pass=3, skip=1}" },
      { task: "Given expected IDs `[101, 102, 103, 104]` and IDs returned by an API `[102, 104, 105]`, print the missing and unexpected IDs: `Missing: [101, 103]` and `Unexpected: [105]`.", lang: "java",
        solution: java`import java.util.*;

Set<Integer> expected = new TreeSet<>(List.of(101, 102, 103, 104));
Set<Integer> actual = new TreeSet<>(List.of(102, 104, 105));
Set<Integer> missing = new TreeSet<>(expected);
missing.removeAll(actual);
Set<Integer> unexpected = new TreeSet<>(actual);
unexpected.removeAll(expected);
System.out.println("Missing: " + missing);
System.out.println("Unexpected: " + unexpected);`,
        output: java`Missing: [101, 103]
Unexpected: [105]` },
    ],
    quiz: [
      { q: "Which keeps elements sorted?", options: ["HashSet", "LinkedHashSet", "TreeSet", "ArrayList"], answer: 2, why: "TreeSet keeps natural (or comparator) order." },
      { q: "`map.put(\"a\", 1); map.put(\"a\", 2);` What's `map.get(\"a\")`?", options: ["1", "2", "[1, 2]", "Exception"], answer: 1, why: "Keys are unique; the second put replaces the value." },
      { q: "Safe way to remove items while looping over a List?", options: ["for-each + list.remove", "Iterator.remove() or removeIf", "Use an array", "It's impossible"], answer: 1, why: "Direct removal inside for-each throws ConcurrentModificationException." },
    ],
  },

  /* ───────────── Generics ───────────── */
  {
    slug: "generics",
    title: "Generics",
    minutes: 12,
    objectives: [
      "Read and write generic types like List<String> and Map<K, V>",
      "Write your own generic class and generic method",
      "Understand bounded types and type erasure at interview level",
    ],
    blocks: [
      { type: "p", text: "The `<String>` in `List<String>` is a **type parameter**. Generics let one class work with many types while the **compiler** checks you never mix them up. Without generics, a list holds `Object` and you'd need risky casts everywhere." },
      { type: "code", lang: "java", caption: "Won't compile: the compiler catches the wrong type", code: java`import java.util.*;

List<String> names = new ArrayList<>();
names.add("qa_user");
names.add(42);          // error: int cannot be converted to String` },
      { type: "h", text: "Your own generic class" },
      { type: "code", lang: "java", code: java`class ApiResponse<T> {                 // T is a placeholder for any type
    private final int status;
    private final T body;

    ApiResponse(int status, T body) {
        this.status = status;
        this.body = body;
    }

    int status() { return status; }
    T body() { return body; }
}

record User(String name, String role) {}

public class Main {
    public static void main(String[] args) {
        ApiResponse<User> user = new ApiResponse<>(200, new User("asha", "admin"));
        ApiResponse<String> error = new ApiResponse<>(404, "Not found");

        User u = user.body();                       // no cast needed
        System.out.println(user.status() + " " + u.name() + " " + u.role());
        System.out.println(error.status() + " " + error.body().toUpperCase());
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`200 asha admin
404 NOT FOUND` },
      { type: "h", text: "Generic methods and bounds" },
      { type: "code", lang: "java", code: java`import java.util.*;

public class Main {
    static <T> T firstOrDefault(List<T> items, T fallback) {
        return items.isEmpty() ? fallback : items.get(0);
    }

    static <T extends Comparable<T>> T maxOf(List<T> items) {   // bounded: T must be comparable
        T best = items.get(0);
        for (T item : items) {
            if (item.compareTo(best) > 0) best = item;
        }
        return best;
    }

    static double sum(List<? extends Number> nums) {             // wildcard: any Number subtype
        double total = 0;
        for (Number n : nums) total += n.doubleValue();
        return total;
    }

    public static void main(String[] args) {
        System.out.println(firstOrDefault(List.of("chrome", "edge"), "firefox"));
        System.out.println(firstOrDefault(new ArrayList<String>(), "firefox"));
        System.out.println(maxOf(List.of(320, 1450, 610)));
        System.out.println(maxOf(List.of("beta", "alpha", "gamma")));
        System.out.println(sum(List.of(1, 2, 3)) + " " + sum(List.of(1.5, 2.5)));
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`chrome
firefox
1450
gamma
6.0 4.0` },
      { type: "table", head: ["Syntax", "Meaning"], rows: [
        ["`class Box<T>`", "Generic class with type parameter T"],
        ["`<T> T pick(...)`", "Generic method"],
        ["`<T extends Number>`", "T must be Number or a subclass (upper bound)"],
        ["`List<?>`", "List of some unknown type (read-only in practice)"],
        ["`List<? extends Number>`", "Read Numbers from it"],
        ["`List<? super Integer>`", "Write Integers into it"],
      ] },
      { type: "list", items: [
        "Type arguments must be **objects**: `List<Integer>`, not `List<int>`. Java autoboxes `int` ↔ `Integer` for you.",
        "`List<Integer>` is **not** a `List<Number>`, even though Integer is a Number. That's why wildcards exist.",
      ] },
      { type: "callout", tone: "interview", title: "Type erasure", text: "Generics exist only at **compile time**. The compiler checks types, then erases them, so at runtime a `List<String>` and a `List<Integer>` are both just `List`. Consequences: you can't write `new T()`, `T[]` or `instanceof List<String>`." },
    ],
    keyPoints: [
      "Generics give compile-time type safety and remove casts.",
      "Type parameters take objects: Integer, not int.",
      "<T extends X> bounds T; ? extends / ? super are wildcards.",
      "Generic types are erased at runtime.",
    ],
    practice: [
      { task: "Write a generic class `Pair<A, B>` with `first()` and `second()`, and a `toString()` returning `(first, second)`. Print `new Pair<>(\"timeout\", 30)` as `(timeout, 30)`.", lang: "java",
        solution: java`class Pair<A, B> {
    private final A first;
    private final B second;

    Pair(A first, B second) {
        this.first = first;
        this.second = second;
    }

    A first() { return first; }
    B second() { return second; }

    @Override
    public String toString() {
        return "(" + first + ", " + second + ")";
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Pair<>("timeout", 30));
    }
}`,
        output: "(timeout, 30)" },
    ],
    quiz: [
      { q: "Can you write `List<int>`?", options: ["Yes", "No, use List<Integer>", "Only in Java 21", "Only for arrays"], answer: 1, why: "Type arguments must be reference types." },
      { q: "What does type erasure mean?", options: ["Generics are removed after compile-time checking", "Types are deleted from source", "Generic code is slower", "Lists lose their elements"], answer: 0, why: "Generic type info isn't available at runtime." },
    ],
  },

  /* ───────────── HashMap internals ───────────── */
  {
    slug: "hashmap-internals-for-interviews",
    title: "HashMap internals for interviews",
    minutes: 13,
    objectives: [
      "Explain how HashMap stores and finds entries",
      "Explain the equals/hashCode contract and what breaks without it",
      "Answer load factor, collision and treeification questions",
    ],
    blocks: [
      { type: "p", text: "“How does HashMap work internally?” appears in a huge share of Java SDET interviews. Here is the answer in the order you should say it." },
      { type: "h", text: "1. Buckets" },
      { type: "p", text: "A HashMap is an **array of buckets** (16 by default). To store a key, Java calls `key.hashCode()`, mixes the bits, and turns the result into a bucket index (`hash & (capacity - 1)`). The entry (key, value, hash) goes in that bucket." },
      { type: "h", text: "2. Collisions" },
      { type: "p", text: "Different keys can land in the same bucket: a **collision**. The bucket then holds a small linked list of entries. On `get`, Java finds the bucket from the hash, then walks it comparing keys with **`equals()`**." },
      { type: "h", text: "3. Treeification (Java 8+)" },
      { type: "p", text: "If one bucket grows past **8** entries (and the table has at least 64 buckets), its list becomes a **red-black tree**, so the worst-case lookup in that bucket drops from O(n) to O(log n)." },
      { type: "h", text: "4. Resizing" },
      { type: "p", text: "When size exceeds capacity × **load factor (0.75)**, so after 12 entries in a 16-bucket map, the array **doubles** and entries are redistributed. Average `get`/`put` stays O(1)." },
      { type: "h", text: "The equals and hashCode contract" },
      { type: "list", items: [
        "If `a.equals(b)` is true, then `a.hashCode() == b.hashCode()` **must** be true.",
        "Equal hash codes don't require equal objects (that's just a collision).",
        "Override **both** or **neither**. Use the same fields in both.",
      ] },
      { type: "code", lang: "java", code: java`import java.util.*;

class BadKey {                       // overrides equals but NOT hashCode
    final String id;
    BadKey(String id) { this.id = id; }

    @Override
    public boolean equals(Object o) {
        return o instanceof BadKey k && k.id.equals(id);
    }
}

class GoodKey {
    final String id;
    GoodKey(String id) { this.id = id; }

    @Override
    public boolean equals(Object o) {
        return o instanceof GoodKey k && k.id.equals(id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}

public class Main {
    public static void main(String[] args) {
        Map<BadKey, String> bad = new HashMap<>();
        bad.put(new BadKey("TC-1"), "PASS");
        System.out.println(bad.get(new BadKey("TC-1")));      // different hash -> wrong bucket

        Map<GoodKey, String> good = new HashMap<>();
        good.put(new GoodKey("TC-1"), "PASS");
        System.out.println(good.get(new GoodKey("TC-1")));

        Set<BadKey> set = new HashSet<>(List.of(new BadKey("A"), new BadKey("A")));
        System.out.println("BadKey set size: " + set.size());   // "duplicates" survive
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`null
PASS
BadKey set size: 2` },
      { type: "callout", tone: "tip", title: "Records do it for you", text: "A `record` automatically generates `equals`, `hashCode` and `toString` from its fields, which makes it a perfect map key or test-data object: `record TestKey(String suite, String id) {}`." },
      { type: "h", text: "Quick-fire follow-ups" },
      { type: "table", head: ["Question", "Answer"], rows: [
        ["Null key allowed?", "One null key in HashMap (stored in bucket 0); none in Hashtable, TreeMap or ConcurrentHashMap"],
        ["Is HashMap thread-safe?", "No. Use ConcurrentHashMap for parallel tests"],
        ["Iteration order?", "Not guaranteed; use LinkedHashMap for insertion order"],
        ["Why should keys be immutable?", "If a key's fields change after insertion, its hashCode changes and the entry can't be found"],
        ["Default capacity / load factor?", "16 / 0.75"],
        ["Why is String a great key?", "Immutable, with a cached hashCode"],
      ] },
    ],
    keyPoints: [
      "HashMap = array of buckets; index derived from hashCode.",
      "Collisions share a bucket; equals() finds the right entry.",
      "Buckets with more than 8 entries become red-black trees (Java 8+).",
      "Resizes (doubles) past capacity × 0.75.",
      "Override equals and hashCode together, using the same fields.",
    ],
    practice: [
      { task: "Use a `record Locator(String page, String name)` as a HashMap key mapping to a CSS selector. Put `(login, submit) → button#signin`, then look it up with a **new** record instance and print `button#signin`.", lang: "java",
        solution: java`import java.util.*;

public class Main {
    record Locator(String page, String name) {}

    public static void main(String[] args) {
        Map<Locator, String> locators = new HashMap<>();
        locators.put(new Locator("login", "submit"), "button#signin");
        System.out.println(locators.get(new Locator("login", "submit")));
    }
}`,
        output: "button#signin" },
    ],
    quiz: [
      { q: "Default load factor of HashMap?", options: ["0.5", "0.75", "1.0", "2.0"], answer: 1, why: "It resizes once 75% full." },
      { q: "If you override equals but not hashCode, HashMap.get with an equal key usually…", options: ["Works", "Returns null", "Throws", "Returns the first entry"], answer: 1, why: "The equal key hashes to a different bucket." },
      { q: "What happens to a bucket with more than 8 entries (Java 8+)?", options: ["Error", "It becomes a red-black tree", "Map resizes to 1024", "Entries are dropped"], answer: 1, why: "Treeification improves worst-case lookups." },
    ],
  },

  /* ───────────── Exceptions ───────────── */
  {
    slug: "exception-handling-checked-vs-unchecked",
    title: "Exception handling: checked vs unchecked",
    minutes: 15,
    objectives: [
      "Use try, catch, finally and try-with-resources",
      "Tell checked from unchecked exceptions and handle each correctly",
      "Read the exception hierarchy and know the ones testers meet",
    ],
    blocks: [
      { type: "p", text: "An **exception** is an object Java throws when something goes wrong. If no code catches it, the program (or test) stops with a stack trace. Catching it lets you recover, retry, or report it clearly." },
      { type: "code", lang: "java", code: java`String[] inputs = {"42", "abc", null};
for (String in : inputs) {
    try {
        int n = Integer.parseInt(in.trim());
        System.out.println("Parsed " + n);
    } catch (NumberFormatException e) {
        System.out.println("Not a number: " + in);
    } catch (NullPointerException e) {
        System.out.println("Input was null");
    } finally {
        System.out.println("  (checked one input)");    // always runs
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Parsed 42
  (checked one input)
Not a number: abc
  (checked one input)
Input was null
  (checked one input)` },
      { type: "h", text: "The hierarchy" },
      { type: "code", lang: "text", caption: "Exception hierarchy (simplified)", code: java`Throwable
├── Error                          serious JVM problems: don't catch
│   ├── OutOfMemoryError
│   └── StackOverflowError
└── Exception
    ├── IOException                checked
    ├── InterruptedException       checked
    └── RuntimeException           unchecked
        ├── NullPointerException
        ├── ArithmeticException
        ├── IllegalArgumentException
        │   └── NumberFormatException
        ├── IndexOutOfBoundsException
        └── ClassCastException` },
      { type: "table", head: ["", "Checked", "Unchecked"], rows: [
        ["Extends", "`Exception` (not RuntimeException)", "`RuntimeException`"],
        ["Compiler forces handling?", "**Yes**: catch it or declare `throws`", "No"],
        ["Represents", "Recoverable outside problems (file, network, waiting)", "Programming bugs or bad input"],
        ["Examples", "`IOException`, `InterruptedException`, `SQLException`", "`NullPointerException`, `IllegalArgumentException`, Selenium's `NoSuchElementException`"],
      ] },
      { type: "code", lang: "java", caption: "Won't compile: a checked exception is neither caught nor declared", code: java`import java.nio.file.*;

String text = Files.readString(Path.of("config.properties"));` },
      { type: "code", lang: "java", code: java`import java.io.IOException;
import java.nio.file.*;

public class Main {
    // Option 1: declare it and let the caller decide
    static String readConfig(String file) throws IOException {
        return Files.readString(Path.of(file));
    }

    public static void main(String[] args) {
        // Option 2: catch it where you can do something useful
        try {
            System.out.println(readConfig("missing.properties"));
        } catch (IOException e) {
            System.out.println("Config not found, using defaults (" + e.getClass().getSimpleName() + ")");
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "Config not found, using defaults (NoSuchFileException)" },
      { type: "h", text: "try-with-resources" },
      { type: "p", text: "Anything that implements `AutoCloseable` (files, database connections, streams) can be opened in the `try (...)` brackets, and Java closes it automatically, even if an exception is thrown." },
      { type: "code", lang: "java", code: java`class FakeConnection implements AutoCloseable {
    FakeConnection() { System.out.println("DB connection opened"); }
    String query(String sql) {
        if (sql.contains("DROP")) throw new IllegalStateException("Refusing destructive SQL");
        return "3 rows";
    }
    @Override
    public void close() { System.out.println("DB connection closed"); }
}

public class Main {
    public static void main(String[] args) {
        try (FakeConnection db = new FakeConnection()) {
            System.out.println(db.query("SELECT * FROM orders"));
            db.query("DROP TABLE orders");
        } catch (IllegalStateException e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`DB connection opened
3 rows
DB connection closed
Caught: Refusing destructive SQL` },
      { type: "h", text: "Good habits" },
      { type: "list", items: [
        "Catch the **most specific** exception first; a broad `catch (Exception e)` before a specific one won't even compile.",
        "**Never swallow** an exception with an empty catch: a test that hides a failure reports a false pass.",
        "Multi-catch: `catch (IOException | InterruptedException e)`.",
        "Use `throw` to raise one, `throws` to declare one.",
      ] },
      { type: "callout", tone: "interview", title: "final vs finally vs finalize", text: "`final`: keyword for constants, no overriding, no subclassing. `finally`: block that always runs after try/catch (cleanup such as `driver.quit()`). `finalize()`: deprecated garbage-collection hook; don't use it. And a classic trick: `finally` still runs even when the `try` block executes `return`." },
    ],
    keyPoints: [
      "try / catch / finally; finally always runs (cleanup).",
      "Checked exceptions must be caught or declared with throws; unchecked needn't be.",
      "RuntimeException and its subclasses are unchecked.",
      "try-with-resources closes AutoCloseable objects automatically.",
      "Catch specific exceptions; never swallow failures in tests.",
    ],
    practice: [
      { task: "Write `static int safeDivide(int a, int b)` that returns `a / b`, or −1 when b is 0 (catch `ArithmeticException`). Print `safeDivide(10, 2)` and `safeDivide(5, 0)` on one line: `5 -1`.", lang: "java",
        solution: java`public class Main {
    static int safeDivide(int a, int b) {
        try {
            return a / b;
        } catch (ArithmeticException e) {
            return -1;
        }
    }

    public static void main(String[] args) {
        System.out.println(safeDivide(10, 2) + " " + safeDivide(5, 0));
    }
}`,
        output: "5 -1" },
      { task: "Predict the output, then run: a method `static int f()` with `try { return 1; } finally { System.out.println(\"finally runs\"); }`, printed from main.", lang: "java",
        solution: java`public class Main {
    static int f() {
        try {
            return 1;
        } finally {
            System.out.println("finally runs");
        }
    }

    public static void main(String[] args) {
        System.out.println(f());
    }
}`,
        output: java`finally runs
1` },
    ],
    quiz: [
      { q: "Which is a checked exception?", options: ["NullPointerException", "IOException", "ArithmeticException", "ClassCastException"], answer: 1, why: "IOException extends Exception, not RuntimeException." },
      { q: "When does a finally block NOT run?", options: ["After return in try", "After an exception", "If the JVM exits (System.exit) or crashes", "After catch"], answer: 2, why: "Otherwise finally always runs." },
      { q: "Selenium's NoSuchElementException is…", options: ["Checked", "Unchecked (a RuntimeException)", "An Error", "Not an exception"], answer: 1, why: "WebDriverException extends RuntimeException." },
    ],
  },

  /* ───────────── Custom exceptions ───────────── */
  {
    slug: "custom-exceptions-in-frameworks",
    title: "Custom exceptions in frameworks",
    minutes: 11,
    objectives: [
      "Create checked and unchecked custom exceptions",
      "Wrap low-level exceptions with useful context (exception chaining)",
      "Use exceptions to make framework failures easy to diagnose",
    ],
    blocks: [
      { type: "p", text: "A failure that reads `NullPointerException at line 214` costs someone an hour. One that reads `ElementNotReadyException: 'Pay now' button not clickable after 10s on CheckoutPage` takes a minute. Custom exceptions turn framework failures into **diagnoses**." },
      { type: "code", lang: "java", code: java`// Unchecked: callers aren't forced to catch it, which suits test-framework failures
class ElementNotReadyException extends RuntimeException {
    ElementNotReadyException(String element, String page, int seconds) {
        super("'" + element + "' not clickable after " + seconds + "s on " + page);
    }
}

// Checked: the caller MUST handle a missing configuration file
class ConfigurationException extends Exception {
    ConfigurationException(String message, Throwable cause) {
        super(message, cause);                // keep the original exception as the cause
    }
}

public class Main {
    static void click(String element, boolean ready) {
        if (!ready) throw new ElementNotReadyException(element, "CheckoutPage", 10);
        System.out.println("Clicked " + element);
    }

    static String loadEnv(String value) throws ConfigurationException {
        try {
            return "port " + Integer.parseInt(value);
        } catch (NumberFormatException e) {
            throw new ConfigurationException("Invalid port in config.properties: '" + value + "'", e);
        }
    }

    public static void main(String[] args) {
        click("Add to cart", true);
        try {
            click("Pay now", false);
        } catch (ElementNotReadyException e) {
            System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        try {
            System.out.println(loadEnv("8080"));
            System.out.println(loadEnv("80eighty"));
        } catch (ConfigurationException e) {
            System.out.println(e.getMessage());
            System.out.println("  caused by " + e.getCause().getClass().getSimpleName());
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Clicked Add to cart
ElementNotReadyException: 'Pay now' not clickable after 10s on CheckoutPage
port 8080
Invalid port in config.properties: '80eighty'
  caused by NumberFormatException` },
      { type: "h", text: "Design guidelines" },
      { type: "list", items: [
        "Extend `RuntimeException` for framework and test failures (no `throws` clutter); extend `Exception` only when callers genuinely must recover.",
        "Name it after the problem and end with `Exception`.",
        "Put **context** in the message: element, page, timeout, expected vs actual.",
        "Always pass the original exception as the **cause** when wrapping, or the root stack trace is lost.",
        "Don't create a custom exception when a standard one fits (`IllegalArgumentException`, `IllegalStateException`).",
      ] },
      { type: "h", text: "A retry helper that uses them" },
      { type: "code", lang: "java", code: java`class RetryExhaustedException extends RuntimeException {
    RetryExhaustedException(String action, int attempts, Throwable last) {
        super(action + " failed after " + attempts + " attempts", last);
    }
}

public class Main {
    static int calls = 0;

    static String flakyApi() {
        calls++;
        if (calls < 3) throw new IllegalStateException("503 Service Unavailable");
        return "200 OK";
    }

    static String retry(String action, int attempts) {
        RuntimeException last = null;
        for (int i = 1; i <= attempts; i++) {
            try {
                return flakyApi();
            } catch (RuntimeException e) {
                last = e;
                System.out.println("Attempt " + i + ": " + e.getMessage());
            }
        }
        throw new RetryExhaustedException(action, attempts, last);
    }

    public static void main(String[] args) {
        System.out.println(retry("GET /health", 3));
        calls = -5;
        try {
            retry("GET /health", 2);
        } catch (RetryExhaustedException e) {
            System.out.println(e.getMessage() + " (last: " + e.getCause().getMessage() + ")");
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Attempt 1: 503 Service Unavailable
Attempt 2: 503 Service Unavailable
200 OK
Attempt 1: 503 Service Unavailable
Attempt 2: 503 Service Unavailable
GET /health failed after 2 attempts (last: 503 Service Unavailable)` },
      { type: "callout", tone: "interview", title: "“Have you created custom exceptions?”", text: "A strong answer names one: “In our framework, `FrameworkException` extends RuntimeException and wraps WebDriver errors with the page and element name, so the report shows exactly what failed. We always chain the cause.”" },
    ],
    keyPoints: [
      "Extend RuntimeException (unchecked) or Exception (checked).",
      "Messages should carry context: what, where, how long, expected vs actual.",
      "Chain the original exception as the cause when wrapping.",
      "Prefer standard exceptions when they already describe the problem.",
    ],
    practice: [
      { task: "Create `class AssertionMismatchException extends RuntimeException` whose constructor takes `field`, `expected`, `actual` and builds `status: expected 200 but was 500`. Throw it from a check and print the message.", lang: "java",
        solution: java`class AssertionMismatchException extends RuntimeException {
    AssertionMismatchException(String field, Object expected, Object actual) {
        super(field + ": expected " + expected + " but was " + actual);
    }
}

public class Main {
    static void check(String field, Object expected, Object actual) {
        if (!expected.equals(actual)) throw new AssertionMismatchException(field, expected, actual);
    }

    public static void main(String[] args) {
        try {
            check("status", 200, 500);
        } catch (AssertionMismatchException e) {
            System.out.println(e.getMessage());
        }
    }
}`,
        output: "status: expected 200 but was 500" },
    ],
    quiz: [
      { q: "To make a custom unchecked exception, extend…", options: ["Exception", "RuntimeException", "Error", "Throwable directly"], answer: 1, why: "RuntimeException subclasses are unchecked." },
      { q: "Why pass the original exception as the cause?", options: ["Required by Java", "To keep the root stack trace for debugging", "Speed", "To make it checked"], answer: 1, why: "Otherwise the real origin of the failure is lost." },
    ],
  },
];

export const javaCollections: Lesson[] = applySplits(javaCollectionsRaw, javaSplits);

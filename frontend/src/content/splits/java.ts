import type { Part } from "../split";

const p = (text: string) => ({ type: "p" as const, text });

/** How bundled Java lessons divide into one-concept lessons. Keys are the original lesson slugs. */
export const javaSplits: Record<string, Part[]> = {
  "variables-and-data-types": [
    {
      title: "Variables and primitive data types", minutes: 9,
      objectives: ["Declare variables with the eight primitive types and String", "Choose the right type for a value", "Make constants with final and let the compiler infer types with var"],
      sections: ["", "The eight primitive types", "Declaring, assigning, constants and var"],
      keyPoints: ["Declare as: type name = value;. Types are checked at compile time.", "int and double are the defaults; long needs L, float needs f.", "final makes a constant; var infers the type from the value on the right."],
      quiz: [1, 3], practice: [0],
    },
    {
      title: "Type casting and wrapper classes", minutes: 9,
      objectives: ["Convert between types with widening and casting", "Spot overflow, integer division and char arithmetic surprises", "Use wrapper classes and parse numbers from text"],
      lead: [p("Values often need to change type: a decimal price into a whole number, text from a form into a number, a primitive into an object a collection can hold. This lesson covers how Java converts, and the surprises that come with it.")],
      sections: ["Type conversion", "Three classic surprises", "Wrapper classes"],
      keyPoints: ["Widening is automatic; narrowing needs a (cast) and can lose data.", "int / int truncates; overflow wraps silently.", "Wrapper classes (Integer, Double…) let primitives live in collections.", "Integer.parseInt / Double.parseDouble convert text to numbers."],
      quiz: [0, 2], practice: [1, 2],
    },
  ],

  operators: [
    {
      title: "Arithmetic, assignment and increment operators", minutes: 8,
      objectives: ["Calculate with + - * / %", "Update variables with += and friends", "Predict pre- and post-increment results"],
      lead: [p("Operators are the symbols that do work on values. This lesson covers the ones that **calculate** and **update**; the next covers the ones that **compare** and **decide**.")],
      sections: ["Arithmetic and assignment", "Increment and decrement"],
      keyPoints: ["% gives the remainder; int division truncates toward zero.", "x += 5 is shorthand for x = x + 5.", "x++ uses then increments; ++x increments then uses."],
      quiz: [0, 2], practice: [0, 1],
    },
    {
      title: "Comparison, logical and ternary operators", minutes: 9,
      objectives: ["Compare values and combine conditions with && || !", "Pick between two values with the ternary operator", "Know why == shouldn't compare Strings"],
      lead: [p("Every check in a test is a yes/no question: *is the status 200? is the user logged in and the cart not empty?* These operators ask those questions and return a `boolean`.")],
      sections: ["Comparison and logical operators", "The ternary operator", "== vs equals() for Strings", "Precedence"],
      keyPoints: ["Comparisons return boolean; && and || combine them.", "&& and || short-circuit, which is useful for null checks.", "condition ? a : b picks one of two values.", "Compare Strings with equals(), never ==."],
      quiz: [1, { q: "What does `5 > 3 ? \"big\" : \"small\"` evaluate to?", options: ["\"big\"", "\"small\"", "true", "A compile error"], answer: 0, why: "The condition is true, so the value before the colon is chosen." }],
      practice: [2],
    },
  ],

  "reading-input-and-printing-output": [
    {
      title: "Printing and formatted output", minutes: 7,
      objectives: ["Print with print and println", "Format numbers and columns with printf and String.format"],
      lead: [p("Test code prints all the time: progress, results tables, debug values. `System.out.println` prints a value and a line break; `print` prints without the break. For anything more than one value, formatting keeps output readable.")],
      sections: ["Formatted output"],
      keyPoints: ["println adds a line break; print doesn't.", "printf / String.format: %s, %d, %.2f, %n and friends.", "Width and alignment (%-12s, %6d) line up report columns."],
      quiz: [0, { q: "What does `%n` do in printf?", options: ["Prints a number", "Prints a line break that suits the operating system", "Pads with zeros", "Prints null"], answer: 1, why: "%n is the portable newline; prefer it to \\n in printf." }],
      practice: [0],
    },
    {
      title: "Reading input with Scanner", minutes: 7,
      objectives: ["Read numbers and text with Scanner", "Avoid the nextInt() / nextLine() trap"],
      sections: ["Reading input with Scanner", "The nextInt() + nextLine() trap"],
      lead: [p("Programs often need data from outside: a user typing at a prompt, or a file piped in. `Scanner` reads that input piece by piece.")],
      keyPoints: ["Scanner(System.in) reads input: nextLine, next, nextInt, nextDouble.", "After nextInt(), call nextLine() once before reading a whole line.", "args holds command-line arguments."],
      quiz: [1, { q: "Which Scanner method reads a whole line of text, spaces included?", options: ["next()", "nextLine()", "nextWord()", "read()"], answer: 1, why: "next() stops at whitespace; nextLine() reads to the end of the line." }],
      practice: [1],
    },
  ],

  "if-else-and-switch": [
    {
      title: "if, else if and else", minutes: 8,
      objectives: ["Branch with if, else if and else", "Always use braces and avoid dangling-else bugs"],
      sections: [""],
      keyPoints: ["if (condition) { … } else if (…) { … } else { … }", "Only the first true branch runs.", "Always use braces, even for one line."],
      quiz: [
        { q: "What prints? `int x = 7; if (x > 5) { System.out.println(\"A\"); } else if (x > 3) { System.out.println(\"B\"); }`", options: ["A", "B", "A then B", "Nothing"], answer: 0, why: "Only the first branch whose condition is true runs." },
        { q: "Why use braces even for a one-line if?", options: ["The compiler requires them", "So a line added later can't silently fall outside the if", "They make code faster", "Without them else is not allowed"], answer: 1, why: "Without braces only the next statement belongs to the if." },
      ],
      practice: [0, 2],
    },
    {
      title: "switch statements and switch expressions", minutes: 8,
      objectives: ["Use the classic switch statement and avoid fall-through", "Use modern switch expressions that return a value"],
      lead: [p("When one value decides between many fixed options (an environment name, a browser, a status) a `switch` is clearer than a long `if / else if` chain.")],
      sections: ["Classic switch", "Modern switch expressions (Java 14+)"],
      keyPoints: ["switch matches one value against constants: int, char, String, enum.", "Classic switch needs break, or it falls through.", "Switch expressions (case X -> value) don't fall through and return a value."],
      quiz: [0, 1], practice: [1],
    },
  ],

  "for-while-and-do-while-loops": [
    {
      title: "for and for-each loops", minutes: 8,
      objectives: ["Write counting for loops", "Visit every element with the enhanced for-each loop", "Avoid off-by-one errors"],
      lead: [p("Loops repeat work. Use a `for` loop when you know how many times to repeat, or want to visit every item of an array or list.")],
      sections: ["The for loop", "Enhanced for (for-each)"],
      keyPoints: ["for (init; condition; update) for counting.", "for (Type x : collection) visits every element safely.", "Watch boundaries: i < length, not <=."],
      quiz: [0, { q: "Which loop suits visiting every element of an array when you don't need the index?", options: ["for-each", "do-while", "while", "switch"], answer: 0, why: "for-each is shorter and can't go out of bounds." }],
      practice: [0, 2],
    },
    {
      title: "while and do-while loops", minutes: 7,
      objectives: ["Repeat while a condition holds", "Know when do-while is the right choice", "Avoid infinite loops"],
      lead: [p("When you don't know in advance how many repetitions you need (retry until success, poll until ready, process digits until none are left) loop on a **condition** instead.")],
      sections: ["while", "do-while"],
      keyPoints: ["while checks first; do-while runs at least once.", "Something in the body must make the condition false eventually."],
      quiz: [1, { q: "`int n = 0; while (n < 3) { n++; }` What is n afterwards?", options: ["2", "3", "4", "0"], answer: 1, why: "The loop stops when n < 3 becomes false, at n = 3." }],
      practice: [1],
    },
  ],

  "parameters-return-values-and-pass-by-value": [
    {
      title: "Pass-by-value: primitives, arrays and objects", minutes: 9,
      objectives: ["Explain why Java is always pass-by-value", "Predict what happens when a method changes a primitive, an array or an object"],
      sections: ["", "Primitives: the method gets a copy of the value", "Arrays and objects: the method gets a copy of the reference"],
      keyPoints: ["Java is always pass-by-value.", "Primitives: the method can't affect the caller's variable.", "Objects/arrays: the method can change the object's contents, not the caller's reference."],
      quiz: [0, 1], practice: [0, 1],
    },
    {
      title: "Returning several values and varargs", minutes: 6,
      objectives: ["Return several results using an array, an object or a record", "Accept any number of arguments with varargs"],
      lead: [p("Two practical method questions come up quickly in test code: how do I hand back more than one result, and how do I accept a flexible number of arguments?")],
      sections: ["Returning more than one value", "Variable arguments (varargs)"],
      keyPoints: ["Return an array or a record to hand back several values.", "Type... name accepts any number of arguments as an array; it must be the last parameter."],
      quiz: [
        { q: "Inside `static int sum(int... nums)`, what type is nums?", options: ["int", "int[]", "List<Integer>", "Object"], answer: 1, why: "Varargs arrive in the method as an array." },
        { q: "A helper must return both a status code and a body. A clean way is to…", options: ["Use two return statements", "Return a record or small class holding both", "Store them in global variables", "It's impossible in Java"], answer: 1, why: "A method returns one value, but that value can be an object with several fields." },
      ],
    },
  ],

  "stringbuilder-and-common-string-methods": [
    {
      title: "Common String methods", minutes: 9,
      objectives: ["Use the String methods testers rely on most", "Split and join text"],
      lead: [p("Most test checks involve text: page titles, messages, IDs inside sentences. The `String` class has a method for nearly every job; these are the ones you'll use weekly.")],
      sections: ["The everyday toolkit", "split and join"],
      keyPoints: ["substring(start, end) excludes end; indexOf returns −1 when not found.", "trim, toLowerCase, contains, startsWith and replace clean and check text.", "split uses regex, so escape . | $ *; String.join rejoins."],
      quiz: [0, 1], practice: [0, 1],
    },
    {
      title: "StringBuilder", minutes: 6,
      objectives: ["Build strings efficiently with StringBuilder", "Know when it matters, and StringBuilder vs StringBuffer"],
      sections: ["StringBuilder"],
      lead: [p("Strings can't change, so every `+` makes a new one. When you build text piece by piece, `StringBuilder` does it in one growing buffer.")],
      keyPoints: ["StringBuilder is mutable: append, insert, reverse, deleteCharAt.", "Use StringBuilder when concatenating in loops.", "StringBuffer is the older, synchronized (thread-safe) version."],
      quiz: [2, { q: "What does `new StringBuilder(\"abc\").reverse().toString()` return?", options: ["\"abc\"", "\"cba\"", "\"[c, b, a]\"", "An error"], answer: 1, why: "reverse() reverses the builder's contents in place." }],
      practice: [2],
    },
  ],

  "static-and-final": [
    {
      title: "The static keyword", minutes: 7,
      objectives: ["Tell static (class-level) members from instance members", "Use static blocks for one-time setup"],
      lead: [p("Most fields and methods belong to an **object**: each page object has its own driver. Some things belong to the **class** itself and are shared by everyone. That's what `static` means.")],
      sections: ["static: belongs to the class", "Static initialiser blocks"],
      keyPoints: ["static members are shared by the class; instance members belong to each object.", "Static methods can't use this or instance fields directly.", "A static block runs once, when the class is first loaded."],
      quiz: [0, { q: "Can a static method use `this`?", options: ["Yes", "No: there is no current object", "Only inside constructors", "Only if the method is final"], answer: 1, why: "A static method runs without any object, so there is no this." }],
    },
    {
      title: "The final keyword", minutes: 6,
      objectives: ["Use final for constants and unchangeable references", "Know what final means on methods and classes"],
      sections: ["final: can't change"],
      lead: [p("`final` means “this can't change”. What exactly can't change depends on where you put it: a variable, a method or a class.")],
      keyPoints: ["static final = constant (UPPER_SNAKE_CASE).", "final reference: can't re-point, but the object can still change.", "final method: no overriding; final class: no subclassing."],
      quiz: [1, 2], practice: [0],
    },
  ],

  "list-set-and-map": [
    {
      title: "The Collections Framework and ArrayList", minutes: 8,
      objectives: ["Choose between List, Set and Map for a job", "Add, read, update and remove items in an ArrayList", "Remove while iterating without ConcurrentModificationException"],
      sections: ["", "List: ArrayList", "Removing while iterating"],
      keyPoints: ["List = ordered with duplicates; Set = unique; Map = key → value.", "ArrayList is the default List: add, get, set, remove, size.", "Don't remove inside a for-each; use Iterator.remove or removeIf."],
      quiz: [2, { q: "Which interface allows duplicates and keeps insertion order?", options: ["List", "Set", "Map", "TreeSet"], answer: 0, why: "A List keeps every element in the order added, duplicates included." }],
    },
    {
      title: "Sets: HashSet, LinkedHashSet and TreeSet", minutes: 6,
      objectives: ["Store unique values with a Set", "Pick HashSet, LinkedHashSet or TreeSet by the order you need", "Compare expected and actual collections with set operations"],
      sections: ["Set: unique values"],
      lead: [p("A **Set** keeps only unique values. That makes it the tool for removing duplicates and for comparing an expected collection with an actual one.")],
      keyPoints: ["HashSet: no order; LinkedHashSet: insertion order; TreeSet: sorted.", "add returns false for a value already present.", "retainAll / removeAll give intersection and difference."],
      quiz: [0, { q: "`new HashSet<>(List.of(1, 2, 2, 3)).size()` is…", options: ["4", "3", "2", "An error"], answer: 1, why: "The duplicate 2 is stored once." }],
      practice: [0, 2],
    },
    {
      title: "Maps: HashMap, LinkedHashMap and TreeMap", minutes: 7,
      objectives: ["Store and look up key → value pairs", "Read safely with getOrDefault and loop over entries", "Pick the Map implementation by the order you need"],
      sections: ["Map: key → value"],
      lead: [p("A **Map** stores pairs: a key and its value. Config settings, headers, counts per status and test data by ID all fit naturally in a map.")],
      keyPoints: ["put adds or replaces; get returns null for a missing key; use getOrDefault.", "HashMap: no order; LinkedHashMap: insertion order; TreeMap: sorted keys.", "List.of / Set.of / Map.of create immutable collections."],
      quiz: [1, { q: "`map.get(\"missing\")` on a HashMap without that key returns…", options: ["0", "null", "An exception", "An empty string"], answer: 1, why: "get returns null when the key isn't there." }],
      practice: [1],
    },
  ],

  "choosing-collections-arraylist-vs-linkedlist-hashmap-vs-treemap": [
    {
      title: "Choosing collections: ArrayList vs LinkedList, HashMap vs TreeMap", minutes: 10,
      objectives: ["Pick the right List, Set and Map implementation for a job", "Explain fail-fast iterators and the thread-safe alternatives"],
      sections: ["", "Lists", "Sets and maps", "Fail-fast iterators", "Thread-safe maps"],
      keyPoints: ["ArrayList for index access and appends; LinkedList for queue-style add/remove at the ends.", "HashMap: no order; LinkedHashMap: insertion order; TreeMap: sorted keys.", "Changing a collection while iterating throws ConcurrentModificationException; use removeIf or Iterator.remove().", "Share maps between threads with ConcurrentHashMap, not HashMap or Hashtable."],
      quiz: [0, 2],
    },
    {
      title: "Sorting with Comparable and Comparator", minutes: 6,
      objectives: ["Give a class a natural order with Comparable", "Sort in any order with Comparator"],
      sections: ["Comparable vs Comparator"],
      lead: [p("Sorting numbers and strings just works. Sorting your own objects (test results by duration, users by name) needs you to tell Java how two objects compare.")],
      keyPoints: ["Comparable gives one natural order inside the class (compareTo).", "Comparator gives any order from outside (compare), and chains with thenComparing.", "Comparator.comparing(Result::duration).reversed() is the modern style."],
      quiz: [1, { q: "A class implements `Comparable<T>`. Which method must it provide?", options: ["compare(a, b)", "compareTo(other)", "equals(other)", "sort()"], answer: 1, why: "Comparable's single method is compareTo; Comparator's is compare." }],
    },
  ],

  "lambdas-functional-interfaces-and-streams": [
    {
      title: "Lambdas and functional interfaces", minutes: 7,
      objectives: ["Write lambdas and method references", "Name the core functional interfaces"],
      sections: ["", "Functional interfaces"],
      keyPoints: ["A lambda is a short anonymous function: (params) -> expression.", "A functional interface has one abstract method; lambdas and method references implement it.", "Predicate tests, Function transforms, Consumer uses, Supplier creates."],
      quiz: [0, { q: "Given `Predicate<String> empty = s -> s.isEmpty();`, what is `empty.test(\"\")`?", options: ["true", "false", "\"\"", "null"], answer: 0, why: "The empty string is empty, so the predicate returns true." }],
    },
    {
      title: "The Stream API", minutes: 8,
      objectives: ["Build stream pipelines with filter, map and collect", "Group and summarise test data", "Know that streams are lazy and single-use"],
      sections: ["Streams: a pipeline over data", "In a Selenium framework"],
      lead: [p("A stream processes a collection as a pipeline: take the results, keep the failures, pull out their names, collect them into a list. One readable chain replaces a loop full of if statements.")],
      keyPoints: ["Streams are lazy pipelines that run when a terminal operation is called, and only once.", "filter keeps, map transforms, collect/toList gathers.", "groupingBy + counting builds summaries; anyMatch/allMatch answer yes/no questions."],
      quiz: [1, 2], practice: [0],
    },
  ],

  "threads-synchronization-and-thread-safety": [
    {
      title: "Creating threads: Runnable, Thread and ExecutorService", minutes: 7,
      objectives: ["Run code on another thread three ways", "Know start() vs run() and why threads can't restart"],
      sections: ["", "Three ways to run code on another thread"],
      keyPoints: ["Create threads with Runnable (preferred), a Thread subclass, or an ExecutorService pool.", "start() creates a thread; run() doesn't. A thread can't be restarted."],
      quiz: [1, { q: "What's the difference between calling run() and start() on a Thread?", options: ["None", "start() runs the code on a new thread; run() runs it on the current thread", "run() is faster", "start() works only once per program"], answer: 1, why: "run() is an ordinary method call; only start() creates a new thread." }],
    },
    {
      title: "Race conditions and thread safety", minutes: 9,
      objectives: ["Explain race conditions and fix them with synchronized or atomics", "Know wait/notify, join, sleep and daemon threads for interviews", "Keep parallel test runs safe"],
      lead: [p("Threads that share data can corrupt it. This lesson shows how that happens and the tools that stop it.")],
      sections: ["Race conditions", "Keywords and methods interviewers ask about", "Thread safety in a test framework"],
      keyPoints: ["Race conditions lose updates; fix with synchronized, locks or atomic classes.", "wait() releases the lock; sleep() and yield() don't. volatile gives visibility, not atomicity.", "In parallel test runs use ThreadLocal<WebDriver> and avoid shared mutable statics."],
      quiz: [0, 2, 3],
    },
  ],

  "inner-classes-enums-and-serialization": [
    {
      title: "Nested and inner classes", minutes: 6,
      objectives: ["Tell the four kinds of nested class apart", "Know when frameworks use each"],
      lead: [p("A class can be declared inside another class. Frameworks use this to keep helper types close to where they're used: builders, listeners, small value types.")],
      sections: ["Four kinds of nested class"],
      keyPoints: ["Static nested classes need no outer instance; inner classes do.", "Local classes live inside a method; anonymous classes are inline one-offs.", "Lambdas replaced most anonymous classes for one-method interfaces."],
      quiz: [0, { q: "Which nested class needs no instance of the outer class?", options: ["Inner class", "Static nested class", "Local class", "Anonymous class"], answer: 1, why: "A static nested class is tied to the outer class, not to an object of it." }],
    },
    {
      title: "Enums", minutes: 6,
      objectives: ["Replace string constants with type-safe enums", "Give enums fields, constructors and methods"],
      lead: [p("An **enum** is a type with a fixed set of named values, such as `CHROME, FIREFOX, EDGE`. Perfect for browsers, environments and test statuses.")],
      sections: ["Enums: a fixed set of named constants"],
      keyPoints: ["Enums give type-safe constants: the compiler catches typos.", "Enums can have fields, private constructors and methods.", "values() lists all constants; valueOf(\"NAME\") looks one up."],
      quiz: [2, { q: "Given `enum Browser { CHROME, FIREFOX }`, what does `Browser.valueOf(\"CHROME\")` return?", options: ["The CHROME constant", "The string \"CHROME\"", "A new Browser object", "It always throws"], answer: 0, why: "valueOf looks up the constant with that exact name." }],
    },
    {
      title: "Serialization", minutes: 6,
      objectives: ["Explain serialization and deserialization", "Use Serializable, transient and serialVersionUID"],
      lead: [p("Sometimes an object has to leave memory: saved to a file, cached, or sent over a network. Serialization is how Java turns it into bytes and back.")],
      sections: ["Serialization"],
      keyPoints: ["Serializable opts a class in; transient and static fields aren't serialized.", "Declare serialVersionUID so compatible changes don't break deserialization.", "In API testing, JSON libraries (Jackson, Gson) do the same job with text."],
      quiz: [1, { q: "Which interface must a class implement to be written with ObjectOutputStream?", options: ["Cloneable", "Serializable", "Runnable", "Comparable"], answer: 1, why: "Serializable is the marker interface that opts a class in." }],
    },
  ],
};

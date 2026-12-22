import type { Lesson } from "../types";

const py = String.raw;

export const pythonCollectionsMore: Lesson[] = [
  /* ───────────── Tuples ───────────── */
  {
    slug: "tuples",
    title: "Tuples",
    minutes: 10,
    objectives: [
      "Create tuples and explain how they differ from lists",
      "Unpack tuples into variables",
      "Choose between a tuple and a list",
    ],
    blocks: [
      { type: "p", text: "A **tuple** is an ordered collection, like a list, but **immutable**: once created, it can't be changed. Use one for a fixed group of values that belong together, such as a screen resolution, a coordinate, or one row of test data." },
      { type: "code", lang: "python", code: py`resolution = (1920, 1080)
credentials = ("qa_user", "Secret#1")
single = ("chrome",)        # the comma makes it a tuple
not_a_tuple = ("chrome")    # just a string in brackets

print(resolution[0], resolution[-1])
print(type(single), type(not_a_tuple))
print(len(credentials))` },
      { type: "code", lang: "text", caption: "Output", code: py`1920 1080
<class 'tuple'> <class 'str'>
2` },
      { type: "callout", tone: "warn", title: "The one-item tuple", text: "It's the **comma** that makes a tuple, not the brackets. `(\"chrome\")` is a string; `(\"chrome\",)` is a tuple with one item." },
      { type: "h", text: "Immutable means no changes" },
      { type: "code", lang: "python", code: py`viewport = (1366, 768)
try:
    viewport[0] = 1280
except TypeError as e:
    print("TypeError:", e)

viewport = (1280, 720)      # you can point the name at a NEW tuple
print(viewport)` },
      { type: "code", lang: "text", caption: "Output", code: py`TypeError: 'tuple' object does not support item assignment
(1280, 720)` },
      { type: "p", text: "There's no `append`, `remove` or `sort`. Tuples have only two methods: `count()` and `index()`. Indexing, slicing, `len()`, `in` and looping all work exactly as with lists." },
      { type: "h", text: "Packing and unpacking" },
      { type: "p", text: "Writing values with commas **packs** them into a tuple. Assigning a tuple to several names **unpacks** it. You'll use this constantly: in loops over test data, and when a function returns several values." },
      { type: "code", lang: "python", code: py`record = "test_login", "PASS", 1.42     # packing (brackets optional)
name, status, seconds = record          # unpacking
print(f"{name}: {status} in {seconds}s")

a, b = 1, 2
a, b = b, a                             # swap without a temp variable
print(a, b)

first, *rest = ("smoke", "login", "cart", "payment")
print(first, rest)` },
      { type: "code", lang: "text", caption: "Output", code: py`test_login: PASS in 1.42s
2 1
smoke ['login', 'cart', 'payment']` },
      { type: "h", text: "Tuple or list?" },
      { type: "table", head: ["", "List", "Tuple"], rows: [
        ["Syntax", "`[1, 2]`", "`(1, 2)`"],
        ["Can change?", "Yes", "No"],
        ["Typical use", "A growing or changing group of similar items", "A fixed record whose positions mean different things"],
        ["Dictionary key?", "No", "Yes (when its items are immutable too)"],
        ["Example", "Test names to run", "(username, password, expected) for one test"],
      ] },
      { type: "callout", tone: "interview", title: "Why would you use a tuple?", text: "Data that shouldn't change can't be changed by accident; tuples can be dictionary keys and set members; and they're slightly lighter than lists. pytest's parametrize takes test cases as a list of tuples." },
    ],
    keyPoints: [
      "Tuples are ordered and immutable; a single-item tuple needs a trailing comma.",
      "Index, slice, loop and use `in` just like lists.",
      "Unpacking assigns a tuple's items to several names; a, b = b, a swaps.",
      "Use tuples for fixed records, lists for collections that change.",
    ],
    practice: [
      { task: "Loop over `cases = [(\"qa_user\", \"ok\"), (\"\", \"error\"), (\"admin\", \"ok\")]`, unpacking each tuple, and print lines like `qa_user → ok`. Show a blank username as `<blank>`.", lang: "python",
        solution: py`cases = [("qa_user", "ok"), ("", "error"), ("admin", "ok")]
for username, expected in cases:
    print(f"{username or '<blank>'} → {expected}")`,
        output: py`qa_user → ok
<blank> → error
admin → ok` },
      { task: "Given `scores = (72, 88, 95, 61, 88)`, print how many times 88 appears and the position of the first 88, on one line: `2 1`.", lang: "python",
        solution: py`scores = (72, 88, 95, 61, 88)
print(scores.count(88), scores.index(88))`,
        output: "2 1" },
    ],
    quiz: [
      { q: "What is `type((5))`?", options: ["tuple", "int", "list", "An error"], answer: 1, why: "Without a comma the brackets just group the expression, so it's an int." },
      { q: "Which operation works on a tuple?", options: ["t.append(4)", "t[0] = 9", "t.count(2)", "t.sort()"], answer: 2, why: "Tuples only have count() and index(); they can't be modified." },
    ],
  },

  /* ───────────── Sets ───────────── */
  {
    slug: "sets",
    title: "Sets",
    minutes: 11,
    objectives: [
      "Create sets and remove duplicates with them",
      "Use union, intersection and difference to compare data",
      "Know why sets are fast for membership checks and have no order",
    ],
    blocks: [
      { type: "p", text: "A **set** is an unordered collection of **unique** items. Add the same value twice and it's stored once. That makes sets perfect for “which values are distinct?” and “what's different between these two lists?”, questions testers ask about data all the time." },
      { type: "code", lang: "python", code: py`tags = {"smoke", "login", "smoke", "regression"}
print(len(tags))                 # 3: the duplicate "smoke" is gone

ids = [101, 102, 101, 103, 102]
unique_ids = set(ids)
print(sorted(unique_ids))

empty = set()                    # {} would create an empty DICTIONARY
print(type(empty))` },
      { type: "code", lang: "text", caption: "Output", code: py`3
[101, 102, 103]
<class 'set'>` },
      { type: "callout", tone: "warn", title: "Sets have no order", text: "Don't rely on the order a set prints in. It can differ between runs and machines. Wrap it in `sorted()` whenever you display or compare it, as these examples do. You also can't index a set: `tags[0]` is a TypeError." },
      { type: "h", text: "Adding and removing" },
      { type: "code", lang: "python", code: py`browsers = {"chrome", "firefox"}
browsers.add("edge")
browsers.add("chrome")           # already there: no effect
browsers.discard("safari")       # not there: no error
browsers.remove("firefox")       # remove() raises KeyError if missing
print(sorted(browsers))` },
      { type: "h", text: "Comparing two collections" },
      { type: "p", text: "Set operations answer comparison questions in a single line. Picture two overlapping circles:" },
      { type: "table", head: ["Operator", "Method", "Gives you"], rows: [
        ["`a | b`", "`a.union(b)`", "Everything in either"],
        ["`a & b`", "`a.intersection(b)`", "Only what's in both"],
        ["`a - b`", "`a.difference(b)`", "In a but not in b"],
        ["`a ^ b`", "`a.symmetric_difference(b)`", "In one but not both"],
      ] },
      { type: "code", lang: "python", code: py`expected_menu = {"Home", "Orders", "Profile", "Settings"}
actual_menu = {"Home", "Orders", "Profile", "Help"}

print("Missing:", sorted(expected_menu - actual_menu))
print("Unexpected:", sorted(actual_menu - expected_menu))
print("Correct:", sorted(expected_menu & actual_menu))
print("Matches exactly:", expected_menu == actual_menu)` },
      { type: "code", lang: "text", caption: "Output", code: py`Missing: ['Settings']
Unexpected: ['Help']
Correct: ['Home', 'Orders', 'Profile']
Matches exactly: False` },
      { type: "callout", tone: "tip", title: "A great assertion helper", text: "When a dropdown, a table column or an API list must contain certain values in any order, comparing sets gives a precise failure message: what's missing and what's extra, not just “lists differ”." },
      { type: "h", text: "Fast membership" },
      { type: "p", text: "`x in some_set` is near-instant even with millions of items, because sets use hashing. `x in some_list` checks items one by one. For large lookups, such as “have we already seen this ID?”, convert to a set first." },
      { type: "code", lang: "python", code: py`seen = set()
duplicates = []
for order_id in [5001, 5002, 5003, 5002, 5004, 5001]:
    if order_id in seen:
        duplicates.append(order_id)
    seen.add(order_id)
print("Duplicate order IDs:", duplicates)` },
      { type: "p", text: "Only immutable values can go in a set: numbers, strings and tuples yes; lists and dicts no." },
    ],
    keyPoints: [
      "Sets hold unique items with no order; use set() for an empty one.",
      "set(list) removes duplicates, but loses order.",
      "| union, & intersection, - difference, ^ symmetric difference.",
      "Membership checks on sets are very fast.",
      "Sort a set before printing or comparing output.",
    ],
    practice: [
      { task: "Two test runs failed these tests: `run1 = [\"login\", \"cart\", \"search\"]` and `run2 = [\"cart\", \"payment\", \"search\"]`. Print the tests that failed in **both** runs (likely real bugs) and those that failed in only one (possibly flaky), each sorted.", lang: "python",
        solution: py`run1 = ["login", "cart", "search"]
run2 = ["cart", "payment", "search"]
a, b = set(run1), set(run2)
print("Both:", sorted(a & b))
print("Only one:", sorted(a ^ b))`,
        output: py`Both: ['cart', 'search']
Only one: ['login', 'payment']` },
      { task: "Check whether every required field `{\"email\", \"password\"}` is present in a form's fields `[\"name\", \"email\", \"password\", \"phone\"]`. Print `True`.", lang: "python",
        hint: "required <= set(fields) checks whether required is a subset; so does required.issubset(fields).",
        solution: py`required = {"email", "password"}
fields = ["name", "email", "password", "phone"]
print(required <= set(fields))`,
        output: "True" },
      { task: "Count the distinct characters in `\"automation\"`, ignoring repeats. Print `7`.", lang: "python",
        solution: py`print(len(set("automation")))`,
        output: "7" },
    ],
    quiz: [
      { q: "What does `len({1, 2, 2, 3, 3, 3})` return?", options: ["6", "3", "1", "An error"], answer: 1, why: "Duplicates are discarded, leaving {1, 2, 3}." },
      { q: "What does `{}` create?", options: ["An empty set", "An empty dict", "An empty tuple", "An error"], answer: 1, why: "Braces with nothing in them make a dictionary; use set() for an empty set." },
      { q: "`{1, 2, 3} - {2, 3, 4}` is…", options: ["{1}", "{4}", "{1, 4}", "{2, 3}"], answer: 0, why: "Difference keeps items in the left set that aren't in the right." },
    ],
  },

  /* ───────────── Dictionaries ───────────── */
  {
    slug: "dictionaries",
    title: "Dictionaries",
    minutes: 16,
    objectives: [
      "Store and look up data as key–value pairs",
      "Add, update, delete and safely read keys",
      "Loop over dictionaries, nest them, and recognise JSON-shaped data",
    ],
    blocks: [
      { type: "p", text: "A **dictionary** (dict) maps **keys** to **values**: a username to a password, a header name to its value, a field name to an error message. Instead of remembering positions, you look things up by name. API responses, config files and test data are nearly always dictionaries." },
      { type: "code", lang: "python", code: py`user = {
    "id": 42,
    "username": "qa_user",
    "role": "admin",
    "active": True,
}
print(user["username"])
print(len(user))
print("role" in user)            # checks KEYS, not values` },
      { type: "code", lang: "text", caption: "Output", code: py`qa_user
4
True` },
      { type: "list", items: [
        "Keys must be unique and immutable (usually strings); values can be anything.",
        "Dicts remember insertion order (Python 3.7+).",
        "Looking up a missing key with `d[key]` raises `KeyError`.",
      ] },
      { type: "h", text: "Adding, updating and deleting" },
      { type: "code", lang: "python", code: py`config = {"browser": "chrome", "headless": True}
config["timeout"] = 30                  # add a new key
config["browser"] = "firefox"           # update an existing key
config.update({"retries": 2, "headless": False})
removed = config.pop("retries")         # remove and return
del config["timeout"]                   # remove
print(config)
print("removed:", removed)` },
      { type: "code", lang: "text", caption: "Output", code: py`{'browser': 'firefox', 'headless': False}
removed: 2` },
      { type: "h", text: "Reading safely with get()" },
      { type: "p", text: "`d.get(key)` returns `None` instead of raising when the key is missing, and `d.get(key, default)` returns your default. Use it for optional fields." },
      { type: "code", lang: "python", code: py`response = {"status": "ok", "data": {"id": 7}}
print(response.get("error"))               # None
print(response.get("error", "no error"))   # no error
# response["error"] would raise KeyError: 'error'` },
      { type: "h", text: "Looping" },
      { type: "code", lang: "python", code: py`headers = {"Content-Type": "application/json", "Accept": "*/*", "X-Trace": "abc123"}
for key in headers:                    # keys
    print(key)
for key, value in headers.items():     # pairs
    print(f"{key}: {value}")
print(list(headers.values()))` },
      { type: "h", text: "Counting with a dict" },
      { type: "p", text: "Counting occurrences is a classic interview problem and a daily testing task, for example summarising results by status." },
      { type: "code", lang: "python", code: py`results = ["PASS", "FAIL", "PASS", "SKIP", "PASS", "FAIL"]
counts = {}
for r in results:
    counts[r] = counts.get(r, 0) + 1
print(counts)` },
      { type: "code", lang: "text", caption: "Output", code: "{'PASS': 3, 'FAIL': 2, 'SKIP': 1}" },
      { type: "h", text: "Nested data: hello, JSON" },
      { type: "p", text: "Real API responses are dictionaries and lists nested inside each other. Read them one level at a time, left to right." },
      { type: "code", lang: "python", code: py`order = {
    "id": "ORD-1001",
    "customer": {"name": "Asha", "tier": "gold"},
    "items": [
        {"sku": "KB-01", "qty": 1, "price": 2499.0},
        {"sku": "MS-07", "qty": 2, "price": 799.0},
    ],
}
print(order["customer"]["name"])
print(order["items"][1]["sku"])
total = sum(item["qty"] * item["price"] for item in order["items"])
print(f"Total: {total:.2f}")` },
      { type: "code", lang: "text", caption: "Output", code: py`Asha
MS-07
Total: 4097.00` },
      { type: "callout", tone: "interview", title: "API testing in one line", text: "With the requests library, `response.json()` gives you exactly this kind of structure. Assertions like `assert body[\"customer\"][\"tier\"] == \"gold\"` are everyday API test code." },
      { type: "h", text: "Dictionary comprehensions" },
      { type: "code", lang: "python", code: py`tests = ["login", "cart", "checkout"]
durations = [1.2, 0.8, 3.4]
timing = {name: secs for name, secs in zip(tests, durations)}
slow = {name: secs for name, secs in timing.items() if secs > 1}
print(timing)
print(slow)` },
      { type: "code", lang: "text", caption: "Output", code: py`{'login': 1.2, 'cart': 0.8, 'checkout': 3.4}
{'login': 1.2, 'checkout': 3.4}` },
    ],
    keyPoints: [
      "Dicts map unique, immutable keys to values and keep insertion order.",
      "d[key] raises KeyError when missing; d.get(key, default) doesn't.",
      "Loop with .items() for key–value pairs.",
      "counts[x] = counts.get(x, 0) + 1 is the counting pattern.",
      "JSON from APIs becomes nested dicts and lists.",
    ],
    practice: [
      { task: "Count how often each word appears in `\"pass fail pass skip pass fail\"` and print the dict.", lang: "python",
        solution: py`text = "pass fail pass skip pass fail"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)`,
        output: "{'pass': 3, 'fail': 2, 'skip': 1}" },
      { task: "From this API response, print the email of every **active** user, one per line.", lang: "python",
        starter: py`response = {
    "users": [
        {"email": "a@qa.test", "active": True},
        {"email": "b@qa.test", "active": False},
        {"email": "c@qa.test", "active": True},
    ]
}
`,
        solution: py`response = {
    "users": [
        {"email": "a@qa.test", "active": True},
        {"email": "b@qa.test", "active": False},
        {"email": "c@qa.test", "active": True},
    ]
}
for user in response["users"]:
    if user["active"]:
        print(user["email"])`,
        output: py`a@qa.test
c@qa.test` },
      { task: "Compare an expected and actual response dict and print each mismatching key as `role: expected admin, got viewer`. Expected `{\"id\": 1, \"role\": \"admin\", \"active\": True}`, actual `{\"id\": 1, \"role\": \"viewer\", \"active\": False}`.", lang: "python",
        solution: py`expected = {"id": 1, "role": "admin", "active": True}
actual = {"id": 1, "role": "viewer", "active": False}
for key, value in expected.items():
    if actual.get(key) != value:
        print(f"{key}: expected {value}, got {actual.get(key)}")`,
        output: py`role: expected admin, got viewer
active: expected True, got False` },
      { task: "Invert `{\"chrome\": \"blink\", \"edge\": \"blink\", \"firefox\": \"gecko\"}` so each engine maps to a **list** of browsers. Print the result.", lang: "python",
        hint: "Use setdefault(engine, []) and append, or check whether the key exists first.",
        solution: py`engines = {"chrome": "blink", "edge": "blink", "firefox": "gecko"}
by_engine = {}
for browser, engine in engines.items():
    by_engine.setdefault(engine, []).append(browser)
print(by_engine)`,
        output: "{'blink': ['chrome', 'edge'], 'gecko': ['firefox']}" },
    ],
    quiz: [
      { q: "`d = {\"a\": 1}`. What does `d.get(\"b\", 0)` return?", options: ["None", "0", "KeyError", "1"], answer: 1, why: "get returns the default when the key is missing." },
      { q: "What does `\"admin\" in {\"role\": \"admin\"}` evaluate to?", options: ["True", "False", "An error", "\"admin\""], answer: 1, why: "`in` checks keys. \"admin\" is a value, not a key." },
      { q: "Which can't be a dictionary key?", options: ["\"name\"", "42", "(1, 2)", "[1, 2]"], answer: 3, why: "Keys must be immutable (hashable); lists can change." },
    ],
  },

  /* ───────────── Practice ───────────── */
  {
    slug: "practice-collection-problems",
    title: "Practice: collection problems",
    minutes: 25,
    objectives: [
      "Pick the right collection (list, tuple, set or dict) for each problem",
      "Solve the collection programs most often asked in QA coding rounds",
    ],
    blocks: [
      { type: "p", text: "Most coding-round questions come down to choosing the right collection. Before writing code, ask yourself:" },
      { type: "table", head: ["If you need…", "Reach for"], rows: [
        ["Order and changes", "list"],
        ["A fixed record", "tuple"],
        ["Uniqueness or fast “have I seen it?”", "set"],
        ["Lookup by name, or counting", "dict"],
      ] },
      { type: "callout", tone: "tip", title: "Say it out loud", text: "In an interview, name the collection and why before you type: “I'll use a dict to count, because lookups are instant.” It shows you're thinking, not guessing." },
    ],
    keyPoints: [
      "Counting → dict. Uniqueness → set. Ordered results → list.",
      "Sort sets before printing them.",
      "Test with empty input and with ties.",
    ],
    practice: [
      { task: "**First non-repeating character.** Print the first character in `\"swiss\"` that appears only once (`w`).", lang: "python",
        hint: "Count every character with a dict, then loop through the string again and return the first with count 1.",
        solution: py`text = "swiss"
counts = {}
for ch in text:
    counts[ch] = counts.get(ch, 0) + 1
for ch in text:
    if counts[ch] == 1:
        print(ch)
        break`,
        output: "w" },
      { task: "**Duplicate characters.** Print the characters that appear more than once in `\"programming\"`, in the order they first appear: `r g m`.", lang: "python",
        solution: py`text = "programming"
counts = {}
for ch in text:
    counts[ch] = counts.get(ch, 0) + 1
print(" ".join(ch for ch, n in counts.items() if n > 1))`,
        output: "r g m" },
      { task: "**Anagrams.** Print whether `\"listen\"` and `\"silent\"` are anagrams (same letters, same counts).", lang: "python",
        solution: py`a, b = "listen", "silent"
print(sorted(a) == sorted(b))`,
        output: "True" },
      { task: "**Two sum.** In `[2, 7, 11, 15]`, find the positions of two numbers that add up to 9. Print `(0, 1)`. Use a dict so you only loop once.", lang: "python",
        hint: "For each number, check whether target - number has been seen; store number → index as you go.",
        solution: py`nums = [2, 7, 11, 15]
target = 9
seen = {}
for i, n in enumerate(nums):
    if target - n in seen:
        print((seen[target - n], i))
        break
    seen[n] = i`,
        output: "(0, 1)" },
      { task: "**Group by status.** Turn `[(\"login\", \"PASS\"), (\"cart\", \"FAIL\"), (\"search\", \"PASS\")]` into `{'PASS': ['login', 'search'], 'FAIL': ['cart']}` and print it.", lang: "python",
        solution: py`results = [("login", "PASS"), ("cart", "FAIL"), ("search", "PASS")]
grouped = {}
for name, status in results:
    grouped.setdefault(status, []).append(name)
print(grouped)`,
        output: "{'PASS': ['login', 'search'], 'FAIL': ['cart']}" },
      { task: "**Common elements.** Print the numbers present in all three lists, sorted: `[1, 5, 10, 20]`, `[5, 10, 30]`, `[10, 5, 40]` → `[5, 10]`.", lang: "python",
        solution: py`a = [1, 5, 10, 20]
b = [5, 10, 30]
c = [10, 5, 40]
print(sorted(set(a) & set(b) & set(c)))`,
        output: "[5, 10]" },
      { task: "**Most frequent word.** In `\"the test the bug the fix a bug\"`, print the most common word and its count: `the 3`.", lang: "python",
        solution: py`text = "the test the bug the fix a bug"
counts = {}
for w in text.split():
    counts[w] = counts.get(w, 0) + 1
best = None
for w, n in counts.items():
    if best is None or n > counts[best]:
        best = w
print(best, counts[best])`,
        output: "the 3" },
    ],
    quiz: [
      { q: "Which collection makes “have I seen this ID before?” fastest?", options: ["list", "tuple", "set", "string"], answer: 2, why: "Set membership uses hashing, so it's near-instant regardless of size." },
      { q: "Why does `sorted(a) == sorted(b)` detect anagrams?", options: ["It compares lengths", "Anagrams have the same letters, so sorting makes them identical", "It ignores case", "It removes duplicates"], answer: 1, why: "Sorting puts the same multiset of letters into the same order." },
    ],
  },
];

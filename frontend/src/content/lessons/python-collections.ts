import type { Lesson } from "../types";

const py = String.raw;

export const pythonCollections: Lesson[] = [
  /* ───────────── Lists ───────────── */
  {
    slug: "lists",
    title: "Lists",
    minutes: 16,
    objectives: [
      "Create, index and slice lists",
      "Add, remove and change items with list methods",
      "Loop over lists, check membership, sort, and write list comprehensions",
    ],
    blocks: [
      { type: "p", text: "A **list** stores many values, in order, under one name: test cases to run, browsers to cover, rows of test data. It's the collection you'll use most." },
      { type: "code", lang: "python", code: py`browsers = ["chrome", "firefox", "edge"]
status_codes = [200, 201, 404]
mixed = ["login", 3, True, None]     # any types are allowed
empty = []

print(browsers)
print(len(browsers))` },
      { type: "list", items: [
        "Square brackets, items separated by commas.",
        "**Ordered**: items keep their position.",
        "**Mutable**: you can change a list after creating it (strings can't be changed).",
        "Duplicates are allowed.",
      ] },
      { type: "h", text: "Indexing and slicing" },
      { type: "p", text: "Exactly like strings: positions start at 0, negative indexes count from the end, and slices stop **before** the end index." },
      { type: "code", lang: "python", code: py`steps = ["open", "login", "search", "add_to_cart", "checkout"]
print(steps[0])        # open
print(steps[-1])       # checkout
print(steps[1:3])      # ['login', 'search']
print(steps[:2])       # ['open', 'login']
print(steps[::-1])     # reversed copy` },
      { type: "callout", tone: "warn", title: "IndexError", text: "`steps[10]` on a 5-item list raises `IndexError: list index out of range`. Slices never raise it: `steps[3:10]` simply returns what exists." },
      { type: "h", text: "Changing a list" },
      { type: "code", lang: "python", code: py`suite = ["test_login", "test_search"]
suite.append("test_checkout")          # add to the end
suite.insert(0, "test_health")         # add at a position
suite[2] = "test_search_v2"            # replace an item
print(suite)

suite.remove("test_health")            # remove by value (first match)
last = suite.pop()                     # remove and return the last item
print("Popped:", last)
print(suite)` },
      { type: "code", lang: "text", caption: "Output", code: py`['test_health', 'test_login', 'test_search_v2', 'test_checkout']
Popped: test_checkout
['test_login', 'test_search_v2']` },
      { type: "table", head: ["Method", "What it does"], rows: [
        ["`append(x)`", "Add one item at the end"],
        ["`extend(other)`", "Add every item from another list"],
        ["`insert(i, x)`", "Add x at position i"],
        ["`remove(x)`", "Delete the first item equal to x (ValueError if missing)"],
        ["`pop()` / `pop(i)`", "Remove and return the last item / item i"],
        ["`index(x)`", "Position of the first x"],
        ["`count(x)`", "How many times x appears"],
        ["`sort()` / `reverse()`", "Sort / reverse **in place** (returns None)"],
        ["`clear()`", "Remove everything"],
      ] },
      { type: "h", text: "Looping and membership" },
      { type: "code", lang: "python", code: py`failed = ["test_login", "test_payment"]
if "test_payment" in failed:
    print("Payment test failed")

for i, name in enumerate(failed, start=1):
    print(f"{i}. {name}")` },
      { type: "h", text: "Sorting" },
      { type: "code", lang: "python", code: py`times = [420, 95, 1300, 610]
print(sorted(times))            # new sorted list; times is unchanged
print(times)
times.sort(reverse=True)        # sorts times itself
print(times)
print(max(times), min(times), sum(times))` },
      { type: "code", lang: "text", caption: "Output", code: py`[95, 420, 610, 1300]
[420, 95, 1300, 610]
[1300, 610, 420, 95]
1300 95 2425` },
      { type: "h", text: "Copying: the reference trap" },
      { type: "p", text: "`b = a` doesn't copy a list. Both names point to the **same** list, so changing one changes the other. Use `a.copy()` (or `a[:]`) for an independent copy." },
      { type: "code", lang: "python", code: py`expected = ["home", "orders"]
actual = expected               # same list, two names
actual.append("settings")
print(expected)                 # also changed!

expected = ["home", "orders"]
actual = expected.copy()        # independent copy
actual.append("settings")
print(expected)` },
      { type: "code", lang: "text", caption: "Output", code: py`['home', 'orders', 'settings']
['home', 'orders']` },
      { type: "h", text: "List comprehensions" },
      { type: "p", text: "A compact way to build a new list from another: `[expression for item in iterable if condition]`. Read it as “give me *expression* for each *item* (that passes the *condition*).”" },
      { type: "code", lang: "python", code: py`names = ["  Login ", "Search", " CHECKOUT"]
clean = [n.strip().lower() for n in names]
print(clean)

codes = [200, 404, 201, 500]
errors = [c for c in codes if c >= 400]
print(errors)` },
      { type: "code", lang: "text", caption: "Output", code: py`['login', 'search', 'checkout']
[404, 500]` },
      { type: "h", text: "Nested lists: tables of test data" },
      { type: "code", lang: "python", code: py`login_data = [
    ["qa_user", "Valid#1", "success"],
    ["qa_user", "wrong",   "error"],
    ["",        "Valid#1", "error"],
]
for username, password, expected in login_data:
    print(f"{username or '<blank>':10} {password:8} → {expected}")` },
      { type: "callout", tone: "interview", title: "Common interview asks", text: "Remove duplicates while keeping order, find the second largest, find a missing number, merge two sorted lists. All of them are in the practice below." },
    ],
    keyPoints: [
      "Lists are ordered, mutable and allow duplicates.",
      "Index and slice like strings; out-of-range indexes raise IndexError.",
      "append / insert / remove / pop change the list in place.",
      "sorted() returns a new list; .sort() changes the list and returns None.",
      "b = a shares one list; use .copy() for an independent copy.",
      "[expr for x in items if cond] builds lists concisely.",
    ],
    practice: [
      { task: "Remove duplicates from `[3, 1, 3, 2, 1, 5]` while keeping the original order. Print `[3, 1, 2, 5]`.", lang: "python",
        hint: "Loop through the list and append each number to a new list only if it isn't already there.",
        solution: py`nums = [3, 1, 3, 2, 1, 5]
unique = []
for n in nums:
    if n not in unique:
        unique.append(n)
print(unique)`,
        output: "[3, 1, 2, 5]" },
      { task: "Find the **second largest** number in `[45, 82, 17, 82, 63]` without sorting, and print it. Duplicates of the largest don't count, so the answer is 63.", lang: "python",
        solution: py`nums = [45, 82, 17, 82, 63]
largest = second = None
for n in nums:
    if largest is None or n > largest:
        second = largest
        largest = n
    elif n != largest and (second is None or n > second):
        second = n
print(second)`,
        output: "63" },
      { task: "The list `[1, 2, 4, 5, 6]` should contain 1 to 6. Find and print the missing number.", lang: "python",
        hint: "The sum of 1..n is n * (n + 1) // 2. Subtract the actual sum.",
        solution: py`nums = [1, 2, 4, 5, 6]
n = len(nums) + 1
print(n * (n + 1) // 2 - sum(nums))`,
        output: "3" },
      { task: "Using a list comprehension, get the lengths of all test names longer than 10 characters from `[\"test_login\", \"test_checkout_guest\", \"test_api\", \"test_password_reset\"]`. Print `[19, 19]`.", lang: "python",
        solution: py`names = ["test_login", "test_checkout_guest", "test_api", "test_password_reset"]
print([len(n) for n in names if len(n) > 10])`,
        output: "[19, 19]" },
      { task: "Merge the sorted lists `[1, 4, 9]` and `[2, 3, 10, 12]` into one sorted list **without** using sort() or sorted(). Print the result.", lang: "python",
        hint: "Keep one index per list; repeatedly take the smaller current item, then add whatever is left.",
        solution: py`a = [1, 4, 9]
b = [2, 3, 10, 12]
i = j = 0
merged = []
while i < len(a) and j < len(b):
    if a[i] <= b[j]:
        merged.append(a[i])
        i += 1
    else:
        merged.append(b[j])
        j += 1
merged.extend(a[i:])
merged.extend(b[j:])
print(merged)`,
        output: "[1, 2, 3, 4, 9, 10, 12]" },
    ],
    quiz: [
      { q: "What does `[10, 20, 30][-2]` return?", options: ["10", "20", "30", "IndexError"], answer: 1, why: "-1 is the last item, -2 the one before it." },
      { q: "`x = [3, 1, 2].sort()`. What is x?", options: ["[1, 2, 3]", "[3, 1, 2]", "None", "An error"], answer: 2, why: ".sort() sorts in place and returns None; use sorted() for a new list." },
      { q: "`a = [1]; b = a; b.append(2)`. What is `a`?", options: ["[1]", "[1, 2]", "[2]", "An error"], answer: 1, why: "b and a are two names for the same list." },
      { q: "What does `[n * 2 for n in range(4) if n % 2 == 0]` produce?", options: ["[0, 4]", "[0, 2, 4, 6]", "[2, 6]", "[0, 1, 2, 3]"], answer: 0, why: "Only 0 and 2 pass the filter; doubling them gives 0 and 4." },
    ],
  },
];

"""Write-ups, part D (see writeups.py). Entries are (approach, time, space).
For test-writing challenges the 'approach' explains what a strong suite checks; the model suite is shown with it."""

D: dict[str, tuple[str, str, str]] = {
    "climbing-stairs": (
        "To reach step n, your last move came from step n-1 or n-2, so `ways(n) = ways(n-1) + ways(n-2)`: the Fibonacci "
        "recurrence. Keep only the last two values and loop. Recursion without memoising repeats work exponentially.",
        "O(n)", "O(1)"),
    "house-robber": (
        "At each house, track two numbers: the best total if you take this house (`skip + v`, since the previous one must be "
        "skipped) and the best if you don't (the better of the two previous totals). The answer is the larger at the end.",
        "O(n)", "O(1)"),
    "minimum-coins": (
        "Bottom-up DP: `best[a]` is the fewest coins for amount a. For each amount, try every coin c and use `best[a-c] + 1`. "
        "Start every entry at an impossible `amount + 1`, so anything still above `amount` at the end means -1. Greedy (largest "
        "coin first) fails for some coin sets, where taking the biggest coin first leaves an awkward remainder.",
        "O(amount × coins)", "O(amount)"),
    "unique-grid-paths": (
        "Paths to a cell = paths from above + paths from the left. One row of counts is enough: for each new row, add the "
        "left neighbour into each cell from left to right. The first row and column are all 1s. The closed form "
        "C(rows+cols-2, rows-1) gives the same answer.",
        "O(rows × cols)", "O(cols)"),
    "jump-game": (
        "Greedy: track the furthest index reachable so far. If the loop reaches an index beyond that, you're stuck. Otherwise "
        "extend the reach with `i + jump`. No need to try every path.",
        "O(n)", "O(1)"),
    "gas-station": (
        "If total gas is less than total cost, no start works. Otherwise, drive from station 0 keeping a tank balance; "
        "whenever it goes negative, no station up to here can be the start, so restart from the next one. The total check "
        "guarantees the last start found completes the circle.",
        "O(n)", "O(1)"),
    "happy-number": (
        "Repeatedly replace n with the sum of its squared digits. It either reaches 1 (happy) or falls into a loop. A set of "
        "numbers already seen detects the loop; Floyd's slow and fast pointers do the same in O(1) memory.",
        "O(log n) per step, few steps", "O(steps)"),
    "count-primes": (
        "Sieve of Eratosthenes: assume everything is prime, then for each prime i up to √n cross out its multiples from i² "
        "(smaller multiples were already crossed out by smaller primes). Count what's left. Far faster than testing each "
        "number separately.",
        "O(n log log n)", "O(n)"),
    "insert-an-interval": (
        "One pass in three phases: intervals ending before the new one go straight to the output; overlapping intervals are "
        "absorbed by widening the new interval's start and end; the first interval entirely after it triggers placing the "
        "merged interval, then the rest are copied. If nothing came after, append it at the end.",
        "O(n)", "O(n) for the output"),
    "can-attend-all-meetings": (
        "Sort by start time; then only neighbours can clash. Check that each meeting ends no later than the next one starts. "
        "Ending exactly when the next starts is allowed (`<=`).",
        "O(n log n)", "O(n) for the sorted copy"),
    "retry-backoff-delays": (
        "Start at `base` and multiply by `factor` after each retry, but never wait longer than `cap`. Clamp both the value you "
        "output and the next delay, so the numbers stay bounded instead of growing past the cap.",
        "O(retries)", "O(retries)"),
    "longest-increasing-subsequence": (
        "Keep `tails`, where `tails[k]` is the smallest possible last value of an increasing subsequence of length k+1. For "
        "each number, binary-search the first tail that's at least as big and replace it (or append if none). The length of "
        "`tails` is the answer; `tails` itself isn't necessarily a real subsequence.",
        "O(n log n)", "O(n)"),
    "longest-common-subsequence": (
        "2-D DP over prefixes: if the current characters match, extend the diagonal value by 1; otherwise take the better of "
        "dropping a character from either string. Each row only needs the previous row, so two rows are enough.",
        "O(n × m)", "O(m)"),
    "edit-distance": (
        "Levenshtein DP: the cost to turn the first i letters into the first j letters is the cheapest of deleting (`prev[j] + "
        "1`), inserting (`cur[j-1] + 1`) or replacing (`prev[j-1]` plus 1 if the letters differ). The first row and column "
        "are 0..n because turning a word into '' costs its length.",
        "O(n × m)", "O(m)"),
    "word-break": (
        "`ok[i]` means the first i characters can be split into words. `ok[i]` is true if some earlier `ok[j]` is true and "
        "`s[j:i]` is a dictionary word. Using a set for the dictionary makes each lookup O(1) on average.",
        "O(n²) lookups", "O(n)"),
    "decode-ways": (
        "Like climbing stairs with rules. A non-zero digit can stand alone, adding the ways up to the previous position; a "
        "two-digit number from 10 to 26 can pair up, adding the ways from two back. A '0' can only be part of 10 or 20, and "
        "a leading '0' means 0 ways.",
        "O(n)", "O(1)"),
    "partition-equal-subset": (
        "An odd total can't be split evenly. Otherwise you need a subset that sums to half. Track the set of reachable sums, "
        "adding each number to every sum reached so far. This is subset-sum DP; a bitset or a boolean array does the same "
        "faster.",
        "O(n × total)", "O(total)"),
    "knapsack": (
        "0/1 knapsack in one array: `best[c]` is the best value within capacity c. For each item, loop capacities from high "
        "to low so the item can't be used twice in the same round. Looping upwards turns it into the unlimited-items version.",
        "O(n × capacity)", "O(capacity)"),
    "maximum-product-subarray": (
        "A negative number turns the smallest product into the largest, so track both the max and min product ending here. "
        "At each step the new max and min come from the number alone, max × n or min × n. Update both from the old values "
        "together.",
        "O(n)", "O(1)"),
    "trapping-rain-water": (
        "Water above a bar is `min(highest on the left, highest on the right) - its height`. Two pointers from both ends: "
        "move the side with the lower bar, because its water level is decided by its own side's maximum. Add the water as "
        "you go.",
        "O(n)", "O(1)"),
    "longest-valid-parentheses": (
        "A stack of indexes, starting with -1 as a base. Push the index of each '('. On ')', pop; if the stack is now empty, "
        "push this index as the new base, otherwise the current valid run is `i - stack[-1]` long. The base marks where the "
        "last invalid position was.",
        "O(n)", "O(n)"),
    "wildcard-matching": (
        "DP over pattern and text prefixes. A `*` matches empty (keep the previous pattern row's value) or one more character "
        "(the value just to the left); `?` or an equal letter copies the diagonal. Only one row is kept at a time. The "
        "first cell of each row stays true only while the pattern so far is all `*`.",
        "O(n × m)", "O(n)"),
    "palindromic-substrings": (
        "Expand around each of the 2n-1 centres (characters and gaps). Every step outwards that still matches is one more "
        "palindrome, so count as you expand.",
        "O(n²)", "O(1)"),
    "minimum-window-substring": (
        "Sliding window with a 'still needed' count per character and a `missing` total. Grow right until nothing is missing, "
        "then shrink from the left as long as the window stays valid, recording the smallest window seen. Counts may go "
        "negative for surplus characters; only crossing back above 0 makes the window invalid again.",
        "O(n + m)", "O(k) for k distinct characters"),
    "sliding-window-maximum": (
        "A deque of indexes with decreasing values. Before adding an index, pop smaller values from the back (they can never be "
        "a maximum again), and drop the front once it slides out of the window. The front is always the current window's "
        "maximum.",
        "O(n), each index is added and removed once", "O(k)"),
    "merge-k-sorted-lists": (
        "Put the first item of each list in a min-heap with its list and position. Pop the smallest, output it, and push the "
        "next item from the same list. The heap never holds more than k items.",
        "O(N log k) for N items in total", "O(k)"),
    "running-median": (
        "Two heaps: a max-heap for the lower half and a min-heap for the upper half. Each number passes through the low heap "
        "into the high heap, then the halves are rebalanced so the low heap has the same size or one more. The median is "
        "the low heap's top, or the average of both tops.",
        "O(n log n)", "O(n)"),
    "meeting-rooms-needed": (
        "Turn each meeting into a +1 at its start and a -1 at its end, then sort all events. At equal times, the -1 sorts "
        "first, so a room freed at 10:00 can be reused at 10:00. The highest running total is the number of rooms.",
        "O(n log n)", "O(n)"),
    "task-scheduler": (
        "The most frequent task sets the shape: `top - 1` full blocks of `n + 1` slots, plus a final block for every task "
        "that shares the top count. If there are more tasks than that frame, no idle time is needed and the answer is just "
        "the number of tasks.",
        "O(n)", "O(1), at most 26 task types"),
    "largest-rectangle-in-histogram": (
        "Keep a stack of indexes with increasing heights. When a lower bar arrives, pop taller bars: each popped bar is the "
        "height of a rectangle reaching from just after the new stack top to just before the current index. A sentinel 0 at "
        "the end flushes what's left.",
        "O(n)", "O(n)"),
    "course-schedule-order": (
        "Kahn's topological sort: count each course's prerequisites, start with those that have none, and when you take a "
        "course, reduce the count of the courses that depend on it. A min-heap instead of a queue makes the order "
        "deterministic (smallest ready course first). If not every course gets taken, there's a cycle, so return [].",
        "O((V + E) log V)", "O(V + E)"),
    "test-execution-order": (
        "The same topological sort as course scheduling, applied to test dependencies: parse each test's comma-separated "
        "dependency list, run tests whose dependencies are done, and pick alphabetically among ready tests. A dependency "
        "cycle leaves tests unrun, so return [].",
        "O((T + D) log T)", "O(T + D)"),
    "shortest-path-in-a-grid": (
        "Breadth-first search from the top-left corner. BFS reaches cells in order of distance, so the first time it reaches "
        "the bottom-right corner is the shortest path. Record a cell's distance when you first queue it, so it's never queued "
        "twice. Blocked start or end means -1.",
        "O(rows × cols)", "O(rows × cols)"),
    "word-ladder": (
        "BFS where words are nodes and one-letter changes are edges. Instead of comparing every pair of words, generate all "
        "25 × length variants of the current word and keep the ones in the vocabulary. Mark words as seen when you queue them. "
        "The distance counts words, so the start word is 1.",
        "O(N × L × 26)", "O(N)"),
    "rotting-oranges": (
        "Multi-source BFS: start with every rotten orange at once and spread one minute per level. Count fresh oranges up "
        "front, decreasing as they rot. If any are left when the spreading stops, some were unreachable: return -1.",
        "O(rows × cols)", "O(rows × cols)"),
    "network-delay-time": (
        "Dijkstra's algorithm with a min-heap of (time, node). The first time a node is popped, its time is final; skip later "
        "pops of the same node. The answer is the largest final time, or -1 if some node was never reached. It works because "
        "all delays are non-negative.",
        "O(E log V)", "O(V + E)"),
    "connected-components": (
        "Union-find: every node starts as its own group. For each edge, find the roots of both ends; if they differ, join "
        "them and decrease the group count. Path halving (`parent[x] = parent[parent[x]]`) keeps the trees flat.",
        "O(E × α(V)), practically linear", "O(V)"),
    "word-search-in-grid": (
        "Try every cell as a start and backtrack: match the current letter, mark the cell used, try the four neighbours for "
        "the next letter, then unmark it on the way back. Unmarking is what lets a different path reuse the cell.",
        "O(cells × 3^L) in the worst case", "O(L) recursion depth"),
    "n-queens-count": (
        "Place one queen per row. A column is free if no earlier queen uses it or either diagonal through it: `row - col` is "
        "constant along one diagonal and `row + col` along the other. Sets make each check O(1), and you backtrack row by "
        "row, counting complete boards.",
        "O(n!) roughly", "O(n)"),
    "lru-cache-simulation": (
        "An ordered dictionary keeps keys from least to most recently used. `get` moves the key to the end; `put` inserts or "
        "updates it, moves it to the end, and evicts from the front when over capacity. In Java, `LinkedHashMap` with "
        "access order does the same.",
        "O(1) per operation", "O(capacity)"),
    "min-stack-simulation": (
        "Store each value together with the minimum of the stack at the moment it was pushed. The top pair always holds the "
        "current minimum, and popping restores the previous one automatically, with no searching.",
        "O(1) per operation", "O(n)"),
    "flaky-test-detector": (
        "Group results by (commit, test). A test is flaky when the same code gave both PASS and FAIL, so look for a group "
        "with two different results. Different results on different commits could be a real regression, which is why the "
        "commit is part of the key.",
        "O(n log n) for the sorted output", "O(n)"),
    "p95-latency": (
        "Nearest-rank percentile: sort, then take rank `ceil(p × n / 100)` (1-based). `-(-a // b)` is integer ceiling "
        "division, avoiding float rounding. Clamp the rank to at least 1 and return -1 for no data.",
        "O(n log n)", "O(n)"),
    "basic-calculator": (
        "Read numbers digit by digit and remember the operator before each one. `+` and `-` push the number (negated for "
        "`-`); `*` and `/` combine it straight away with the top of the stack, which gives them higher precedence. Summing "
        "the stack at the end finishes the `+`/`-` work. A sentinel '+' flushes the last number.",
        "O(n)", "O(n)"),
    "median-of-two-sorted-lists": (
        "Binary-search a cut in the shorter list; the cut in the other list follows, so the left sides together hold half "
        "the elements. The cut is right when every left value is at most every right value. Then the median comes from the "
        "values at the cut. Infinities stand in for an empty side.",
        "O(log min(m, n))", "O(1)"),
    "first-missing-positive": (
        "Use the list itself as a hash table: swap each value v in 1..n into slot v-1 until every slot holds its own number "
        "or something out of range. Then the first slot i that doesn't hold i+1 gives the answer, or n+1 if all do. Each swap "
        "puts one value in its final place, so it stays linear.",
        "O(n)", "O(1) in place (O(n) here for the copy)"),
    "count-inversions": (
        "Merge sort that counts. When an element from the right half is placed before the remaining elements of the left "
        "half, it forms an inversion with each of them, so add `len(left) - i`. The total is the sum over all merges.",
        "O(n log n)", "O(n)"),
    "group-log-errors": (
        "Split each line into at most four parts so the message keeps its spaces. Count messages of ERROR lines, sort by "
        "count descending then message, and format each as 'message: count'. Lines with fewer parts are skipped.",
        "O(n log n)", "O(n)"),
    "regex-dot-star-matching": (
        "Recursive matching with memoisation on (text index, pattern index). If the next pattern character is `*`, either "
        "skip 'x*' entirely or, when the current character matches, consume one character and stay on the same pattern. "
        "Otherwise match one character and move both on. `.` matches any single character.",
        "O(n × m) with memoisation", "O(n × m)"),

    # ── test-writing challenges: the model suite is shown below the write-up ──
    "test-password-policy": (
        "Strong suites test each rule at its edges rather than one 'valid' and one 'invalid' password. That means lengths "
        "7/8 and 64/65; each character class missing on its own; spaces, tabs and newlines; a non-letter where an upper-case "
        "letter is required; and the order problems are reported in. Each of our planted bugs moves one of those edges, so "
        "only a test sitting exactly on that edge catches it.",
        "–", "–"),
    "test-checkout-pricing": (
        "Pricing bugs hide at thresholds and in the order of operations. Test the coupon exactly at, just below and just "
        "above its minimum; a member and a coupon together, so the order of discounts shows; an unknown coupon; a coupon in "
        "the wrong case; the member rate on its own; a total that needs rounding; and a negative subtotal. Assert exact "
        "amounts, not 'less than before'.",
        "–", "–"),
    "test-retry-helper": (
        "Use a fake action that counts its calls and fails a set number of times. Then assert exactly how many calls "
        "happened, not just the result: success on the last allowed attempt, failure after all attempts with the last "
        "error raised, no extra call after a success, the default number of attempts, and rejection of zero attempts.",
        "–", "–"),
    "api-test-product-listing": (
        "Check behaviour, not just status codes: the default page size, both sort directions, that a filter actually removes "
        "other categories, that `in_stock=true` drops out-of-stock items, 404 for a missing product, and the upper limit on "
        "`limit`. Each check compares the response body with what the documented rule says it should contain.",
        "–", "–"),
    "api-test-auth": (
        "Cover the 401/403 difference precisely: no or unknown token is 401 (who are you?), and a valid token with the "
        "wrong role is 403 (you may not). Also test that a wrong password fails to log in, and that customers can't create "
        "or delete products while admins can. Asserting only 'not 200' lets half of these bugs through.",
        "–", "–"),
    "api-test-products-and-orders": (
        "Go beyond the happy path. Creating returns 201 with a Location header that points at the new product. Duplicates "
        "are rejected regardless of case. Prices must be positive. Orders reduce stock, and ordering stock + 1 fails. The "
        "discount takes the documented amount off. One customer can't read another's order.",
        "–", "–"),
    "selenium-login-page-object": (
        "Keep locators and actions in the page object and assertions in the test. Cover a successful login (check the "
        "heading shows the user's name, not just that something loaded), a wrong password (the error appears with the exact "
        "text) and the right password not being rejected. Explicit waits on the result element avoid flaky sleeps.",
        "–", "–"),
    "selenium-read-a-table": (
        "Wait for the spinner to go, click the header, then read every row's total, convert '1,250.00' to a number and "
        "compare the whole list with `sorted(..., reverse=True)`. Checking only the first row, or comparing text, misses "
        "most of the planted sorting bugs.",
        "–", "–"),
    "playwright-checkout-flow": (
        "Drive the real flow with role and label locators and web-first assertions (`expect(...).to_have_text`), which retry "
        "until the page settles. Check the basket badge after each add, that search really filters, that a postcode with a "
        "space is accepted, and the exact confirmation heading and order-number format.",
        "–", "–"),
    "appium-android-login": (
        "Create the session with `UiAutomator2Options`, locate fields by accessibility id (stable across layouts and "
        "languages), wait explicitly for the result screen, and always quit the driver in a fixture's teardown. Accessibility "
        "ids beat XPath on mobile: they're faster and don't break when the layout changes.",
        "–", "–"),
}

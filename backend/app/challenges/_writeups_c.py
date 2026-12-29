"""Write-ups, part C (see writeups.py). Entries are (approach, time, space)."""

C: dict[str, tuple[str, str, str]] = {
    "excel-column-title": (
        "Like base 26, except the digits run 1 to 26 instead of 0 to 25, so subtract 1 before each step. Then `n % 26` picks "
        "the letter and `n // 26` moves to the next position. Forgetting the `- 1` turns 26 into 'A@' instead of 'Z'.",
        "O(log n)", "O(log n)"),
    "add-binary-strings": (
        "Schoolbook addition from the right: add the two current bits and the carry, write `total % 2`, carry `total // 2`. "
        "Keep looping while either string has bits left or a carry remains, so the final carry isn't lost. Build the result "
        "backwards and reverse it once.",
        "O(max(n, m))", "O(max(n, m))"),
    "add-big-numbers": (
        "The binary addition loop with base 10: add digit pairs from the right with a carry and keep going while digits or "
        "a carry remain. Converting to `int` would work in Python but defeats the point; Java's `long` overflows.",
        "O(max(n, m))", "O(max(n, m))"),
    "multiply-big-numbers": (
        "Long multiplication in an array of `len(a) + len(b)` digits: the product of digits i and j lands at position "
        "`i + j + 1`, with its carry at `i + j`. After all pairs, strip leading zeros, and return '0' if nothing is left.",
        "O(n × m)", "O(n + m)"),
    "validate-ipv4": (
        "Exactly four dot-separated parts. Each must be ASCII digits only (no sign, no spaces, no Unicode digits), have no "
        "leading zero unless it is '0', and be at most 255. Each rule is a separate test case: '256.1.1.1', '01.1.1.1', "
        "'1.1.1', '1..1.1'.",
        "O(n)", "O(n) for the parts"),
    "sort-versions": (
        "Sort by a numeric key: split on dots and convert each part to int, so 1.10 comes after 1.9. Dropping trailing zeros "
        "makes '1.0' and '1' equal keys, and Python's stable sort keeps their original order.",
        "O(n log n × parts)", "O(n)"),
    "changed-config-keys": (
        "Take the union of keys from both configs. A key changed if `before.get(k) != after.get(k)`. `get` returns None for "
        "a missing key, so added and removed keys count as changes without extra code. Sort for a stable report.",
        "O(k log k)", "O(k)"),
    "frequency-sort-characters": (
        "Count characters, order them by `(-count, char)` (most frequent first, ties alphabetical), and write each one "
        "`count` times. Bucket sort by count avoids the sort but needs the same tie-break.",
        "O(n + k log k)", "O(n)"),
    "majority-element": (
        "Boyer-Moore voting: keep a candidate and a counter. Matching values add a vote and others remove one; when the "
        "counter hits 0, the next value becomes the candidate. A value that fills more than half the list can't be voted "
        "out.",
        "O(n)", "O(1)"),
    "nearby-duplicate": (
        "Remember the last index of every value. When a value appears again, check the distance to its last position; if "
        "it's at most k you're done. Updating the stored index every time keeps the nearest previous position.",
        "O(n)", "O(n)"),
    "best-time-to-buy-and-sell": (
        "Walk the prices once, tracking the lowest price so far. The best sale today is `price - lowest`. Because the "
        "minimum only looks backwards, you can never 'buy' after you sell. Profit stays 0 if prices only fall.",
        "O(n)", "O(1)"),
    "maximum-subarray-sum": (
        "Kadane's algorithm: at each number, either extend the current run or start fresh from this number, whichever is "
        "bigger. Track the best run seen. Starting from `nums[0]` rather than 0 keeps all-negative lists correct.",
        "O(n)", "O(1)"),
    "three-sum": (
        "Sort first. Fix each number in turn and look for two numbers after it that cancel it out, using two pointers that "
        "move inwards depending on whether the sum is too small or too big. Skipping equal neighbours, both for the fixed "
        "number and after a hit, removes duplicate triplets.",
        "O(n²)", "O(1) besides the output and the sort"),
    "container-with-most-water": (
        "Start with the widest container (both ends) and move the shorter wall inwards each step. Moving the taller wall can "
        "never help, because the width shrinks and the height is still limited by the short wall. One pass checks every "
        "container that could be the best.",
        "O(n)", "O(1)"),
    "sort-colors": (
        "Three pointers: everything before `lo` is 0, everything after `hi` is 2, and `mid` scans. A 0 swaps to `lo`, a 2 "
        "swaps to `hi`, and a 1 stays. Don't advance `mid` after swapping with `hi`: the value that came back hasn't been "
        "checked yet.",
        "O(n)", "O(1) in place (O(n) here for the copy)"),
    "subarray-sum-equals-k": (
        "Prefix sums: the part between two positions sums to k when `prefix_now - prefix_before = k`. Keep a count of every "
        "prefix sum seen so far (starting with 0 seen once) and add the count of `total - k` at each step. This works with "
        "negative numbers, where a sliding window doesn't.",
        "O(n)", "O(n)"),
    "longest-consecutive-sequence": (
        "Put every value in a set. Only start counting from a value whose predecessor isn't in the set, because that's the "
        "start of a run, then count upwards. Each value is visited at most twice, so it's linear despite the inner loop.",
        "O(n)", "O(n)"),
    "kth-largest-element": (
        "Keep a min-heap of the k largest values seen. Push each value and pop the smallest whenever the heap grows past k. "
        "At the end, the top of the heap is the k-th largest. Sorting is simpler at O(n log n); quickselect averages O(n).",
        "O(n log k)", "O(k)"),
    "top-k-frequent-numbers": (
        "Count occurrences, then sort the distinct values by `(-count, value)` and take k. The tie-break on value is what "
        "makes the answer deterministic. With bucket sort by frequency this becomes O(n).",
        "O(n + d log d) for d distinct values", "O(d)"),
    "remove-duplicates-from-sorted-list": (
        "Duplicates sit next to each other in a sorted list. A write pointer `w` marks where the next unique value goes, and "
        "the read pointer copies a value only when it differs from the last one written. The unique values end up in the "
        "first `w` slots.",
        "O(n)", "O(1) in place"),
    "find-the-missing-and-repeated": (
        "One pass with a set finds the repeated value: the first one already seen. Then the missing value is the number from "
        "1 to n that isn't in the set. The sum and sum-of-squares formulas do it in O(1) space if asked.",
        "O(n)", "O(n)"),
    "leaders-in-an-array": (
        "Scan from the right, keeping the biggest value seen so far. An element is a leader when it beats that maximum. "
        "Reverse the collected leaders at the end to restore left-to-right order. The last element is always a leader.",
        "O(n)", "O(n) for the output"),
    "pairs-with-difference": (
        "Count each value. For k = 0, a pair needs a value that appears at least twice. For k > 0, count the distinct values "
        "n where `n + k` also exists; looking only upwards counts each pair once.",
        "O(n)", "O(n)"),
    "max-sum-of-k-consecutive": (
        "Sum the first k values, then slide: add the new value entering the window and subtract the one leaving. Each step is "
        "O(1) instead of re-adding k numbers.",
        "O(n)", "O(1)"),
    "shortest-subarray-with-sum": (
        "A variable-size sliding window (valid because all numbers are positive). Grow on the right; while the sum reaches "
        "the target, record the size and shrink from the left. Return 0 when no window ever reaches the target.",
        "O(n), each element enters and leaves once", "O(1)"),
    "character-replacement": (
        "Sliding window where the letters you'd change are `window size - count of the most common letter`. Shrink from the "
        "left whenever that exceeds k. `best_count` never needs to decrease, because a smaller value could never give a "
        "longer answer.",
        "O(n)", "O(1), 26 letters"),
    "find-all-anagrams": (
        "Slide a window the length of `p` over `s` and keep letter counts for both. Add the entering letter, remove the one "
        "falling out of the window, and record the start whenever the two count arrays are equal. Comparing 26 numbers per "
        "step keeps it linear.",
        "O(n × 26)", "O(1)"),
    "requests-over-rate-limit": (
        "Keep the times of accepted requests still inside the window in a deque. For each new request, drop timestamps older "
        "than `t - window` from the front, then accept it if there's room, otherwise count a rejection. Rejected requests "
        "aren't stored, because they don't use up the limit.",
        "O(n)", "O(limit)"),
    "evaluate-reverse-polish": (
        "Push numbers onto a stack. An operator pops two values; the second pop is the left operand, which matters for `-` "
        "and `/`. Division truncates towards zero (`int(a / b)`), unlike Python's `//`, which rounds down for negatives.",
        "O(n)", "O(n)"),
    "daily-temperatures": (
        "Keep a stack of indexes whose warmer day hasn't come yet; their temperatures decrease from bottom to top. When a "
        "warmer day arrives, pop every colder day and record the gap. Each index is pushed and popped once.",
        "O(n)", "O(n)"),
    "next-greater-element": (
        "Monotonic stack, as in daily temperatures: indexes wait on the stack until a bigger value appears, which becomes "
        "their answer. Anything left at the end keeps -1.",
        "O(n)", "O(n)"),
    "simplify-file-path": (
        "Split on '/' and use a stack of folder names. Empty parts (from '//') and '.' do nothing, '..' pops a folder if "
        "there is one, and anything else is pushed. Join with '/' and add the leading slash.",
        "O(n)", "O(n)"),
    "decode-nested-string": (
        "On '[', push the text built so far and the repeat count, then start fresh. On ']', pop them and set the current "
        "text to `previous + current * count`. Counts can have several digits, so build them with `num * 10 + digit`.",
        "O(output length)", "O(output length)"),
    "remove-adjacent-duplicates": (
        "A stack of characters. If the next character matches the top, pop (the pair cancels); otherwise push. That handles "
        "chain reactions such as 'abba' collapsing to '' in a single pass.",
        "O(n)", "O(n)"),
    "rotate-matrix": (
        "A clockwise rotation is a transpose followed by reversing each row. `zip(*matrix)` transposes and `[::-1]` reverses. "
        "The in-place interview version swaps four cells at a time, ring by ring.",
        "O(n²)", "O(n²) here, O(1) in place"),
    "spiral-order": (
        "Take the top row, then rotate what's left counter-clockwise (transpose and reverse the row order) so the next edge "
        "becomes the top row. Repeat until nothing is left. The boundary-pointer version (top, bottom, left, right) avoids "
        "the copies.",
        "O(rows × cols) with boundaries", "O(rows × cols)"),
    "set-matrix-zeroes": (
        "Two passes. First record which rows and columns contain a 0, then rebuild the matrix with zeros wherever the row or "
        "column was recorded. Zeroing while you scan is the trap: new zeros would wipe out more rows and columns.",
        "O(rows × cols)", "O(rows + cols)"),
    "search-a-sorted-matrix": (
        "Start at the top-right corner. If the value is too big, everything below it in that column is bigger too, so move "
        "left; if it's too small, move down. Each step rules out a whole row or column.",
        "O(rows + cols)", "O(1)"),
    "count-islands": (
        "Scan the grid. Each unvisited land cell starts a new island: count it, then flood-fill all connected land (up, down, "
        "left, right) so it isn't counted again. An explicit stack avoids recursion limits on big grids.",
        "O(rows × cols)", "O(rows × cols)"),
    "valid-sudoku": (
        "Each filled cell creates three facts: digit v is in row r, in column c, and in box (r//3, c//3). Store them as "
        "tuples in one set; seeing any fact twice breaks a rule. Empty cells are skipped. Solvability isn't checked, only "
        "rule breaks.",
        "O(81), constant", "O(81)"),
    "search-rotated-sorted-list": (
        "In a rotated sorted list, at least one half around `mid` is still sorted. Work out which half, check whether the "
        "target falls inside that half's range, and discard the other half. It's still a binary search.",
        "O(log n)", "O(1)"),
    "first-and-last-position": (
        "Two binary searches: `bisect_left` finds the first index where the target could go and `bisect_right` the one after "
        "the last copy. If the first position doesn't hold the target, it isn't present.",
        "O(log n)", "O(1)"),
    "peak-of-a-mountain": (
        "Binary search on the slope: if `nums[mid] < nums[mid + 1]`, you're on the way up and the peak is to the right; "
        "otherwise it's at mid or to the left. The window closes on the peak.",
        "O(log n)", "O(1)"),
    "minimum-in-rotated-list": (
        "Compare the middle with the right end. If `nums[mid] > nums[hi]`, the drop (and the minimum) is to the right of mid; "
        "otherwise the minimum is at mid or to its left. Comparing with the right end, not the left, avoids an edge case "
        "when the list isn't rotated.",
        "O(log n)", "O(1)"),
    "generate-parentheses": (
        "Backtracking with two counts: you may add '(' while fewer than n are open, and ')' only while closes are fewer than "
        "opens. Those two rules make every finished string valid, so nothing has to be filtered afterwards.",
        "O(Catalan(n) × n)", "O(n) recursion depth"),
    "phone-letter-combinations": (
        "Build the answers level by level: start with [''] and, for each digit, extend every partial word with each of that "
        "digit's letters. An empty input returns [] rather than [''].",
        "O(4ⁿ × n)", "O(4ⁿ × n)"),
    "all-subsets": (
        "Start with the empty set. For each number, copy every subset you have and add the number to the copy. That doubles "
        "the collection each time, giving all 2ⁿ subsets. Sorting first fixes the output order.",
        "O(2ⁿ × n)", "O(2ⁿ × n)"),
    "all-permutations": (
        "Choose each number as the first element and put it in front of every permutation of the rest. The base case, an "
        "empty list, has exactly one permutation: the empty one. Backtracking with swaps in place does the same with less "
        "copying.",
        "O(n! × n)", "O(n! × n)"),
    "combination-sum": (
        "Backtracking over sorted candidates. Recursing with the same start index lets a number be reused, and never looking "
        "back stops [2,3] and [3,2] both appearing. Because the list is sorted, `break` as soon as a candidate is bigger "
        "than what's left.",
        "Exponential in target / smallest candidate", "O(target / smallest) recursion depth"),
    "power-function": (
        "Exponentiation by squaring: walk the exponent's bits. Square the base at every step and multiply it into the result "
        "when the bit is 1. Taking `% 1_000_000_007` after each multiplication keeps numbers small, which is what lets the "
        "Java version use `long`.",
        "O(log exp)", "O(1)"),
}

"""Write-ups, part B (see writeups.py). Entries are (approach, time, space)."""

B: dict[str, tuple[str, str, str]] = {
    "longest-word": (
        "Walk the words and replace the current best only when a word is strictly longer, so ties keep the earlier word. "
        "Splitting on single spaces matches the task's definition of a word.",
        "O(n)", "O(n) for the split"),
    "is-pangram": (
        "Build the set of letters in the lower-cased sentence and check the whole alphabet is a subset of it. Digits and "
        "punctuation in the set don't matter, because only the 26 letters have to be present.",
        "O(n)", "O(1), at most 26 letters plus symbols"),
    "digits-only": (
        "An empty string is not 'only digits', so reject it first. Then every character must be between '0' and '9'. "
        "`str.isdigit()` would also accept characters like '²' and other Unicode digits, which is why the explicit range "
        "is safer for input validation.",
        "O(n)", "O(1)"),
    "sum-of-even-numbers": (
        "Filter with `n % 2 == 0` and add up the rest. Negative even numbers count too, and 0 is even but adds nothing.",
        "O(n)", "O(1)"),
    "linear-search": (
        "Check each element in order and return the first index that matches, or -1 after the loop. It's the baseline every "
        "faster search is compared to, and the only option when the list isn't sorted.",
        "O(n)", "O(1)"),
    "move-zeros-to-end": (
        "Collect the non-zero numbers in their original order, then add as many zeros as were removed. In place, keep a "
        "'write' index: copy each non-zero forward and fill the tail with zeros. Same result, O(1) extra space.",
        "O(n)", "O(n), or O(1) in place"),
    "rotate-a-list": (
        "Rotating by the list's length changes nothing, so reduce k with `k %= len(nums)` first; that also copes with huge k. "
        "Then the last k elements go in front of the rest. Guard the empty list before taking the modulo, or you divide by "
        "zero.",
        "O(n)", "O(n)"),
    "merge-two-sorted-lists": (
        "Two pointers, one per list. Repeatedly take the smaller front element (`<=` keeps it stable), and when one list runs "
        "out, append the rest of the other. This is the merge step of merge sort.",
        "O(n + m)", "O(n + m) for the output"),
    "remove-a-value": (
        "A list comprehension that keeps everything not equal to `val`. Building a new list avoids the classic bug of "
        "removing items from a list while looping over it, which skips elements.",
        "O(n)", "O(n)"),
    "find-duplicate-numbers": (
        "One pass with two sets: `seen` for values met once and `dupes` for values met again. A value goes into `dupes` the "
        "second time, and the set keeps it from being listed twice. Sort at the end for a stable answer.",
        "O(n log n) for the sort", "O(n)"),
    "intersection-of-two-lists": (
        "Turn both lists into sets and intersect them with `&`. Duplicates collapse automatically, and sorting gives a "
        "predictable order. Without sets, sort both lists and walk them with two pointers.",
        "O(n + m) plus sorting the result", "O(n + m)"),
    "is-list-sorted": (
        "Every element must be less than or equal to the next one. `all()` stops at the first pair out of order, and empty "
        "or single-element lists count as sorted.",
        "O(n)", "O(1)"),
    "diagonal-sum": (
        "Add `matrix[i][i]` (main diagonal) and `matrix[i][n-1-i]` (anti-diagonal) for each row. When n is odd, both "
        "diagonals share the centre cell, so subtract it once.",
        "O(n)", "O(1)"),
    "transpose-a-matrix": (
        "Row i, column j moves to row j, column i. `zip(*matrix)` groups the i-th item of every row together, which is "
        "exactly a column. It also works for non-square matrices: a 2×3 becomes a 3×2.",
        "O(rows × cols)", "O(rows × cols) for the result"),
    "multiplication-table": (
        "Multiply n by 1 to 10. The only trap is the range end: `range(1, 11)` stops before 11.",
        "O(1), always ten values", "O(1)"),
    "celsius-to-fahrenheit": (
        "F = C × 9/5 + 32. In Java, write `9.0 / 5` or keep the value a `double`: `9 / 5` in integer arithmetic is 1 and "
        "gives wrong answers.",
        "O(1)", "O(1)"),
    "binary-to-decimal": (
        "Read the bits left to right. Each step doubles what you have and adds the new bit: `value = value * 2 + bit`. "
        "This is Horner's rule, and it never needs powers of two.",
        "O(n)", "O(1)"),
    "decimal-to-binary": (
        "Repeatedly divide by 2: the remainder is the next bit from the right, so prepend it. Handle 0 separately, otherwise "
        "the loop never runs and you return an empty string.",
        "O(log n)", "O(log n)"),
    "count-digits": (
        "Take the absolute value so the minus sign isn't counted, then the length of its decimal string. Note 0 has one "
        "digit, which the 'divide by 10 until zero' loop gets wrong unless you special-case it.",
        "O(d)", "O(d)"),
    "perfect-number": (
        "Proper divisors come in pairs (i, n/i), so you only need to try i up to √n. Start the total at 1 (always a divisor "
        "for n > 1) and add both halves of each pair, skipping the duplicate when i equals n/i.",
        "O(√n)", "O(1)"),
    "power-of-two": (
        "A power of two has exactly one bit set. `n & (n - 1)` clears the lowest set bit, so the result is 0 only when there "
        "was a single bit. The `n > 0` check rules out 0 and negatives.",
        "O(1)", "O(1)"),
    "word-frequency": (
        "Lower-case first so 'Test' and 'test' count as one word, split on single spaces and skip empty pieces from double "
        "spaces. Then tally with a dictionary.",
        "O(n)", "O(w) for w distinct words"),
    "max-consecutive-ones": (
        "Keep the length of the current run of 1s, resetting to 0 on every 0, and track the best run seen. One pass, two "
        "integers.",
        "O(n)", "O(1)"),
    "single-number": (
        "XOR has two useful rules: `x ^ x = 0` and `x ^ 0 = x`. XOR everything together and each pair cancels out, leaving "
        "the number that appears once. No extra memory, unlike a counting dictionary.",
        "O(n)", "O(1)"),
    "plus-one": (
        "Add one from the last digit. A digit below 9 just increments and you're done; a 9 becomes 0 and the carry moves "
        "left. If every digit was 9, you need an extra leading 1 (999 becomes 1000). Copy the list first so the caller's "
        "input isn't changed.",
        "O(n)", "O(n) for the copy"),
    "length-of-last-word": (
        "`split()` without arguments ignores trailing spaces, which is the usual trap here. The answer is the length of the "
        "last piece, or 0 if there are no words.",
        "O(n)", "O(n)"),
    "mask-an-email": (
        "Split on the first `@` with `partition`, keep the local part's first character, then `***@` and the domain. Real "
        "logging code should also cope with input that has no `@`; here the task guarantees one.",
        "O(n)", "O(n)"),
    "remove-duplicate-characters": (
        "Same pattern as de-duplicating numbers: a set of characters seen, and append a character only on first sight. "
        "Collect into a list and join once to avoid repeated string building.",
        "O(n)", "O(k) for k distinct characters"),
    "count-a-substring": (
        "`str.count` counts non-overlapping matches, which is what the task asks: 'xx' appears once in 'xxx'. Counting "
        "overlapping matches would need a loop that moves forward one character at a time after each hit.",
        "O(n × m) in the worst case", "O(1)"),
    "string-rotation": (
        "Every rotation of `a` appears inside `a + a`. So `b` is a rotation exactly when the lengths match and `b` is a "
        "substring of `a + a`. The length check matters: without it, 'xy' would count as a rotation of 'xyxy'.",
        "O(n) with a linear-time substring search", "O(n)"),
    "even-numbers-in-a-range": (
        "Loop from low to high inclusive (`high + 1` in the range) and keep the evens. Faster: start at the first even and "
        "step by 2. Negative bounds work because Python's `%` returns non-negative results.",
        "O(high - low)", "O(result size)"),
    "pascals-triangle-row": (
        "Each row comes from the previous one: pad it with a 0 on both sides and add neighbouring pairs. "
        "`zip([0] + row, row + [0])` lines those pairs up neatly. Row 0 is `[1]`.",
        "O(n²)", "O(n)"),
    "integer-square-root": (
        "Binary search for the largest `mid` with `mid * mid <= n`. Rounding mid up (`(lo + hi + 1) // 2`) keeps the "
        "`lo = mid` branch from looping forever. Newton's method converges faster, but binary search is easier to get right.",
        "O(log n)", "O(1)"),
    "count-upper-and-lower": (
        "Count characters where `isupper()` is true and where `islower()` is true. Digits, spaces and punctuation are "
        "neither, so they're left out of both counts automatically.",
        "O(n)", "O(1)"),
    "binary-search": (
        "Keep a window `[lo, hi]` that must contain the target if it's present. Compare with the middle: found it, or throw "
        "away the half that can't contain it. The loop runs while `lo <= hi`. Classic bugs are `<` instead of `<=` and "
        "forgetting the `+ 1` / `- 1`, which loops forever.",
        "O(log n)", "O(1)"),
    "valid-password-rules": (
        "Check each rule separately: length 8 to 20, no spaces, and at least one upper-case letter, one lower-case letter and "
        "one digit. Each `any()` is a single rule, so a failing test points at exactly one condition.",
        "O(n)", "O(1)"),
    "star-pyramid": (
        "Line i (1-based) has `2i - 1` stars, with `n - i` leading spaces to centre it. No trailing spaces, which matters "
        "when output is compared exactly.",
        "O(n²) characters in total", "O(n²) for the output"),
    "frequency-of-each-digit": (
        "Count digits in a list of ten slots indexed by the digit. `counts.index(max(counts))` returns the first index with "
        "the highest count, so ties go to the smallest digit, as the task wants.",
        "O(d)", "O(1)"),
    "swap-two-numbers": (
        "Python's tuple assignment `a, b = b, a` swaps without a temporary variable. The interview versions are arithmetic "
        "(`a = a + b; b = a - b; a = a - b`) or XOR. Both work, but the arithmetic one can overflow in Java, so in real "
        "code you'd just use a temp variable.",
        "O(1)", "O(1)"),
    "longest-common-prefix": (
        "Start with the first word as the prefix and shorten it until every other word starts with it. The prefix can only "
        "shrink, so the total work is bounded by the length of all the words. An empty list returns ''.",
        "O(total characters)", "O(1) besides the prefix"),
    "isomorphic-strings": (
        "The mapping has to work both ways: each letter of `a` always becomes the same letter of `b`, and no two letters map "
        "to the same one. Both hold exactly when the number of distinct letters in `a`, in `b`, and of distinct (a, b) pairs "
        "are all equal.",
        "O(n)", "O(k)"),
    "word-pattern": (
        "Same idea as isomorphic strings, with words instead of letters. The counts must match first; then a one-to-one "
        "match means distinct pattern letters, distinct words and distinct (letter, word) pairs all have the same count.",
        "O(n)", "O(n)"),
    "roman-to-integer": (
        "Add each symbol's value, except when a smaller symbol comes before a larger one (IV, CM): then subtract it. Looking "
        "one character ahead decides which. That rule covers all six subtractive pairs without listing them.",
        "O(n)", "O(1)"),
    "integer-to-roman": (
        "Greedy from a table that includes the subtractive pairs (900 CM, 400 CD, 90 XC, 40 XL, 9 IX, 4 IV). Take the "
        "largest value that fits as many times as it fits, then move to the next. Because the table includes those pairs, "
        "the greedy choice is always correct.",
        "O(1), the output is at most 15 symbols", "O(1)"),
    "string-to-integer": (
        "Follow the rules in order: skip leading spaces, read one optional sign, then read digits until anything else, and "
        "clamp to the 32-bit range. Stopping at the first non-digit ('42abc' gives 42) and clamping are the edge cases "
        "interviewers check.",
        "O(n)", "O(1)"),
    "count-and-say": (
        "Each term describes the previous one as 'count, digit' pairs for every run: '21' reads as 'one 2, one 1', so the "
        "next term is '1211'. The inner loop is the run-length logic from string compression, with the count written first.",
        "Exponential in n (the terms grow about 30% each step)", "O(length of the term)"),
    "reverse-only-vowels": (
        "Two pointers from both ends. Move each pointer past non-vowels; when both are on vowels, swap and move inwards. "
        "Consonants never move. Lower-casing for the check means capital vowels count too.",
        "O(n)", "O(n) for the character list"),
    "palindrome-after-one-deletion": (
        "Walk inwards from both ends while the characters match. At the first mismatch you get one deletion: skip either the "
        "left or the right character and check whether what's left is a palindrome. If you reach the middle without a "
        "mismatch, it was already a palindrome.",
        "O(n)", "O(n) for the slices, O(1) with index checks"),
    "decode-run-length": (
        "Read a character, then every digit after it, since a count may have more than one digit ('a12'). Repeat the "
        "character that many times and continue after the digits. Join the pieces once at the end.",
        "O(output length)", "O(output length)"),
    "excel-column-number": (
        "Columns are base 26 with digits A=1 to Z=26 (there's no zero digit). Read left to right: multiply by 26 and add "
        "the next letter's value. So AA = 26 + 1 = 27.",
        "O(n)", "O(1)"),
}

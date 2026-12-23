"""Most-asked advanced coding-interview problems: dynamic programming, graphs, heaps, hard sliding windows and
design-style problems. Python and Java reference solutions; tests run both through the sandbox."""
from ._spec import P

A = "Advanced"

ALL = [
    # ───────────── Dynamic programming ─────────────
    P("longest-increasing-subsequence", "Longest increasing subsequence", A, "Length of the longest strictly increasing subsequence.",
      "Return the length of the longest strictly increasing subsequence of `nums` (elements in order, not necessarily adjacent). Aim for O(n log n).\n\nExample: `[10, 9, 2, 5, 3, 7, 101, 18]` → `4` (2, 3, 7, 101).",
      "lis_length/lisLength(nums: list[int])", "int",
      [[[10, 9, 2, 5, 3, 7, 101, 18]], [[0, 1, 0, 3, 2, 3]], [[]], [[7, 7, 7]], [[5, 4, 3, 2, 1]], [[1, 3, 6, 7, 9, 4, 10, 5, 6]]],
      "from bisect import bisect_left\n\ndef lis_length(nums: list[int]) -> int:\n    tails = []\n    for n in nums:\n        i = bisect_left(tails, n)\n        if i == len(tails):\n            tails.append(n)\n        else:\n            tails[i] = n\n    return len(tails)\n",
      r'''class Solution {
    public static int lisLength(List<Integer> nums) {
        List<Integer> tails = new ArrayList<>();
        for (int n : nums) {
            int lo = 0, hi = tails.size();
            while (lo < hi) { int mid = (lo + hi) >>> 1; if (tails.get(mid) < n) lo = mid + 1; else hi = mid; }
            if (lo == tails.size()) tails.add(n); else tails.set(lo, n);
        }
        return tails.size();
    }
}
'''),
    P("longest-common-subsequence", "Longest common subsequence", A, "Classic 2-D dynamic programming on two strings.",
      "Return the length of the longest subsequence common to `a` and `b` (characters in order, not necessarily adjacent).\n\nExample: `\"abcde\", \"ace\"` → `3`.",
      "lcs_length/lcsLength(a: str; b: str)", "int",
      [["abcde", "ace"], ["abc", "def"], ["", "abc"], ["abc", "abc"], ["AGGTAB", "GXTXAYB"], ["bsbininm", "jmjkbkjkv"]],
      "def lcs_length(a: str, b: str) -> int:\n    prev = [0] * (len(b) + 1)\n    for x in a:\n        cur = [0]\n        for j, y in enumerate(b):\n            cur.append(prev[j] + 1 if x == y else max(prev[j + 1], cur[j]))\n        prev = cur\n    return prev[-1]\n",
      r'''class Solution {
    public static int lcsLength(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 1; i <= a.length(); i++)
            for (int j = 1; j <= b.length(); j++)
                dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        return dp[a.length()][b.length()];
    }
}
'''),
    P("edit-distance", "Edit distance", A, "Fewest inserts, deletes and replacements to turn one word into another.",
      "Return the minimum number of single-character insertions, deletions or replacements to turn `a` into `b` (Levenshtein distance). Fuzzy matchers in test tools use this.\n\nExample: `\"horse\", \"ros\"` → `3`.",
      "edit_distance/editDistance(a: str; b: str)", "int",
      [["horse", "ros"], ["intention", "execution"], ["", ""], ["", "abc"], ["same", "same"], ["kitten", "sitting"]],
      "def edit_distance(a: str, b: str) -> int:\n    prev = list(range(len(b) + 1))\n    for i, x in enumerate(a, 1):\n        cur = [i]\n        for j, y in enumerate(b, 1):\n            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x != y)))\n        prev = cur\n    return prev[-1]\n",
      r'''class Solution {
    public static int editDistance(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) dp[i][0] = i;
        for (int j = 0; j <= b.length(); j++) dp[0][j] = j;
        for (int i = 1; i <= a.length(); i++)
            for (int j = 1; j <= b.length(); j++)
                dp[i][j] = Math.min(Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                        dp[i - 1][j - 1] + (a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1));
        return dp[a.length()][b.length()];
    }
}
'''),
    P("word-break", "Word break", A, "Can a string be split into dictionary words?",
      "Return `true` if `s` can be split into a sequence of one or more words from `words` (words can be reused).\n\nExample: `\"applepenapple\", [\"apple\", \"pen\"]` → `true`.",
      "word_break/wordBreak(s: str; words: list[str])", "bool",
      [["applepenapple", ["apple", "pen"]], ["catsandog", ["cats", "dog", "sand", "and", "cat"]], ["", ["a"]], ["aaaaaaa", ["aaaa", "aaa"]], ["leetcode", ["leet", "code"]], ["ab", ["a"]]],
      "def word_break(s: str, words: list[str]) -> bool:\n    vocab = set(words)\n    ok = [True] + [False] * len(s)\n    for i in range(1, len(s) + 1):\n        ok[i] = any(ok[j] and s[j:i] in vocab for j in range(i))\n    return ok[-1]\n",
      r'''class Solution {
    public static boolean wordBreak(String s, List<String> words) {
        Set<String> vocab = new HashSet<>(words);
        boolean[] ok = new boolean[s.length() + 1];
        ok[0] = true;
        for (int i = 1; i <= s.length(); i++)
            for (int j = 0; j < i && !ok[i]; j++) ok[i] = ok[j] && vocab.contains(s.substring(j, i));
        return ok[s.length()];
    }
}
'''),
    P("decode-ways", "Decode ways", A, "Count the ways to read digits as letters (A=1 … Z=26).",
      "Letters are encoded as `A`=1 … `Z`=26. Return how many ways the digit string `s` can be decoded. A `0` can only be part of `10` or `20`.\n\nExample: `\"226\"` → `3` (BZ, VF, BBF).",
      "decode_ways/decodeWays(s: str)", "int",
      [["226"], ["12"], ["06"], ["0"], ["10"], ["11106"], ["111111111111111111111111111111111111111111111"]],
      "def decode_ways(s: str) -> int:\n    prev, cur = 1, 1 if s and s[0] != '0' else 0\n    if not s:\n        return 0\n    for i in range(1, len(s)):\n        nxt = 0\n        if s[i] != '0':\n            nxt += cur\n        if 10 <= int(s[i - 1:i + 1]) <= 26:\n            nxt += prev\n        prev, cur = cur, nxt\n    return cur\n",
      r'''class Solution {
    public static int decodeWays(String s) {
        if (s.isEmpty()) return 0;
        int prev = 1, cur = s.charAt(0) != '0' ? 1 : 0;
        for (int i = 1; i < s.length(); i++) {
            int next = 0;
            if (s.charAt(i) != '0') next += cur;
            int two = Integer.parseInt(s.substring(i - 1, i + 1));
            if (two >= 10 && two <= 26) next += prev;
            prev = cur; cur = next;
        }
        return cur;
    }
}
'''),
    P("partition-equal-subset", "Partition into two equal halves", A, "Can a list be split into two parts with equal sums?",
      "Return `true` if the positive numbers in `nums` can be divided into two groups with the same sum (subset-sum DP).\n\nExample: `[1, 5, 11, 5]` → `true` ([1, 5, 5] and [11]).",
      "can_partition/canPartition(nums: list[int])", "bool",
      [[[1, 5, 11, 5]], [[1, 2, 3, 5]], [[]], [[2, 2]], [[1]], [[3, 3, 3, 4, 5]], [[100, 100, 100, 100, 100, 100, 100, 100, 100, 99, 97]]],
      "def can_partition(nums: list[int]) -> bool:\n    total = sum(nums)\n    if total % 2:\n        return False\n    reach = {0}\n    for n in nums:\n        reach |= {r + n for r in reach}\n    return total // 2 in reach\n",
      r'''class Solution {
    public static boolean canPartition(List<Integer> nums) {
        int total = 0;
        for (int n : nums) total += n;
        if (total % 2 == 1) return false;
        boolean[] can = new boolean[total / 2 + 1];
        can[0] = true;
        for (int n : nums) for (int s = total / 2; s >= n; s--) can[s] |= can[s - n];
        return can[total / 2];
    }
}
'''),
    P("knapsack", "0/1 knapsack", A, "Best value that fits in a capacity, each item once.",
      "Item `i` has weight `weights[i]` and value `values[i]`. Each item can be taken at most once. Return the largest total value whose total weight is at most `capacity`.\n\nExample: weights `[1, 3, 4, 5]`, values `[1, 4, 5, 7]`, capacity `7` → `9`.",
      "knapsack/knapsack(weights: list[int]; values: list[int]; capacity: int)", "int",
      [[[1, 3, 4, 5], [1, 4, 5, 7], 7], [[], [], 10], [[5], [10], 4], [[2, 2, 2], [3, 3, 3], 4], [[10, 20, 30], [60, 100, 120], 50]],
      "def knapsack(weights: list[int], values: list[int], capacity: int) -> int:\n    best = [0] * (capacity + 1)\n    for w, v in zip(weights, values):\n        for c in range(capacity, w - 1, -1):\n            best[c] = max(best[c], best[c - w] + v)\n    return best[capacity]\n",
      r'''class Solution {
    public static int knapsack(List<Integer> weights, List<Integer> values, int capacity) {
        int[] best = new int[capacity + 1];
        for (int i = 0; i < weights.size(); i++) {
            int w = weights.get(i), v = values.get(i);
            for (int c = capacity; c >= w; c--) best[c] = Math.max(best[c], best[c - w] + v);
        }
        return best[capacity];
    }
}
'''),
    P("maximum-product-subarray", "Maximum product subarray", A, "Track the max and min products as you go.",
      "Return the largest product of any non-empty contiguous part of `nums`. Negatives flip signs, so keep both the largest and smallest product ending at each position.\n\nExample: `[2, 3, -2, 4]` → `6`.",
      "max_product/maxProduct(nums: list[int])", "int",
      [[[2, 3, -2, 4]], [[-2, 0, -1]], [[-2]], [[-2, 3, -4]], [[0, 2]], [[-1, -2, -3, 0, 4]]],
      "def max_product(nums: list[int]) -> int:\n    best = hi = lo = nums[0]\n    for n in nums[1:]:\n        hi, lo = max(n, hi * n, lo * n), min(n, hi * n, lo * n)\n        best = max(best, hi)\n    return best\n",
      r'''class Solution {
    public static int maxProduct(List<Integer> nums) {
        int best = nums.get(0), hi = best, lo = best;
        for (int i = 1; i < nums.size(); i++) {
            int n = nums.get(i), a = hi * n, b = lo * n;
            hi = Math.max(n, Math.max(a, b));
            lo = Math.min(n, Math.min(a, b));
            best = Math.max(best, hi);
        }
        return best;
    }
}
'''),
    P("trapping-rain-water", "Trapping rain water", A, "How much water sits between the bars?",
      "`heights` describes bars of width 1. Return how many units of rain water are trapped between them after rain. Two pointers give O(n) time and O(1) memory.\n\nExample: `[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]` → `6`.",
      "trap_water/trapWater(heights: list[int])", "int",
      [[[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], [[4, 2, 0, 3, 2, 5]], [[]], [[1, 2, 3]], [[3, 0, 3]], [[5, 4, 1, 2]]],
      "def trap_water(heights: list[int]) -> int:\n    i, j = 0, len(heights) - 1\n    left = right = water = 0\n    while i < j:\n        if heights[i] < heights[j]:\n            left = max(left, heights[i])\n            water += left - heights[i]\n            i += 1\n        else:\n            right = max(right, heights[j])\n            water += right - heights[j]\n            j -= 1\n    return water\n",
      r'''class Solution {
    public static int trapWater(List<Integer> h) {
        int i = 0, j = h.size() - 1, left = 0, right = 0, water = 0;
        while (i < j) {
            if (h.get(i) < h.get(j)) { left = Math.max(left, h.get(i)); water += left - h.get(i++); }
            else { right = Math.max(right, h.get(j)); water += right - h.get(j--); }
        }
        return water;
    }
}
'''),
    P("longest-valid-parentheses", "Longest valid parentheses", A, "Longest well-formed run of brackets.",
      "`s` contains only `(` and `)`. Return the length of the longest contiguous substring that is a valid, balanced parentheses string.\n\nExample: `\")()())\"` → `4`.",
      "longest_valid_parens/longestValidParens(s: str)", "int",
      [[")()())"], ["(()"], [""], ["()(())"], ["(((("], ["()(()"], [")(((((()())()()))()(()))("]],
      "def longest_valid_parens(s: str) -> int:\n    stack, best = [-1], 0\n    for i, c in enumerate(s):\n        if c == '(':\n            stack.append(i)\n        else:\n            stack.pop()\n            if stack:\n                best = max(best, i - stack[-1])\n            else:\n                stack.append(i)\n    return best\n",
      r'''class Solution {
    public static int longestValidParens(String s) {
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(-1);
        int best = 0;
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '(') stack.push(i);
            else {
                stack.pop();
                if (stack.isEmpty()) stack.push(i); else best = Math.max(best, i - stack.peek());
            }
        }
        return best;
    }
}
'''),
    P("wildcard-matching", "Wildcard matching", A, "Match ? and * patterns like a test filter.",
      "Return `true` if `pattern` matches the **whole** of `text`. `?` matches any one character and `*` matches any sequence (including empty). Test runners filter test names this way.\n\nExample: `\"test_login_ok\", \"test_*_ok\"` → `true`.",
      "wildcard_match/wildcardMatch(text: str; pattern: str)", "bool",
      [["test_login_ok", "test_*_ok"], ["aa", "a"], ["aa", "*"], ["cb", "?a"], ["adceb", "*a*b"], ["acdcb", "a*c?b"], ["", "*"], ["", "?"]],
      "def wildcard_match(text: str, pattern: str) -> bool:\n    prev = [True] + [False] * len(text)\n    for p in pattern:\n        cur = [prev[0] and p == '*']\n        for j, t in enumerate(text, 1):\n            if p == '*':\n                cur.append(prev[j] or cur[j - 1])\n            else:\n                cur.append(prev[j - 1] and (p == '?' or p == t))\n        prev = cur\n    return prev[-1]\n",
      r'''class Solution {
    public static boolean wildcardMatch(String text, String pattern) {
        boolean[][] dp = new boolean[pattern.length() + 1][text.length() + 1];
        dp[0][0] = true;
        for (int i = 1; i <= pattern.length(); i++) {
            char p = pattern.charAt(i - 1);
            dp[i][0] = dp[i - 1][0] && p == '*';
            for (int j = 1; j <= text.length(); j++)
                dp[i][j] = p == '*' ? dp[i - 1][j] || dp[i][j - 1]
                        : dp[i - 1][j - 1] && (p == '?' || p == text.charAt(j - 1));
        }
        return dp[pattern.length()][text.length()];
    }
}
'''),
    P("palindromic-substrings", "Count palindromic substrings", A, "Expand around every centre.",
      "Return how many substrings of `s` are palindromes (substrings at different positions count separately).\n\nExample: `\"aaa\"` → `6`.",
      "count_palindromes/countPalindromes(s: str)", "int",
      [["aaa"], ["abc"], [""], ["a"], ["abba"], ["racecar"]],
      "def count_palindromes(s: str) -> int:\n    count = 0\n    for centre in range(2 * len(s) - 1):\n        i, j = centre // 2, centre // 2 + centre % 2\n        while i >= 0 and j < len(s) and s[i] == s[j]:\n            count += 1\n            i -= 1\n            j += 1\n    return count\n",
      r'''class Solution {
    public static int countPalindromes(String s) {
        int count = 0;
        for (int c = 0; c < 2 * s.length() - 1; c++) {
            int i = c / 2, j = c / 2 + c % 2;
            while (i >= 0 && j < s.length() && s.charAt(i) == s.charAt(j)) { count++; i--; j++; }
        }
        return count;
    }
}
'''),

    # ───────────── Hard sliding windows and heaps ─────────────
    P("minimum-window-substring", "Minimum window substring", A, "Smallest window containing every required character.",
      "Return the shortest substring of `s` that contains every character of `t` (with multiplicity). If several share the shortest length, return the leftmost; if none exists, return an empty string.\n\nExample: `\"ADOBECODEBANC\", \"ABC\"` → `\"BANC\"`.",
      "min_window/minWindow(s: str; t: str)", "str",
      [["ADOBECODEBANC", "ABC"], ["a", "a"], ["a", "aa"], ["", "a"], ["aaflslflsldkalskaaa", "aaa"], ["bba", "ab"]],
      "def min_window(s: str, t: str) -> str:\n    need = {}\n    for c in t:\n        need[c] = need.get(c, 0) + 1\n    missing, left, best = len(t), 0, (0, float('inf'))\n    for right, c in enumerate(s):\n        if need.get(c, 0) > 0:\n            missing -= 1\n        need[c] = need.get(c, 0) - 1\n        while missing == 0:\n            if right - left < best[1] - best[0]:\n                best = (left, right)\n            need[s[left]] += 1\n            if need[s[left]] > 0:\n                missing += 1\n            left += 1\n    return '' if best[1] == float('inf') else s[best[0]:best[1] + 1]\n",
      r'''class Solution {
    public static String minWindow(String s, String t) {
        Map<Character, Integer> need = new HashMap<>();
        for (char c : t.toCharArray()) need.merge(c, 1, Integer::sum);
        int missing = t.length(), left = 0, bestL = 0, bestR = -1;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (need.getOrDefault(c, 0) > 0) missing--;
            need.merge(c, -1, Integer::sum);
            while (missing == 0) {
                if (bestR < 0 || right - left < bestR - bestL) { bestL = left; bestR = right; }
                char l = s.charAt(left++);
                need.merge(l, 1, Integer::sum);
                if (need.get(l) > 0) missing++;
            }
        }
        return bestR < 0 ? "" : s.substring(bestL, bestR + 1);
    }
}
'''),
    P("sliding-window-maximum", "Sliding window maximum", A, "The max of every window of size k, in O(n).",
      "Return the maximum of each window of `k` consecutive numbers in `nums`, left to right (1 ≤ k ≤ len(nums)). Use a monotonic deque.\n\nExample: `[1, 3, -1, -3, 5, 3, 6, 7], 3` → `[3, 3, 5, 5, 6, 7]`.",
      "window_max/windowMax(nums: list[int]; k: int)", "list[int]",
      [[[1, 3, -1, -3, 5, 3, 6, 7], 3], [[1], 1], [[9, 8, 7, 6], 2], [[1, 2, 3, 4], 4], [[4, 4, 4, 1], 2]],
      "from collections import deque\n\ndef window_max(nums: list[int], k: int) -> list[int]:\n    dq, out = deque(), []\n    for i, n in enumerate(nums):\n        while dq and nums[dq[-1]] <= n:\n            dq.pop()\n        dq.append(i)\n        if dq[0] <= i - k:\n            dq.popleft()\n        if i >= k - 1:\n            out.append(nums[dq[0]])\n    return out\n",
      r'''class Solution {
    public static List<Integer> windowMax(List<Integer> nums, int k) {
        ArrayDeque<Integer> dq = new ArrayDeque<>();
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < nums.size(); i++) {
            while (!dq.isEmpty() && nums.get(dq.peekLast()) <= nums.get(i)) dq.pollLast();
            dq.addLast(i);
            if (dq.peekFirst() <= i - k) dq.pollFirst();
            if (i >= k - 1) out.add(nums.get(dq.peekFirst()));
        }
        return out;
    }
}
'''),
    P("merge-k-sorted-lists", "Merge k sorted lists", A, "Merge many sorted lists with a heap.",
      "`lists` contains several lists, each sorted ascending. Return one ascending list with all their elements. Use a min-heap for O(n log k).\n\nExample: `[[1, 4, 5], [1, 3, 4], [2, 6]]` → `[1, 1, 2, 3, 4, 4, 5, 6]`.",
      "merge_k/mergeK(lists: list[list[int]])", "list[int]",
      [[[[1, 4, 5], [1, 3, 4], [2, 6]]], [[]], [[[]]], [[[5]]], [[[-3, 0], [], [-5, 10], [1, 1, 1]]]],
      "import heapq\n\ndef merge_k(lists: list[list[int]]) -> list[int]:\n    heap = [(l[0], i, 0) for i, l in enumerate(lists) if l]\n    heapq.heapify(heap)\n    out = []\n    while heap:\n        v, i, j = heapq.heappop(heap)\n        out.append(v)\n        if j + 1 < len(lists[i]):\n            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))\n    return out\n",
      r'''class Solution {
    public static List<Integer> mergeK(List<List<Integer>> lists) {
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        for (int i = 0; i < lists.size(); i++) if (!lists.get(i).isEmpty()) heap.add(new int[]{lists.get(i).get(0), i, 0});
        List<Integer> out = new ArrayList<>();
        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            out.add(top[0]);
            List<Integer> l = lists.get(top[1]);
            if (top[2] + 1 < l.size()) heap.add(new int[]{l.get(top[2] + 1), top[1], top[2] + 1});
        }
        return out;
    }
}
'''),
    P("running-median", "Running median", A, "Median after each new number, with two heaps.",
      "Numbers arrive one by one. After each, record the median of everything seen so far (the mean of the two middle values when the count is even). Return the list of medians. Use a max-heap and a min-heap.\n\nExample: `[5, 15, 1, 3]` → `[5.0, 10.0, 5.0, 4.0]`.",
      "running_median/runningMedian(nums: list[int])", "list[float]",
      [[[5, 15, 1, 3]], [[]], [[7]], [[1, 2, 3, 4, 5, 6]], [[-1, -2, -3]], [[2, 2, 2, 9]]],
      "import heapq\n\ndef running_median(nums: list[int]) -> list[float]:\n    low, high, out = [], [], []\n    for n in nums:\n        heapq.heappush(low, -n)\n        heapq.heappush(high, -heapq.heappop(low))\n        if len(high) > len(low):\n            heapq.heappush(low, -heapq.heappop(high))\n        out.append(float(-low[0]) if len(low) > len(high) else (-low[0] + high[0]) / 2)\n    return out\n",
      r'''class Solution {
    public static List<Double> runningMedian(List<Integer> nums) {
        PriorityQueue<Integer> low = new PriorityQueue<>(Comparator.reverseOrder()), high = new PriorityQueue<>();
        List<Double> out = new ArrayList<>();
        for (int n : nums) {
            low.add(n);
            high.add(low.poll());
            if (high.size() > low.size()) low.add(high.poll());
            out.add(low.size() > high.size() ? (double) low.peek() : (low.peek() + (double) high.peek()) / 2);
        }
        return out;
    }
}
'''),
    P("meeting-rooms-needed", "Meeting rooms needed", A, "Minimum rooms for overlapping meetings.",
      "Each meeting is `[start, end)`. Return the minimum number of rooms needed so that no two overlapping meetings share a room. A meeting ending at 10 frees its room for one starting at 10.\n\nExample: `[[0, 30], [5, 10], [15, 20]]` → `2`.",
      "rooms_needed/roomsNeeded(meetings: list[list[int]])", "int",
      [[[[0, 30], [5, 10], [15, 20]]], [[[7, 10], [2, 4]]], [[]], [[[1, 5], [5, 10]]], [[[1, 10], [2, 9], [3, 8], [4, 7]]], [[[9, 10], [4, 9], [4, 17]]]],
      "def rooms_needed(meetings: list[list[int]]) -> int:\n    events = sorted([(s, 1) for s, _ in meetings] + [(e, -1) for _, e in meetings])\n    rooms = best = 0\n    for _, delta in events:\n        rooms += delta\n        best = max(best, rooms)\n    return best\n",
      r'''class Solution {
    public static int roomsNeeded(List<List<Integer>> meetings) {
        List<int[]> events = new ArrayList<>();
        for (List<Integer> m : meetings) { events.add(new int[]{m.get(0), 1}); events.add(new int[]{m.get(1), -1}); }
        events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        int rooms = 0, best = 0;
        for (int[] e : events) { rooms += e[1]; best = Math.max(best, rooms); }
        return best;
    }
}
'''),
    P("task-scheduler", "Task scheduler with cooldown", A, "Minimum time to run tasks with a cooldown between repeats.",
      "Each letter in `tasks` is a task taking one time unit. The same task must wait at least `n` units before running again; idle units are allowed. Return the minimum total time to run all tasks.\n\nExample: `[\"A\", \"A\", \"A\", \"B\", \"B\", \"B\"], 2` → `8` (A B idle A B idle A B).",
      "least_time/leastTime(tasks: list[str]; n: int)", "int",
      [[["A", "A", "A", "B", "B", "B"], 2], [["A", "A", "A", "B", "B", "B"], 0], [["A", "A", "A", "A", "A", "A", "B", "C", "D", "E", "F", "G"], 2], [["A"], 5], [["A", "B", "C", "A"], 3]],
      "def least_time(tasks: list[str], n: int) -> int:\n    counts = {}\n    for t in tasks:\n        counts[t] = counts.get(t, 0) + 1\n    top = max(counts.values())\n    with_top = sum(1 for c in counts.values() if c == top)\n    return max(len(tasks), (top - 1) * (n + 1) + with_top)\n",
      r'''class Solution {
    public static int leastTime(List<String> tasks, int n) {
        Map<String, Integer> counts = new HashMap<>();
        for (String t : tasks) counts.merge(t, 1, Integer::sum);
        int top = Collections.max(counts.values()), withTop = 0;
        for (int c : counts.values()) if (c == top) withTop++;
        return Math.max(tasks.size(), (top - 1) * (n + 1) + withTop);
    }
}
'''),
    P("largest-rectangle-in-histogram", "Largest rectangle in a histogram", A, "Monotonic stack for the biggest rectangle.",
      "`heights` are bars of width 1. Return the area of the largest rectangle that fits inside the histogram.\n\nExample: `[2, 1, 5, 6, 2, 3]` → `10`.",
      "largest_rectangle/largestRectangle(heights: list[int])", "int",
      [[[2, 1, 5, 6, 2, 3]], [[2, 4]], [[]], [[5]], [[1, 1, 1, 1]], [[6, 2, 5, 4, 5, 1, 6]]],
      "def largest_rectangle(heights: list[int]) -> int:\n    stack, best = [], 0\n    for i, h in enumerate(heights + [0]):\n        while stack and heights[stack[-1]] >= h:\n            top = stack.pop()\n            width = i if not stack else i - stack[-1] - 1\n            best = max(best, heights[top] * width)\n        stack.append(i)\n    return best\n",
      r'''class Solution {
    public static int largestRectangle(List<Integer> heights) {
        Deque<Integer> stack = new ArrayDeque<>();
        int best = 0, n = heights.size();
        for (int i = 0; i <= n; i++) {
            int h = i == n ? 0 : heights.get(i);
            while (!stack.isEmpty() && heights.get(stack.peek()) >= h) {
                int top = stack.pop();
                int width = stack.isEmpty() ? i : i - stack.peek() - 1;
                best = Math.max(best, heights.get(top) * width);
            }
            stack.push(i);
        }
        return best;
    }
}
'''),

    # ───────────── Graphs ─────────────
    P("course-schedule-order", "Course schedule order", A, "Topological sort: an order that respects prerequisites.",
      "There are `n` courses `0..n-1`. Each pair `[a, b]` in `prereqs` means `b` must be taken before `a`. Return an order to take all courses; when several courses are available, take the **smallest number first**. If a cycle makes it impossible, return an empty list.\n\nExample: `4, [[1, 0], [2, 0], [3, 1], [3, 2]]` → `[0, 1, 2, 3]`.",
      "course_order/courseOrder(n: int; prereqs: list[list[int]])", "list[int]",
      [[4, [[1, 0], [2, 0], [3, 1], [3, 2]]], [2, [[0, 1], [1, 0]]], [1, []], [3, []], [5, [[0, 4], [1, 4], [2, 1], [3, 2]]], [3, [[1, 0], [2, 1], [0, 2]]]],
      "import heapq\n\ndef course_order(n: int, prereqs: list[list[int]]) -> list[int]:\n    after = [[] for _ in range(n)]\n    indeg = [0] * n\n    for a, b in prereqs:\n        after[b].append(a)\n        indeg[a] += 1\n    ready = [i for i in range(n) if indeg[i] == 0]\n    heapq.heapify(ready)\n    order = []\n    while ready:\n        c = heapq.heappop(ready)\n        order.append(c)\n        for nxt in after[c]:\n            indeg[nxt] -= 1\n            if indeg[nxt] == 0:\n                heapq.heappush(ready, nxt)\n    return order if len(order) == n else []\n",
      r'''class Solution {
    public static List<Integer> courseOrder(int n, List<List<Integer>> prereqs) {
        List<List<Integer>> after = new ArrayList<>();
        for (int i = 0; i < n; i++) after.add(new ArrayList<>());
        int[] indeg = new int[n];
        for (List<Integer> p : prereqs) { after.get(p.get(1)).add(p.get(0)); indeg[p.get(0)]++; }
        PriorityQueue<Integer> ready = new PriorityQueue<>();
        for (int i = 0; i < n; i++) if (indeg[i] == 0) ready.add(i);
        List<Integer> order = new ArrayList<>();
        while (!ready.isEmpty()) {
            int c = ready.poll();
            order.add(c);
            for (int nxt : after.get(c)) if (--indeg[nxt] == 0) ready.add(nxt);
        }
        return order.size() == n ? order : new ArrayList<>();
    }
}
'''),
    P("test-execution-order", "Test execution order", A, "Order tests by their dependencies.",
      "`deps` maps each test name to the tests it depends on (which must run first). Every test appears as a key. Return a run order; when several tests are ready, run them in alphabetical order. If the dependencies form a cycle, return an empty list.\n\nExample: `{\"checkout\": \"login,cart\", \"cart\": \"login\", \"login\": \"\"}` → `[\"login\", \"cart\", \"checkout\"]`. Dependencies are comma-separated; an empty string means none.",
      "test_order/testOrder(deps: dict[str,str])", "list[str]",
      [[{"checkout": "login,cart", "cart": "login", "login": ""}], [{"a": "b", "b": "a"}], [{}], [{"z": "", "y": "", "x": ""}], [{"report": "api,ui", "api": "setup", "ui": "setup", "setup": "", "cleanup": "report"}]],
      "import heapq\n\ndef test_order(deps: dict[str, str]) -> list[str]:\n    needs = {t: [d for d in v.split(',') if d] for t, v in deps.items()}\n    indeg = {t: len(ds) for t, ds in needs.items()}\n    after = {t: [] for t in deps}\n    for t, ds in needs.items():\n        for d in ds:\n            after[d].append(t)\n    ready = [t for t, n in indeg.items() if n == 0]\n    heapq.heapify(ready)\n    order = []\n    while ready:\n        t = heapq.heappop(ready)\n        order.append(t)\n        for nxt in after[t]:\n            indeg[nxt] -= 1\n            if indeg[nxt] == 0:\n                heapq.heappush(ready, nxt)\n    return order if len(order) == len(deps) else []\n",
      r'''class Solution {
    public static List<String> testOrder(Map<String, String> deps) {
        Map<String, Integer> indeg = new HashMap<>();
        Map<String, List<String>> after = new HashMap<>();
        for (String t : deps.keySet()) after.put(t, new ArrayList<>());
        for (Map.Entry<String, String> e : deps.entrySet()) {
            int n = 0;
            for (String d : e.getValue().split(",")) if (!d.isEmpty()) { after.get(d).add(e.getKey()); n++; }
            indeg.put(e.getKey(), n);
        }
        PriorityQueue<String> ready = new PriorityQueue<>();
        for (Map.Entry<String, Integer> e : indeg.entrySet()) if (e.getValue() == 0) ready.add(e.getKey());
        List<String> order = new ArrayList<>();
        while (!ready.isEmpty()) {
            String t = ready.poll();
            order.add(t);
            for (String nxt : after.get(t)) if (indeg.merge(nxt, -1, Integer::sum) == 0) ready.add(nxt);
        }
        return order.size() == deps.size() ? order : new ArrayList<>();
    }
}
'''),
    P("shortest-path-in-a-grid", "Shortest path in a grid", A, "Breadth-first search through a maze.",
      "`grid` is a list of strings where `.` is open and `#` is a wall. Moving up, down, left or right, return the fewest steps from the top-left to the bottom-right cell, or `-1` if it can't be reached (or either corner is a wall).\n\nExample: `[\"..#\", \"#..\", \"...\"]` → `4`.",
      "shortest_path/shortestPath(grid: list[str])", "int",
      [[["..#", "#..", "..."]], [[".#", "#."]], [["."]], [["#"]], [["....", "###.", "....", ".###", "...."]], [["...", "...", "..#"]]],
      "from collections import deque\n\ndef shortest_path(grid: list[str]) -> int:\n    rows, cols = len(grid), len(grid[0])\n    if grid[0][0] == '#' or grid[-1][-1] == '#':\n        return -1\n    dist = {(0, 0): 0}\n    q = deque([(0, 0)])\n    while q:\n        r, c = q.popleft()\n        if (r, c) == (rows - 1, cols - 1):\n            return dist[(r, c)]\n        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):\n            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == '.' and (nr, nc) not in dist:\n                dist[(nr, nc)] = dist[(r, c)] + 1\n                q.append((nr, nc))\n    return -1\n",
      r'''class Solution {
    public static int shortestPath(List<String> grid) {
        int rows = grid.size(), cols = grid.get(0).length();
        if (grid.get(0).charAt(0) == '#' || grid.get(rows - 1).charAt(cols - 1) == '#') return -1;
        int[][] dist = new int[rows][cols];
        for (int[] d : dist) Arrays.fill(d, -1);
        dist[0][0] = 0;
        ArrayDeque<int[]> q = new ArrayDeque<>();
        q.add(new int[]{0, 0});
        int[][] moves = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!q.isEmpty()) {
            int[] p = q.poll();
            for (int[] m : moves) {
                int r = p[0] + m[0], c = p[1] + m[1];
                if (r >= 0 && c >= 0 && r < rows && c < cols && grid.get(r).charAt(c) == '.' && dist[r][c] < 0) {
                    dist[r][c] = dist[p[0]][p[1]] + 1;
                    q.add(new int[]{r, c});
                }
            }
        }
        return dist[rows - 1][cols - 1];
    }
}
'''),
    P("word-ladder", "Word ladder", A, "Fewest one-letter changes from one word to another.",
      "Change `start` into `end` one letter at a time; every intermediate word must be in `words`. Return the number of words in the shortest such sequence (including `start` and `end`), or `0` if impossible. `end` must be in `words`.\n\nExample: `\"hit\", \"cog\", [\"hot\", \"dot\", \"dog\", \"lot\", \"log\", \"cog\"]` → `5`.",
      "ladder_length/ladderLength(start: str; end: str; words: list[str])", "int",
      [["hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]], ["hit", "cog", ["hot", "dot", "dog", "lot", "log"]], ["a", "c", ["a", "b", "c"]], ["same", "same", ["same"]], ["cold", "warm", ["cord", "card", "ward", "warm", "word", "worm", "wore", "core"]]],
      "from collections import deque\n\ndef ladder_length(start: str, end: str, words: list[str]) -> int:\n    vocab = set(words)\n    if end not in vocab:\n        return 0\n    q, seen = deque([(start, 1)]), {start}\n    while q:\n        w, d = q.popleft()\n        if w == end:\n            return d\n        for i in range(len(w)):\n            for ch in 'abcdefghijklmnopqrstuvwxyz':\n                nxt = w[:i] + ch + w[i + 1:]\n                if nxt in vocab and nxt not in seen:\n                    seen.add(nxt)\n                    q.append((nxt, d + 1))\n    return 0\n",
      r'''class Solution {
    public static int ladderLength(String start, String end, List<String> words) {
        Set<String> vocab = new HashSet<>(words);
        if (!vocab.contains(end)) return 0;
        ArrayDeque<String> q = new ArrayDeque<>();
        Map<String, Integer> dist = new HashMap<>();
        q.add(start); dist.put(start, 1);
        while (!q.isEmpty()) {
            String w = q.poll();
            if (w.equals(end)) return dist.get(w);
            char[] cs = w.toCharArray();
            for (int i = 0; i < cs.length; i++) {
                char orig = cs[i];
                for (char ch = 'a'; ch <= 'z'; ch++) {
                    cs[i] = ch;
                    String nxt = new String(cs);
                    if (vocab.contains(nxt) && !dist.containsKey(nxt)) { dist.put(nxt, dist.get(w) + 1); q.add(nxt); }
                }
                cs[i] = orig;
            }
        }
        return 0;
    }
}
'''),
    P("rotting-oranges", "Rotting oranges", A, "Multi-source BFS: minutes until everything rots.",
      "`grid` is a list of strings: `0` empty, `1` fresh orange, `2` rotten orange. Each minute, fresh oranges next to a rotten one (up, down, left, right) become rotten. Return the minutes until no fresh orange is left, or `-1` if that never happens.\n\nExample: `[\"211\", \"110\", \"011\"]` → `4`.",
      "minutes_to_rot/minutesToRot(grid: list[str])", "int",
      [[["211", "110", "011"]], [["211", "011", "101"]], [["02"]], [["0"]], [["1"]], [["2112", "1111", "1112"]]],
      "def minutes_to_rot(grid: list[str]) -> int:\n    g = [list(r) for r in grid]\n    rows, cols = len(g), len(g[0])\n    frontier = [(r, c) for r in range(rows) for c in range(cols) if g[r][c] == '2']\n    fresh = sum(row.count('1') for row in g)\n    minutes = 0\n    while frontier and fresh:\n        nxt = []\n        for r, c in frontier:\n            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):\n                if 0 <= nr < rows and 0 <= nc < cols and g[nr][nc] == '1':\n                    g[nr][nc] = '2'\n                    fresh -= 1\n                    nxt.append((nr, nc))\n        frontier = nxt\n        minutes += 1\n    return -1 if fresh else minutes\n",
      r'''class Solution {
    public static int minutesToRot(List<String> grid) {
        int rows = grid.size(), cols = grid.get(0).length(), fresh = 0, minutes = 0;
        char[][] g = new char[rows][];
        List<int[]> frontier = new ArrayList<>();
        for (int r = 0; r < rows; r++) {
            g[r] = grid.get(r).toCharArray();
            for (int c = 0; c < cols; c++) { if (g[r][c] == '2') frontier.add(new int[]{r, c}); else if (g[r][c] == '1') fresh++; }
        }
        int[][] moves = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!frontier.isEmpty() && fresh > 0) {
            List<int[]> next = new ArrayList<>();
            for (int[] p : frontier)
                for (int[] m : moves) {
                    int r = p[0] + m[0], c = p[1] + m[1];
                    if (r >= 0 && c >= 0 && r < rows && c < cols && g[r][c] == '1') { g[r][c] = '2'; fresh--; next.add(new int[]{r, c}); }
                }
            frontier = next;
            minutes++;
        }
        return fresh > 0 ? -1 : minutes;
    }
}
'''),
    P("network-delay-time", "Network delay time", A, "Dijkstra: time for a signal to reach every node.",
      "There are `n` nodes `1..n`. Each edge `[u, v, w]` sends a signal from `u` to `v` in `w` ms. A signal starts at node `source`. Return the time until every node has received it, or `-1` if some node never does.\n\nExample: `[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2` → `2`.",
      "network_delay/networkDelay(edges: list[list[int]]; n: int; source: int)", "int",
      [[[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], [[[1, 2, 1]], 2, 1], [[[1, 2, 1]], 2, 2], [[], 1, 1], [[[1, 2, 5], [1, 3, 1], [3, 2, 1], [2, 4, 2]], 4, 1]],
      "import heapq\n\ndef network_delay(edges: list[list[int]], n: int, source: int) -> int:\n    graph = {i: [] for i in range(1, n + 1)}\n    for u, v, w in edges:\n        graph[u].append((v, w))\n    dist = {}\n    heap = [(0, source)]\n    while heap:\n        d, u = heapq.heappop(heap)\n        if u in dist:\n            continue\n        dist[u] = d\n        for v, w in graph[u]:\n            if v not in dist:\n                heapq.heappush(heap, (d + w, v))\n    return max(dist.values()) if len(dist) == n else -1\n",
      r'''class Solution {
    public static int networkDelay(List<List<Integer>> edges, int n, int source) {
        Map<Integer, List<int[]>> graph = new HashMap<>();
        for (int i = 1; i <= n; i++) graph.put(i, new ArrayList<>());
        for (List<Integer> e : edges) graph.get(e.get(0)).add(new int[]{e.get(1), e.get(2)});
        Map<Integer, Integer> dist = new HashMap<>();
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        heap.add(new int[]{0, source});
        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            if (dist.containsKey(top[1])) continue;
            dist.put(top[1], top[0]);
            for (int[] vw : graph.get(top[1])) if (!dist.containsKey(vw[0])) heap.add(new int[]{top[0] + vw[1], vw[0]});
        }
        return dist.size() == n ? Collections.max(dist.values()) : -1;
    }
}
'''),
    P("connected-components", "Connected components", A, "Union-find: count separate groups.",
      "There are `n` nodes `0..n-1` and undirected `edges`. Return how many connected groups there are. Union-find (disjoint set) is the classic approach.\n\nExample: `5, [[0, 1], [1, 2], [3, 4]]` → `2`.",
      "count_components/countComponents(n: int; edges: list[list[int]])", "int",
      [[5, [[0, 1], [1, 2], [3, 4]]], [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], [1, []], [4, []], [6, [[0, 1], [1, 0], [2, 3], [4, 5], [5, 4]]]],
      "def count_components(n: int, edges: list[list[int]]) -> int:\n    parent = list(range(n))\n    def find(x):\n        while parent[x] != x:\n            parent[x] = parent[parent[x]]\n            x = parent[x]\n        return x\n    groups = n\n    for a, b in edges:\n        ra, rb = find(a), find(b)\n        if ra != rb:\n            parent[ra] = rb\n            groups -= 1\n    return groups\n",
      r'''class Solution {
    static int find(int[] parent, int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
    public static int countComponents(int n, List<List<Integer>> edges) {
        int[] parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        int groups = n;
        for (List<Integer> e : edges) {
            int a = find(parent, e.get(0)), b = find(parent, e.get(1));
            if (a != b) { parent[a] = b; groups--; }
        }
        return groups;
    }
}
'''),
    P("word-search-in-grid", "Word search in a grid", A, "Backtracking through adjacent letters.",
      "`board` is a list of equal-length strings. Return `true` if `word` can be spelled by moving between horizontally or vertically adjacent cells, using each cell at most once.\n\nExample: `[\"ABCE\", \"SFCS\", \"ADEE\"], \"ABCCED\"` → `true`.",
      "word_exists/wordExists(board: list[str]; word: str)", "bool",
      [[["ABCE", "SFCS", "ADEE"], "ABCCED"], [["ABCE", "SFCS", "ADEE"], "SEE"], [["ABCE", "SFCS", "ADEE"], "ABCB"], [["A"], "A"], [["AB"], "BA"], [["AAA", "AAA"], "AAAAAAA"]],
      "def word_exists(board: list[str], word: str) -> bool:\n    rows, cols = len(board), len(board[0])\n    used = set()\n    def go(r, c, i):\n        if i == len(word):\n            return True\n        if not (0 <= r < rows and 0 <= c < cols) or (r, c) in used or board[r][c] != word[i]:\n            return False\n        used.add((r, c))\n        found = any(go(r + dr, c + dc, i + 1) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)))\n        used.discard((r, c))\n        return found\n    return any(go(r, c, 0) for r in range(rows) for c in range(cols))\n",
      r'''class Solution {
    static boolean go(List<String> b, String w, int r, int c, int i, boolean[][] used) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r >= b.size() || c >= b.get(0).length() || used[r][c] || b.get(r).charAt(c) != w.charAt(i)) return false;
        used[r][c] = true;
        boolean found = go(b, w, r + 1, c, i + 1, used) || go(b, w, r - 1, c, i + 1, used)
                || go(b, w, r, c + 1, i + 1, used) || go(b, w, r, c - 1, i + 1, used);
        used[r][c] = false;
        return found;
    }
    public static boolean wordExists(List<String> board, String word) {
        boolean[][] used = new boolean[board.size()][board.get(0).length()];
        for (int r = 0; r < board.size(); r++)
            for (int c = 0; c < board.get(0).length(); c++) if (go(board, word, r, c, 0, used)) return true;
        return false;
    }
}
'''),
    P("n-queens-count", "N-Queens", A, "How many ways to place n non-attacking queens?",
      "Return how many ways `n` queens can be placed on an `n × n` chessboard so that no two attack each other (1 ≤ n ≤ 10).\n\nExample: `4` → `2`.",
      "n_queens/nQueens(n: int)", "int",
      [[4], [1], [2], [3], [6], [8], [10]],
      "def n_queens(n: int) -> int:\n    def place(row, cols, d1, d2):\n        if row == n:\n            return 1\n        total = 0\n        for c in range(n):\n            if c not in cols and row - c not in d1 and row + c not in d2:\n                total += place(row + 1, cols | {c}, d1 | {row - c}, d2 | {row + c})\n        return total\n    return place(0, set(), set(), set())\n",
      r'''class Solution {
    static int place(int n, int row, boolean[] cols, boolean[] d1, boolean[] d2) {
        if (row == n) return 1;
        int total = 0;
        for (int c = 0; c < n; c++) {
            if (cols[c] || d1[row - c + n] || d2[row + c]) continue;
            cols[c] = d1[row - c + n] = d2[row + c] = true;
            total += place(n, row + 1, cols, d1, d2);
            cols[c] = d1[row - c + n] = d2[row + c] = false;
        }
        return total;
    }
    public static int nQueens(int n) {
        return place(n, 0, new boolean[n], new boolean[2 * n + 1], new boolean[2 * n + 1]);
    }
}
'''),

    # ───────────── Design and simulation ─────────────
    P("lru-cache-simulation", "LRU cache", A, "Simulate a least-recently-used cache.",
      "Simulate an LRU cache holding at most `capacity` keys. Each operation is a string: `\"put k v\"` stores value `v` under key `k` (evicting the least recently used key if full), and `\"get k\"` reads it. Both count as a use. Return the results of every `get`, in order, with `-1` for a missing key.\n\nExample: capacity `2`, `[\"put 1 1\", \"put 2 2\", \"get 1\", \"put 3 3\", \"get 2\", \"get 3\"]` → `[1, -1, 3]`.",
      "lru_results/lruResults(capacity: int; ops: list[str])", "list[int]",
      [[2, ["put 1 1", "put 2 2", "get 1", "put 3 3", "get 2", "get 3"]], [1, ["put 1 1", "put 2 2", "get 1", "get 2"]], [2, ["get 5"]], [2, ["put 1 1", "put 1 10", "put 2 2", "put 3 3", "get 1", "get 2"]], [3, ["put 1 1", "put 2 2", "put 3 3", "get 1", "put 4 4", "get 2", "get 3", "get 4", "get 1"]]],
      "from collections import OrderedDict\n\ndef lru_results(capacity: int, ops: list[str]) -> list[int]:\n    cache, out = OrderedDict(), []\n    for op in ops:\n        parts = op.split()\n        key = int(parts[1])\n        if parts[0] == 'get':\n            if key in cache:\n                cache.move_to_end(key)\n                out.append(cache[key])\n            else:\n                out.append(-1)\n        else:\n            cache[key] = int(parts[2])\n            cache.move_to_end(key)\n            if len(cache) > capacity:\n                cache.popitem(last=False)\n    return out\n",
      r'''class Solution {
    public static List<Integer> lruResults(int capacity, List<String> ops) {
        LinkedHashMap<Integer, Integer> cache = new LinkedHashMap<>(16, 0.75f, true) {
            protected boolean removeEldestEntry(Map.Entry<Integer, Integer> e) { return size() > capacity; }
        };
        List<Integer> out = new ArrayList<>();
        for (String op : ops) {
            String[] p = op.split(" ");
            int key = Integer.parseInt(p[1]);
            if (p[0].equals("get")) out.add(cache.getOrDefault(key, -1));
            else cache.put(key, Integer.parseInt(p[2]));
        }
        return out;
    }
}
'''),
    P("min-stack-simulation", "Min stack", A, "A stack that reports its minimum in O(1).",
      "Simulate a stack that supports `\"push x\"`, `\"pop\"` and `\"min\"` (the current smallest value). Return the result of each `min`, in order. Operations are always valid (no `pop` or `min` on an empty stack).\n\nExample: `[\"push 3\", \"push 1\", \"min\", \"pop\", \"min\"]` → `[1, 3]`.",
      "min_stack_results/minStackResults(ops: list[str])", "list[int]",
      [[["push 3", "push 1", "min", "pop", "min"]], [[]], [["push 5", "min"]], [["push 2", "push 2", "pop", "min"]], [["push -1", "push 4", "push -3", "min", "pop", "min", "pop", "min"]]],
      "def min_stack_results(ops: list[str]) -> list[int]:\n    stack, out = [], []\n    for op in ops:\n        if op.startswith('push'):\n            x = int(op.split()[1])\n            stack.append((x, min(x, stack[-1][1]) if stack else x))\n        elif op == 'pop':\n            stack.pop()\n        else:\n            out.append(stack[-1][1])\n    return out\n",
      r'''class Solution {
    public static List<Integer> minStackResults(List<String> ops) {
        Deque<int[]> stack = new ArrayDeque<>();
        List<Integer> out = new ArrayList<>();
        for (String op : ops) {
            if (op.startsWith("push")) {
                int x = Integer.parseInt(op.split(" ")[1]);
                stack.push(new int[]{x, stack.isEmpty() ? x : Math.min(x, stack.peek()[1])});
            } else if (op.equals("pop")) stack.pop();
            else out.add(stack.peek()[1]);
        }
        return out;
    }
}
'''),
    P("flaky-test-detector", "Flaky test detector", A, "Find tests that both passed and failed on the same commit.",
      "Each entry of `runs` is `\"commit test result\"` (result is `pass` or `fail`). A test is **flaky** if, on at least one commit, it both passed and failed. Return the flaky test names, sorted alphabetically.\n\nExample: `[\"c1 login pass\", \"c1 login fail\", \"c1 cart pass\", \"c2 cart fail\"]` → `[\"login\"]` (cart changed result only across commits).",
      "flaky_tests/flakyTests(runs: list[str])", "list[str]",
      [[["c1 login pass", "c1 login fail", "c1 cart pass", "c2 cart fail"]], [[]], [["c1 a pass", "c1 a pass"]], [["c1 b fail", "c2 b pass", "c2 b fail", "c3 a pass", "c3 a fail"]], [["c9 z pass", "c9 y fail", "c9 z fail", "c9 y fail"]]],
      "def flaky_tests(runs: list[str]) -> list[str]:\n    seen = {}\n    for r in runs:\n        commit, test, result = r.split()\n        seen.setdefault((commit, test), set()).add(result)\n    return sorted({t for (c, t), results in seen.items() if len(results) == 2})\n",
      r'''class Solution {
    public static List<String> flakyTests(List<String> runs) {
        Map<String, Set<String>> seen = new HashMap<>();
        for (String r : runs) {
            String[] p = r.split(" ");
            seen.computeIfAbsent(p[0] + " " + p[1], k -> new HashSet<>()).add(p[2]);
        }
        TreeSet<String> out = new TreeSet<>();
        for (Map.Entry<String, Set<String>> e : seen.entrySet()) if (e.getValue().size() == 2) out.add(e.getKey().split(" ")[1]);
        return new ArrayList<>(out);
    }
}
'''),
    P("p95-latency", "95th percentile latency", A, "Nearest-rank percentile of response times.",
      "Performance reports quote percentiles. Return the `p`-th percentile (1 ≤ p ≤ 100) of `latencies` using the **nearest-rank** method: sort the values and take the one at rank `ceil(p / 100 × n)` (1-based). Return `-1` for an empty list.\n\nExample: `[120, 80, 300, 95, 110], 95` → `300`.",
      "percentile/percentile(latencies: list[int]; p: int)", "int",
      [[[120, 80, 300, 95, 110], 95], [[120, 80, 300, 95, 110], 50], [[], 90], [[7], 1], [list(range(1, 101)), 95], [[5, 1, 4, 2, 3, 9, 8, 7, 6, 10], 90]],
      "def percentile(latencies: list[int], p: int) -> int:\n    if not latencies:\n        return -1\n    ordered = sorted(latencies)\n    rank = -(-p * len(ordered) // 100)\n    return ordered[max(rank, 1) - 1]\n",
      r'''class Solution {
    public static int percentile(List<Integer> latencies, int p) {
        if (latencies.isEmpty()) return -1;
        List<Integer> ordered = new ArrayList<>(latencies);
        Collections.sort(ordered);
        int rank = (p * ordered.size() + 99) / 100;
        return ordered.get(Math.max(rank, 1) - 1);
    }
}
'''),
    P("basic-calculator", "Basic calculator", A, "Evaluate + - * / with precedence (no eval).",
      "Evaluate the expression `s`, which has non-negative integers, `+ - * /` and spaces (no parentheses). `*` and `/` bind tighter than `+` and `-`; division truncates toward zero. Don't use `eval`.\n\nExample: `\" 3+5 / 2 \"` → `5`.",
      "calculate/calculate(s: str)", "int",
      [[" 3+5 / 2 "], ["3+2*2"], ["42"], ["14-3/2"], ["1-1+1"], ["100 * 2 - 30 / 4 + 7"], ["0-2147483647"]],
      "def calculate(s: str) -> int:\n    stack, num, op = [], 0, '+'\n    for i, c in enumerate(s + '+'):\n        if c.isdigit():\n            num = num * 10 + int(c)\n        elif c in '+-*/':\n            if op == '+':\n                stack.append(num)\n            elif op == '-':\n                stack.append(-num)\n            elif op == '*':\n                stack.append(stack.pop() * num)\n            else:\n                stack.append(int(stack.pop() / num))\n            op, num = c, 0\n    return sum(stack)\n",
      r'''class Solution {
    public static int calculate(String s) {
        Deque<Integer> stack = new ArrayDeque<>();
        int num = 0;
        char op = '+';
        String t = s + "+";
        for (char c : t.toCharArray()) {
            if (Character.isDigit(c)) num = num * 10 + (c - '0');
            else if ("+-*/".indexOf(c) >= 0) {
                switch (op) {
                    case '+' -> stack.push(num);
                    case '-' -> stack.push(-num);
                    case '*' -> stack.push(stack.pop() * num);
                    default -> stack.push(stack.pop() / num);
                }
                op = c; num = 0;
            }
        }
        int total = 0;
        for (int v : stack) total += v;
        return total;
    }
}
'''),
    P("median-of-two-sorted-lists", "Median of two sorted lists", A, "Binary search on partitions, O(log(m+n)).",
      "`a` and `b` are sorted ascending (together at least one element). Return the median of all their elements. The famous O(log(m+n)) answer binary-searches a partition; a merge is accepted too.\n\nExample: `[1, 3], [2]` → `2.0`; `[1, 2], [3, 4]` → `2.5`.",
      "median_two/medianTwo(a: list[int]; b: list[int])", "float",
      [[[1, 3], [2]], [[1, 2], [3, 4]], [[], [1]], [[2], []], [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]], [[-5, 3, 6, 12, 15], [-12, -10, -6, -3, 4, 10]]],
      "def median_two(a: list[int], b: list[int]) -> float:\n    if len(a) > len(b):\n        a, b = b, a\n    m, n = len(a), len(b)\n    lo, hi, half = 0, m, (m + n + 1) // 2\n    while True:\n        i = (lo + hi) // 2\n        j = half - i\n        a_left = a[i - 1] if i > 0 else float('-inf')\n        a_right = a[i] if i < m else float('inf')\n        b_left = b[j - 1] if j > 0 else float('-inf')\n        b_right = b[j] if j < n else float('inf')\n        if a_left <= b_right and b_left <= a_right:\n            if (m + n) % 2:\n                return float(max(a_left, b_left))\n            return (max(a_left, b_left) + min(a_right, b_right)) / 2\n        if a_left > b_right:\n            hi = i - 1\n        else:\n            lo = i + 1\n",
      r'''class Solution {
    public static double medianTwo(List<Integer> a, List<Integer> b) {
        List<Integer> all = new ArrayList<>(a.size() + b.size());
        int i = 0, j = 0;
        while (i < a.size() || j < b.size()) {
            if (j >= b.size() || (i < a.size() && a.get(i) <= b.get(j))) all.add(a.get(i++)); else all.add(b.get(j++));
        }
        int n = all.size();
        return n % 2 == 1 ? all.get(n / 2) : (all.get(n / 2 - 1) + all.get(n / 2)) / 2.0;
    }
}
'''),
    P("first-missing-positive", "First missing positive", A, "Smallest missing positive integer in O(n) and O(1) memory.",
      "Return the smallest positive integer that does not appear in `nums`. The interview answer places each value in its own index (cyclic sort) for O(n) time and constant memory.\n\nExample: `[3, 4, -1, 1]` → `2`.",
      "first_missing_positive/firstMissingPositive(nums: list[int])", "int",
      [[[3, 4, -1, 1]], [[1, 2, 0]], [[7, 8, 9, 11, 12]], [[]], [[1]], [[2, 2, 1, 1]], [[1, 2, 3, 4, 5]]],
      "def first_missing_positive(nums: list[int]) -> int:\n    a = list(nums)\n    n = len(a)\n    for i in range(n):\n        while 1 <= a[i] <= n and a[a[i] - 1] != a[i]:\n            j = a[i] - 1\n            a[i], a[j] = a[j], a[i]\n    for i in range(n):\n        if a[i] != i + 1:\n            return i + 1\n    return n + 1\n",
      r'''class Solution {
    public static int firstMissingPositive(List<Integer> nums) {
        int n = nums.size();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = nums.get(i);
        for (int i = 0; i < n; i++)
            while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] != a[i]) { int j = a[i] - 1, t = a[i]; a[i] = a[j]; a[j] = t; }
        for (int i = 0; i < n; i++) if (a[i] != i + 1) return i + 1;
        return n + 1;
    }
}
'''),
    P("count-inversions", "Count inversions", A, "Pairs out of order, counted with merge sort.",
      "Return how many pairs `(i, j)` have `i < j` and `nums[i] > nums[j]`. Lists can be long, so count while merge-sorting (O(n log n)).\n\nExample: `[2, 4, 1, 3, 5]` → `3`.",
      "count_inversions/countInversions(nums: list[int])", "long",
      [[[2, 4, 1, 3, 5]], [[]], [[1, 2, 3]], [[3, 2, 1]], [[5, 5, 5]], [list(range(2000, 0, -1))]],
      "def count_inversions(nums: list[int]) -> int:\n    def sort(a):\n        if len(a) < 2:\n            return a, 0\n        mid = len(a) // 2\n        left, x = sort(a[:mid])\n        right, y = sort(a[mid:])\n        merged, count, i, j = [], x + y, 0, 0\n        while i < len(left) and j < len(right):\n            if left[i] <= right[j]:\n                merged.append(left[i]); i += 1\n            else:\n                merged.append(right[j]); j += 1\n                count += len(left) - i\n        return merged + left[i:] + right[j:], count\n    return sort(list(nums))[1]\n",
      r'''class Solution {
    static long sort(int[] a, int[] tmp, int lo, int hi) {
        if (hi - lo < 2) return 0;
        int mid = (lo + hi) >>> 1;
        long count = sort(a, tmp, lo, mid) + sort(a, tmp, mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) {
            if (a[i] <= a[j]) tmp[k++] = a[i++];
            else { tmp[k++] = a[j++]; count += mid - i; }
        }
        while (i < mid) tmp[k++] = a[i++];
        while (j < hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo);
        return count;
    }
    public static long countInversions(List<Integer> nums) {
        int[] a = nums.stream().mapToInt(Integer::intValue).toArray();
        return sort(a, new int[a.length], 0, a.length);
    }
}
'''),
    P("group-log-errors", "Group errors from a log", A, "Count error types and rank them.",
      "Each line of `lines` looks like `\"2026-01-04 10:15:02 LEVEL message\"`. For lines with level `ERROR`, group by message and return `\"message: count\"` strings, most frequent first; break ties alphabetically by message.\n\nExample: three `ERROR Timeout` lines and one `ERROR NullPointer` → `[\"Timeout: 3\", \"NullPointer: 1\"]`.",
      "top_errors/topErrors(lines: list[str])", "list[str]",
      [[["2026-01-04 10:15:02 ERROR Timeout", "2026-01-04 10:15:03 INFO Retrying", "2026-01-04 10:15:09 ERROR Timeout", "2026-01-04 10:16:00 ERROR NullPointer", "2026-01-04 10:17:00 ERROR Timeout"]],
       [[]], [["2026-01-04 10:15:02 WARN Slow page"]],
       [["d t ERROR B", "d t ERROR A", "d t ERROR connection reset by peer", "d t ERROR A"]],
       [["d t ERROR Element not found: #login", "d t INFO ok", "d t ERROR Element not found: #login"]]],
      "def top_errors(lines: list[str]) -> list[str]:\n    counts = {}\n    for line in lines:\n        parts = line.split(' ', 3)\n        if len(parts) == 4 and parts[2] == 'ERROR':\n            counts[parts[3]] = counts.get(parts[3], 0) + 1\n    order = sorted(counts, key=lambda m: (-counts[m], m))\n    return [f'{m}: {counts[m]}' for m in order]\n",
      r'''class Solution {
    public static List<String> topErrors(List<String> lines) {
        Map<String, Integer> counts = new HashMap<>();
        for (String line : lines) {
            String[] p = line.split(" ", 4);
            if (p.length == 4 && p[2].equals("ERROR")) counts.merge(p[3], 1, Integer::sum);
        }
        List<String> order = new ArrayList<>(counts.keySet());
        order.sort((a, b) -> counts.get(a).equals(counts.get(b)) ? a.compareTo(b) : counts.get(b) - counts.get(a));
        List<String> out = new ArrayList<>();
        for (String m : order) out.add(m + ": " + counts.get(m));
        return out;
    }
}
'''),
    P("regex-dot-star-matching", "Regular expression matching", A, "Implement . and * matching yourself.",
      "Return `true` if `pattern` matches the **whole** of `text`. `.` matches any single character, and `*` means zero or more of the element before it.\n\nExample: `\"aab\", \"c*a*b\"` → `true`; `\"mississippi\", \"mis*is*p*.\"` → `false`.",
      "regex_match/regexMatch(text: str; pattern: str)", "bool",
      [["aab", "c*a*b"], ["mississippi", "mis*is*p*."], ["aa", "a"], ["aa", "a*"], ["ab", ".*"], ["", "a*b*"], ["abc", "a.c"], ["", "."]],
      "def regex_match(text: str, pattern: str) -> bool:\n    from functools import lru_cache\n    @lru_cache(maxsize=None)\n    def m(i, j):\n        if j == len(pattern):\n            return i == len(text)\n        first = i < len(text) and pattern[j] in (text[i], '.')\n        if j + 1 < len(pattern) and pattern[j + 1] == '*':\n            return m(i, j + 2) or (first and m(i + 1, j))\n        return first and m(i + 1, j + 1)\n    return m(0, 0)\n",
      r'''class Solution {
    public static boolean regexMatch(String text, String pattern) {
        int n = text.length(), p = pattern.length();
        boolean[][] dp = new boolean[n + 1][p + 1];
        dp[n][p] = true;
        for (int i = n; i >= 0; i--)
            for (int j = p - 1; j >= 0; j--) {
                boolean first = i < n && (pattern.charAt(j) == text.charAt(i) || pattern.charAt(j) == '.');
                if (j + 1 < p && pattern.charAt(j + 1) == '*') dp[i][j] = dp[i][j + 2] || (first && dp[i + 1][j]);
                else dp[i][j] = first && dp[i + 1][j + 1];
            }
        return dp[0][0];
    }
}
'''),
]

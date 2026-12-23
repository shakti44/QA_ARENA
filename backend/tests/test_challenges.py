"""Challenges run through a real execution service. Reference solutions must pass every case in both
languages, our model test suites must catch every planted bug, and hidden data must never be returned."""
import json
import uuid

import pytest

from app.challenges import BY_SLUG, api_challenges, browser_challenges, classic, coding, interview_advanced, interview_beginner, interview_intermediate, pytest_challenges

pytestmark = pytest.mark.usefixtures("execution_service")


@pytest.fixture
def learner(auth):
    return auth(sub=str(uuid.uuid4()), email=f"coder{uuid.uuid4().hex[:6]}@example.com")


async def submit(client, headers, slug, code, language="python", mode="submit"):
    r = await client.post(f"/challenges/{slug}/{mode}", headers=headers, json={"language": language, "code": code})
    assert r.status_code == 200, r.text
    return r.json()


async def test_catalogue_hides_hidden_cases(client):
    listing = (await client.get("/challenges")).json()
    assert len(listing) == len(BY_SLUG) and {c["category"] for c in listing} >= {"coding", "pytest", "selenium"}
    detail = (await client.get("/challenges/validate-email")).json()
    assert len(detail["examples"]) == 2 and detail["hidden_cases"] == 21
    raw = json.dumps(detail)
    assert "x" * 65 not in raw and "user@localhost" not in raw  # hidden inputs
    assert detail["signatures"]["java"] == "public static boolean isValidEmail(String email)"
    pt = (await client.get("/challenges/test-checkout-pricing")).json()
    assert "round(price" not in json.dumps(pt) and pt["test_file"] == "test_pricing.py"  # module source stays hidden


@pytest.mark.parametrize("challenge", [*coding.ALL, *classic.ALL, *interview_beginner.ALL, *interview_intermediate.ALL, *interview_advanced.ALL], ids=lambda c: c.slug)
async def test_reference_solutions_pass_in_both_languages(client, learner, challenge):
    py = await submit(client, learner, challenge.slug, challenge.solution_py)
    assert py["status"] == "passed" and py["score"] == 100, py
    java = await submit(client, learner, challenge.slug, challenge.solution_java, "java")
    assert java["status"] == "passed" and java["score"] == 100, java


@pytest.mark.parametrize("challenge", [*pytest_challenges.ALL, *api_challenges.ALL, *browser_challenges.ALL], ids=lambda c: c.slug)
async def test_model_tests_catch_every_planted_bug(client, learner, challenge):
    r = await submit(client, learner, challenge.slug, challenge.model_tests)
    assert r["status"] == "passed" and r["passed"] == len(challenge.mutants), r
    assert all(c["note"] for c in r["cases"])  # caught bugs are explained


async def test_run_shows_visible_cases_only(client, learner):
    code = "def boundary_values(low, high):\n    print('debug', low)\n    return [low, high]\n"
    r = await submit(client, learner, "boundary-values", code, mode="run")
    assert r["mode"] == "run" and r["total"] == 2 and r["passed"] == 0
    first = r["cases"][0]
    assert first["input"] == [1, 100] and first["expected"] == [0, 1, 2, 99, 100, 101] and first["actual"] == [1, 100]
    assert first["output"].strip() == "debug 1" and first["status"] == "wrong_answer"


async def test_submit_never_reveals_hidden_inputs(client, learner):
    code = "def is_valid_email(email):\n    print('INPUT', email)\n    raise RuntimeError(email)\n"
    r = await submit(client, learner, "validate-email", code)
    hidden = [c for c in r["cases"] if c["hidden"]]
    assert len(hidden) == 21 and not any(c["passed"] for c in hidden)
    for c in hidden:
        assert c["input"] is None and c["expected"] is None and c["actual"] is None and c["output"] is None and c["error"] is None
    assert "localhost" not in json.dumps(r)


async def test_partial_score_and_xp_only_for_improvement(client, learner):
    half = "def compare_versions(a, b):\n    return (a > b) - (a < b)\n"  # string comparison: right only sometimes
    first = await submit(client, learner, "compare-versions", half)
    assert 0 < first["score"] < 100 and first["xp_awarded"] == 30 * first["score"] // 100
    again = await submit(client, learner, "compare-versions", half)
    assert again["xp_awarded"] == 0
    full = await submit(client, learner, "compare-versions", BY_SLUG["compare-versions"].solution_py)
    assert full["score"] == 100 and full["xp_awarded"] == 30 - first["xp_awarded"] and full["best_score"] == 100
    mine = (await client.get("/challenges/compare-versions/mine", headers=learner)).json()
    assert mine["completed"] and mine["xp_earned"] == 30 and len(mine["attempts"]) == 3


async def test_errors_are_reported_honestly(client, learner):
    syntax = await submit(client, learner, "pass-rate", "def pass_rate(s):\n    return (\n", mode="run")
    assert syntax["status"] == "error" and "SyntaxError" in syntax["log"]
    loop = await submit(client, learner, "pass-rate", "def pass_rate(s):\n    while True:\n        pass\n", mode="run")
    assert {c["status"] for c in loop["cases"]} == {"timeout"}
    java = await submit(client, learner, "pass-rate", "class Solution { public static double passRate(String s) { return 0; } }", "java", mode="run")
    assert java["status"] == "compile_error" and "public static double passRate" in java["log"]
    assert "Main.java" not in java["log"]


async def test_pytest_rules(client, learner):
    bad = await submit(client, learner, "test-password-policy", "def test_x():\n    assert open('password.py').read()\n", mode="run")
    assert bad["status"] == "invalid" and "open" in bad["message"]
    imports = await submit(client, learner, "test-password-policy", "import os\ndef test_x():\n    pass\n", mode="run")
    assert imports["status"] == "invalid"
    failing = await submit(client, learner, "test-password-policy",
                           "from password import check_password\ndef test_a():\n    assert check_password('x') == []\n"
                           "def test_b():\n    pass\ndef test_c():\n    pass\n")
    assert failing["status"] == "failed" and failing["score"] == 0 and "correct module" in failing["message"]
    assert "1 failed" in failing["log"]


async def test_reference_challenges_are_not_executable(client, learner):
    d = (await client.get("/challenges/appium-android-login")).json()
    assert d["executable"] is False and "emulator" in d["not_executable_reason"] and d["reference_solution"]["python"]
    r = await client.post("/challenges/appium-android-login/run", headers=learner, json={"language": "python", "code": "x"})
    assert r.status_code == 409
    # Selenium and Playwright now run in a real browser: no model answer is handed out, and the planted bugs stay hidden
    s = (await client.get("/challenges/selenium-login-page-object")).json()
    assert s["executable"] is True and s["reference_solution"] is None and s["hidden_cases"] == 5 and s["module"] is None
    assert "Correct-Horse-1" not in str(s["starter"]) and "toLowerCase()" not in json.dumps(s)


async def test_needs_sign_in(client):
    r = await client.post("/challenges/boundary-values/run", json={"language": "python", "code": "x"})
    assert r.status_code == 401


async def test_too_few_tests_is_not_a_failure(client, learner):
    r = await submit(client, learner, "test-password-policy", BY_SLUG["test-password-policy"].starter, mode="run")
    assert r["status"] == "invalid" and "at least 3" in r["message"] and "1 passed" in r["log"]


# A typical wrong answer for each classic problem: the hidden cases must catch it.
CLASSIC_MISTAKES = {
    "valid-palindrome": "def is_palindrome(text):\n    return text == text[::-1]\n",
    "fizzbuzz": "def fizzbuzz(n):\n    return ['Fizz' if i % 3 == 0 else 'Buzz' if i % 5 == 0 else str(i) for i in range(1, n + 1)]\n",
    "reverse-words": "def reverse_words(sentence):\n    return ' '.join(reversed(sentence.split(' ')))\n",
    "valid-anagram": "def is_anagram(a, b):\n    return set(a) == set(b)\n",
    "remove-duplicates-keep-order": "def dedupe(nums):\n    return sorted(set(nums))\n",
    "character-frequency": "def char_counts(text):\n    out = {}\n    for c in text.lower():\n        if c != ' ':\n            out[c] = out.get(c, 0) + 1\n    return out\n",
    "two-sum": "def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return []\n",
    "first-unique-character": "def first_unique(text):\n    for c in text:\n        if text.lower().count(c.lower()) == 1:\n            return c\n    return ''\n",
    "balanced-brackets": "def balanced(text):\n    return all(text.count(o) == text.count(c) for o, c in ['()', '[]', '{}'])\n",
    "missing-number": "def missing_number(nums):\n    s = sorted(nums)\n    for i, n in enumerate(s):\n        if n != i:\n            return i\n    return 0\n",
    "string-compression": "def compress(text):\n    from collections import Counter\n    return ''.join(f'{c}{n}' for c, n in Counter(text).items())\n",
    "longest-substring-without-repeats": "def longest_unique(text):\n    return len(set(text))\n",
    "merge-intervals": "def merge_intervals(intervals):\n    out = []\n    for s, e in intervals:\n        if out and s < out[-1][1]:\n            out[-1][1] = max(out[-1][1], e)\n        else:\n            out.append([s, e])\n    return out\n",
    "longest-palindromic-substring": "def longest_palindrome(text):\n    best = text[:1]\n    for i in range(len(text)):\n        for j in range(i + 1, len(text) + 1):\n            if text[i:j] == text[i:j][::-1] and j - i > len(best) and (j - i) % 2 == 1:\n                best = text[i:j]\n    return best\n",
    "top-k-frequent-words": "def top_k_words(words, k):\n    from collections import Counter\n    return [w for w, _ in Counter(words).most_common(k)]\n",
    "product-except-self": "def product_except_self(nums):\n    total = 1\n    for n in nums:\n        total *= n\n    return [total // n if n else 0 for n in nums]\n",
}


def test_every_classic_problem_has_a_mistake_check():
    assert set(CLASSIC_MISTAKES) == {c.slug for c in classic.ALL}


@pytest.mark.parametrize("slug", sorted(CLASSIC_MISTAKES))
async def test_classic_cases_catch_common_mistakes(client, learner, slug):
    r = await submit(client, learner, slug, CLASSIC_MISTAKES[slug])
    assert r["status"] != "passed" and r["score"] < 100, (slug, r["status"], r["score"])


# ---- browser challenges (Selenium / Playwright in headless Chromium) ----
async def test_browser_tests_cannot_import_the_practice_site(client, learner):
    code = "import pages\n\ndef test_x(driver):\n    assert pages.PAGES\n"
    r = await submit(client, learner, "selenium-login-page-object", code)
    assert r["status"] == "invalid" and "pages" in r["message"]


async def test_browser_tests_must_pass_on_the_real_site(client, learner):
    code = ("from selenium.webdriver.common.by import By\n\n"
            "def test_no_wait(driver, base_url):\n"
            "    driver.get(base_url + '/login')\n"
            "    driver.find_element(By.ID, 'email').send_keys('ada@example.test')\n"
            "    driver.find_element(By.ID, 'password').send_keys('Correct-Horse-1')\n"
            "    driver.find_element(By.CSS_SELECTOR, '[data-test=login-submit]').click()\n"
            "    assert driver.find_element(By.CSS_SELECTOR, '[data-test=welcome]').text == 'Welcome back, Ada'\n\n"
            "def test_two(driver, base_url):\n    driver.get(base_url + '/login')\n")
    r = await submit(client, learner, "selenium-login-page-object", code, mode="run")
    assert r["status"] == "failed" and "correct site" in r["message"]  # no wait: the welcome isn't there yet


async def test_weaker_browser_tests_catch_only_some_bugs(client, learner):
    only_valid_login = browser_challenges.SELENIUM_LOGIN.model_tests.split("def test_wrong_password")[0] + (
        "def test_page_opens(driver, base_url):\n    LoginPage(driver, base_url).open()\n")
    r = await submit(client, learner, "selenium-login-page-object", only_valid_login)
    assert r["status"] == "failed" and 0 < r["passed"] < len(browser_challenges.SELENIUM_LOGIN.mutants), r

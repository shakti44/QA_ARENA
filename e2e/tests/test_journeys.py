"""End-to-end journeys through the running app (frontend + API + execution service), as a signed-out visitor.
Signed-in flows (scoring, XP, admin) are covered by the backend tests with real tokens."""
import re

import pytest
from playwright.sync_api import expect

PUBLIC_PAGES = [
    "/", "/login", "/register", "/learn", "/learn/python-for-testers", "/interview", "/interview/api-testing",
    "/challenges", "/challenges/count-log-levels", "/lab", "/lab/api", "/lab/web", "/lab/web/playground",
    "/lab/web/playground/iframes", "/lab/web/hunt-signup-form", "/lab/mobile", "/lab/mobile/elements",
    "/lab/mobile/elements/swipe", "/lab/sql", "/lab/capstone", "/revision", "/contests", "/certificates", "/leaderboard", "/bookmarks", "/tools",
]


@pytest.mark.parametrize("path", PUBLIC_PAGES)
def test_page_loads_cleanly(watched, base_url, path):
    r = watched.goto(base_url + path)
    assert r and r.status < 400
    expect(watched.locator("h1").first).to_be_visible()
    watched.wait_for_timeout(1500)  # let client components fetch and render
    assert watched.problems == []


@pytest.mark.parametrize("path", ["/", "/learn/python-for-testers", "/challenges", "/lab/api", "/lab/mobile/elements/scrolling", "/lab/sql", "/lab/capstone", "/revision", "/contests", "/certificates", "/leaderboard", "/bookmarks"])
def test_no_sideways_scroll_on_phones(page, base_url, path):
    page.set_viewport_size({"width": 375, "height": 812})
    page.goto(base_url + path)
    page.wait_for_timeout(1500)
    assert page.evaluate("document.documentElement.scrollWidth") <= 375


CLIPPED_CONTROLS = """() => {
  // Buttons, links and fields that stick out past the screen edge (outside a sideways-scrolling area) are cut off.
  const W = window.innerWidth, out = [];
  const scrolls = el => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
  for (const el of document.querySelectorAll('button, a, input, select, textarea, pre')) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (!r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none') continue;
    if ((r.right > W + 1 || r.left < -1) && !scrolls(el)) out.push(`${el.tagName} ${(el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40)}`);
  }
  return out;
}"""


@pytest.mark.parametrize("path", ["/", "/interview", "/interview/selenium", "/learn", "/challenges", "/challenges/second-largest-number",
                                  "/lab", "/lab/api", "/lab/web/playground", "/lab/sql", "/contests", "/leaderboard",
                                  "/tools", "/tools/test-case-writer", "/tools/bug-report", "/tools/exploratory-session", "/tools/link-checker", "/tools/boundary-values", "/tools/locator-tester", "/tools/curl-converter", "/tools/json", "/tools/test-data"])
def test_nothing_is_cut_off_on_phones(page, base_url, path):
    page.set_viewport_size({"width": 375, "height": 812})
    page.goto(base_url + path)
    page.wait_for_timeout(1500)
    assert page.evaluate(CLIPPED_CONTROLS) == []


def test_site_sends_security_headers(page, base_url):
    h = page.goto(base_url + "/").headers
    assert "frame-ancestors 'none'" in h["content-security-policy"]
    assert h["x-content-type-options"] == "nosniff"
    assert "x-powered-by" not in h


def test_python_runs_in_the_browser(watched, base_url):
    watched.goto(base_url + "/learn/python-for-testers/your-first-python-program")
    out = watched.get_by_text("Pass rate: 90.0 %")
    expect(out).to_have_count(1)  # the code itself
    watched.get_by_role("button", name="Run").first.click()
    expect(out).to_have_count(2, timeout=30_000)  # ...and now its output
    assert watched.problems == []


def test_quick_interview_round(watched, base_url):
    watched.goto(base_url + "/interview/api-testing")
    watched.get_by_role("button", name=re.compile("^Quick 10")).click()
    options = watched.get_by_role("radiogroup", name="Answer options").get_by_role("radio")
    expect(options.first).to_be_visible()
    options.first.click()
    expect(watched.get_by_text(re.compile(r"^(Correct|Not quite\. The answer is [A-F]\.)$")).first).to_be_visible()
    expect(options.first).to_be_disabled()
    assert watched.problems == []


def test_challenge_hides_hidden_tests_and_asks_to_sign_in(watched, base_url):
    watched.goto(base_url + "/challenges/count-log-levels")
    expect(watched.locator(".monaco-editor").first).to_be_visible(timeout=20_000)
    expect(watched.get_by_text(re.compile(r"\d+ hidden test")).first).to_be_visible()
    expect(watched.get_by_role("link", name=re.compile("Sign in to (run|submit)")).first).to_be_visible()


def test_api_lab_sends_a_real_request(watched, base_url):
    watched.goto(base_url + "/lab/api")
    watched.get_by_role("button", name="Send", exact=True).click()
    expect(watched.get_by_text(re.compile(r"\b200\b")).first).to_be_visible(timeout=15_000)
    assert watched.problems == []


def test_web_lab_sample_app_loads_in_its_frame(watched, base_url):
    watched.goto(base_url + "/lab/web/hunt-signup-form")
    frame = watched.frame_locator("iframe[title='Sample app under test']")
    expect(frame.locator("form, input").first).to_be_visible(timeout=15_000)
    assert watched.problems == []


def test_phone_swipe_moves_the_carousel(watched, base_url):
    watched.goto(base_url + "/lab/mobile/elements/swipe")
    frame = watched.frame_locator("iframe[title='TouchKit on the simulated phone']")
    card = frame.locator("[data-id=onboarding_card]")
    expect(card).to_be_visible(timeout=15_000)
    box = card.bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + 30
    watched.mouse.move(x, y); watched.mouse.down(); watched.mouse.move(x - 150, y, steps=8); watched.mouse.up()
    expect(frame.get_by_text("2 / 4")).to_be_visible()
    assert watched.problems == []


def test_bookmarks_page_lists_saved_questions(watched, base_url):
    watched.goto(base_url + "/bookmarks")
    expect(watched.get_by_text("No bookmarks yet")).to_be_visible()
    for qid in ["sdp-01", "sda-02"]:
        watched.goto(f"{base_url}/interview/q/{qid}")
        watched.get_by_role("button", name="Bookmark", exact=True).click()
        expect(watched.get_by_role("button", name="Remove bookmark")).to_be_visible()
    watched.goto(base_url + "/bookmarks")
    expect(watched.get_by_text("2 saved questions")).to_be_visible()
    expect(watched.get_by_role("region", name=re.compile("^Python & Pytest"))).to_contain_text("staticmethod")
    expect(watched.get_by_role("region", name=re.compile("^API Testing"))).to_contain_text("OAuth 2.0")
    watched.get_by_role("region", name=re.compile("^API Testing")).get_by_role("link", name="Practise these").click()
    expect(watched).to_have_url(f"{base_url}/interview/api-testing?show=saved")
    expect(watched.get_by_role("button", name="Bookmarked")).to_have_attribute("aria-pressed", "true")
    watched.goto(base_url + "/bookmarks")
    watched.get_by_role("button", name="Remove bookmark: What is OAuth 2.0?").click()
    expect(watched.get_by_text("1 saved question")).to_be_visible()
    expect(watched.get_by_role("region", name=re.compile("^API Testing"))).to_have_count(0)
    assert watched.problems == []


def _type_sql(page, sql):
    page.locator(".monaco-editor").first.click()
    page.keyboard.press("ControlOrMeta+a")
    page.keyboard.insert_text(sql)
    page.keyboard.press("ControlOrMeta+Enter")  # also checks the shortcut runs the current text


def test_sql_lab_runs_queries_in_the_browser(watched, base_url):
    watched.goto(base_url + "/lab/sql")
    expect(watched.locator(".monaco-editor").first).to_be_visible(timeout=20_000)
    watched.get_by_role("button", name=re.compile("Customers you can't email")).click()
    expect(watched.get_by_role("heading", name="Customers you can't email")).to_be_visible()
    expect(watched.get_by_role("region", name="SQL editor").get_by_role("link", name="Sign in")).to_be_visible()  # signed out: Submit needs an account
    _type_sql(watched, "SELECT id, name FROM customers WHERE email IS NULL OR email = ''")
    expect(watched.get_by_role("table", name="Result 1").locator("tbody tr")).to_have_count(2, timeout=15_000)
    _type_sql(watched, "DELETE FROM customers; SELECT COUNT(*) FROM customers")
    expect(watched.get_by_role("table", name="Result 1")).to_contain_text("0")
    _type_sql(watched, "SELECT COUNT(*) FROM customers")  # every run starts from a fresh copy
    expect(watched.get_by_role("table", name="Result 1")).to_contain_text("19")
    _type_sql(watched, "WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT COUNT(*) FROM n")
    expect(watched.get_by_role("alert").filter(has_text="was stopped")).to_be_visible(timeout=15_000)
    assert watched.problems == []


def test_api_bug_hunt_sends_to_the_buggy_v2_api(watched, base_url):
    watched.goto(base_url + "/lab/api")
    watched.get_by_role("tab", name="Bug hunt").click()
    watched.get_by_role("button", name="Point the request at v2").click()
    url = watched.get_by_label("Request URL")
    expect(url).to_have_value("{{v2Url}}/products")
    url.fill("{{v2Url}}/products/999")
    watched.get_by_role("button", name="Send", exact=True).click()
    expect(watched.get_by_text("KeyError: 999").first).to_be_visible(timeout=15_000)  # the planted 500
    expect(watched.get_by_role("link", name="Sign in to submit")).to_be_visible()
    watched.get_by_role("button", name="Report a bug").click()
    expect(watched.get_by_role("combobox").filter(has_text="Product details")).to_have_count(1)
    assert watched.problems == []


def test_capstone_shows_the_shop_three_ways(watched, base_url):
    watched.goto(base_url + "/lab/capstone")
    store = watched.frame_locator("iframe")
    expect(store.get_by_role("heading", name="Products")).to_be_visible(timeout=15_000)
    watched.get_by_role("tab", name="API").click()
    watched.get_by_role("button", name="/orders/7001").click()
    expect(watched.get_by_text('"id": 7001')).to_be_visible(timeout=15_000)
    watched.get_by_role("tab", name="Database").click()
    watched.get_by_role("button", name="Run", exact=True).click()
    expect(watched.get_by_role("table", name="Database result 1").get_by_role("row")).to_have_count(11, timeout=15_000)
    watched.get_by_label("Id").first.fill("3")
    watched.get_by_role("button", name="Add a finding").click()
    expect(watched.get_by_label("Remove finding")).to_have_count(2)
    expect(watched.get_by_role("link", name="Sign in to submit")).to_be_visible()
    assert watched.problems == []


def test_smart_revision_in_this_browser(watched, base_url):
    watched.goto(base_url + "/revision")
    expect(watched.get_by_text("Nothing to revise yet")).to_be_visible()
    # answer one question, bookmark another: both join revision
    watched.goto(f"{base_url}/interview/q/sdp-01")
    watched.get_by_role("radiogroup", name="Answer options").get_by_role("radio").first.click()
    verdict = watched.get_by_text(re.compile(r"^(Correct|Not quite\. The answer is [A-F]\.)$")).first
    expect(verdict).to_be_visible()
    first_right = verdict.inner_text() == "Correct"
    watched.goto(f"{base_url}/interview/q/sda-02")
    watched.get_by_role("button", name="Bookmark", exact=True).click()
    watched.goto(base_url + "/revision")
    due = 1 if first_right else 2  # a right answer waits a day; a wrong one and a bookmark are due now
    expect(watched.get_by_role("heading", name=f"{due} question{'s' if due > 1 else ''} to revise")).to_be_visible()
    watched.get_by_role("button", name="Start review").click()
    misses = 0
    for _ in range(due):
        watched.get_by_role("radiogroup", name="Answer options").get_by_role("radio").first.click()
        v = watched.get_by_text(re.compile(r"^(Correct|Not quite\. The answer is [A-F]\.)$")).first
        expect(v).to_be_visible()
        misses += v.inner_text() != "Correct"
        watched.get_by_role("button", name=re.compile("^(Next question|Finish)")).click()
    expect(watched.get_by_text("Review done")).to_be_visible()
    watched.get_by_role("button", name="Back to revision").click()
    expect(watched.get_by_text("Reviewed today").locator("..").locator("..")).to_contain_text(str(due))
    if misses:
        expect(watched.get_by_role("heading", name=f"{misses} question{'s' if misses > 1 else ''} to revise")).to_be_visible()
    else:
        expect(watched.get_by_text("All caught up")).to_be_visible()
    expect(watched.get_by_role("main").get_by_role("link", name="Sign in")).to_have_attribute("href", "/login?next=/revision")
    assert watched.problems == []


def test_weekly_contest_lists_problems_and_asks_to_sign_in(watched, base_url):
    watched.goto(base_url + "/contests")
    problems = watched.get_by_role("region", name="Problems").get_by_role("listitem")
    expect(problems).to_have_count(5)
    expect(problems.nth(3)).to_contain_text("SQL Testing Lab")
    expect(watched.get_by_role("link", name="Sign in to compete")).to_be_visible()
    expect(watched.get_by_role("region", name="Problems").get_by_role("link")).to_have_count(0)  # no links until the timer starts
    assert watched.problems == []


def test_certificates_need_an_account_and_unknown_codes_are_404(watched, base_url):
    watched.goto(base_url + "/certificates")
    expect(watched.get_by_text("your certificates")).to_be_visible()
    watched.goto(base_url + "/certificate/NOSUCHCODE")
    expect(watched.get_by_text("This page could not be found.")).to_be_visible()


def test_sql_lab_opens_a_task_from_a_link(watched, base_url):
    watched.goto(base_url + "/lab/sql?task=wrong-totals")
    expect(watched.get_by_role("heading", name="Totals that don't add up")).to_be_visible(timeout=15_000)

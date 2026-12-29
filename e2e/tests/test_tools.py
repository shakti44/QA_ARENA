"""The QA tools (/tools): every tool works in the browser and nothing typed into them leaves the page.
The exported code itself is run by frontend/scripts/check-tools.mjs."""
import re

import pytest
from playwright.sync_api import expect

def alert(page):
    """The page's own error message (Next.js also adds an empty route-announcer alert)."""
    return page.locator('[role="alert"]:not(#__next-route-announcer__)')


def open_tool(page, base_url, slug):
    """Open a tool and wait until the page is interactive, so typing reaches the app's state."""
    page.goto(f"{base_url}/tools/{slug}")
    page.wait_for_load_state("networkidle")


TOOLS = ["test-case-writer", "bug-report", "exploratory-session", "link-checker", "boundary-values", "pairwise", "locator-tester", "curl-converter", "json", "jwt", "regex", "test-data"]


def test_hub_lists_every_tool(watched, base_url):
    watched.goto(base_url + "/tools")
    for slug in TOOLS:
        expect(watched.locator(f'a[href="/tools/{slug}"]')).to_be_visible()
    watched.locator('a[href="/tools/regex"]').click()
    expect(watched.get_by_role("heading", name="Regex tester", level=1)).to_be_visible()
    assert watched.problems == []


def test_home_page_shows_the_tools(watched, base_url):
    watched.goto(base_url + "/")
    expect(watched.locator("#tools a[href^='/tools/']")).to_have_count(len(TOOLS))
    watched.get_by_role("banner").get_by_role("link", name="QA tools").click()
    expect(watched.get_by_role("heading", name="Everyday testing tools")).to_be_visible()
    assert watched.problems == []


@pytest.mark.parametrize("slug", TOOLS)
def test_tool_loads_and_its_lessons_exist(watched, base_url, slug):
    r = watched.goto(f"{base_url}/tools/{slug}")
    assert r and r.status == 200
    expect(watched.get_by_role("heading", name="Learn the idea behind it").first).to_be_visible()
    watched.wait_for_timeout(800)
    assert watched.problems == []
    for href in watched.locator('section a[href^="/learn/"]').evaluate_all("els => els.map(e => e.getAttribute('href'))"):
        assert watched.request.get(base_url + href).status == 200, href


def test_boundary_values(page, base_url):
    open_tool(page, base_url, "boundary-values")
    page.get_by_label("Minimum valid").fill("1")
    page.get_by_label("Maximum valid").fill("10")
    rows = page.locator("table tbody tr")
    expect(rows).to_have_count(7)
    expect(rows.first).to_contain_text("0")
    expect(rows.first).to_contain_text("reject")
    expect(rows.last).to_contain_text("11")
    page.get_by_role("radio", name="Text length").click()
    expect(page.locator("pre").last).to_contain_text('pytest.param("a" * 0, False')
    page.get_by_label("Minimum valid").fill("20")
    expect(alert(page)).to_contain_text("larger than the maximum")


def test_pairwise(page, base_url):
    open_tool(page, base_url, "pairwise")
    expect(page.get_by_text("All combinations", exact=True).first).to_be_visible()
    expect(page.locator("table tbody tr")).to_have_count(13)
    page.get_by_label("Factors").fill("OS: Windows, macOS\nBrowser: Chrome, Firefox\nUser: Guest, Member")
    expect(page.locator("table tbody tr")).to_have_count(4)  # 8 combinations, 4 runs cover every pair
    page.get_by_label("Factors").fill("Only one: a, b")
    expect(alert(page)).to_contain_text("at least two factors")


def test_locator_tester(page, base_url):
    open_tool(page, base_url, "locator-tester")
    loc = page.get_by_label("Locator", exact=True)
    loc.fill("button.add")
    expect(page.get_by_text("3 matches")).to_be_visible()
    expect(page.get_by_text("Matches 3 elements")).to_be_visible()
    loc.fill("//form/button[1]")
    expect(page.get_by_text("Uses a position (button[1])")).to_be_visible()
    page.get_by_role("button", name='[data-testid="login-submit"]').click()
    expect(loc).to_have_value('[data-testid="login-submit"]')
    expect(page.get_by_text("Uses a test attribute")).to_be_visible()
    page.get_by_role("tab", name="Playwright Python").click()
    expect(page.locator("pre").last).to_contain_text("page.locator(\"[data-testid=\\\"login-submit\\\"]\")")
    loc.fill("button[[")
    expect(alert(page)).to_contain_text("Not a valid CSS selector")
    # The preview frame is sandboxed: a script in the pasted HTML must not run.
    page.get_by_label("HTML").fill('<button id="x">Go</button><script>parent.document.title = "hacked"</script><img src=x onerror="parent.document.title=\'hacked\'">')
    loc.fill("#x")
    expect(page.get_by_text("1 match", exact=True)).to_be_visible()
    page.wait_for_timeout(500)
    assert page.title() != "hacked"


def test_curl_converter(page, base_url):
    open_tool(page, base_url, "curl-converter")
    page.get_by_label("cURL command").fill("curl -u ana:secret 'https://api.example.com/v1/me?x=1' -H 'X-Trace: 7'")
    expect(page.get_by_text("https://api.example.com/v1/me?x=1", exact=True)).to_be_visible()
    expect(page.locator("pre").last).to_contain_text('auth=("ana", "secret")')
    page.get_by_role("tab", name="Java HttpClient").click()
    expect(page.locator("pre").last).to_contain_text('.header("X-Trace", "7")')
    page.get_by_label("cURL command").fill("wget https://example.com")
    expect(alert(page)).to_contain_text("Start the command with curl")


def test_json_toolkit(page, base_url):
    open_tool(page, base_url, "json")
    page.get_by_label("JSON input").fill('{\n  "a": 1,\n  "b": \n}')
    expect(alert(page)).to_contain_text("line 4")
    page.get_by_role("radio", name="Compare two responses").click()
    expect(page.get_by_text("4 differences")).to_be_visible()
    page.get_by_label("Ignore these keys").fill("status, total, phone")
    expect(page.get_by_text("1 difference")).to_be_visible()
    page.get_by_role("radio", name="Check against a schema").click()
    expect(page.get_by_text("$.total expected number, got string")).to_be_visible()
    page.get_by_role("button", name="Generate from response").click()
    expect(page.get_by_text("The response matches the schema.")).to_be_visible()


def test_jwt_decoder(page, base_url):
    open_tool(page, base_url, "jwt")
    expect(page.get_by_text(re.compile(r"^Expired"))).to_be_visible()
    expect(page.get_by_text("Claims that look sensitive: password")).to_be_visible()
    page.get_by_label("JWT").fill("not.a")
    expect(alert(page)).to_contain_text("3 parts")


def test_regex_tester(page, base_url):
    open_tool(page, base_url, "regex")
    expect(page.get_by_role("heading", name="2 matches").first).to_be_visible()  # the email preset
    page.get_by_role("button", name="Order ID").click()
    expect(page.get_by_text("year=\"2026\"").first).to_be_visible()
    page.get_by_role("tab", name="pytest").click()
    expect(page.locator("pre").last).to_contain_text("(?P<year>")
    page.get_by_label("Pattern").fill("(")
    expect(alert(page)).to_be_visible()


def test_test_data_generator(page, base_url):
    open_tool(page, base_url, "test-data")
    page.get_by_label("Rows").fill("5")
    expect(page.get_by_text("5 rows")).to_be_visible()
    first = page.locator("pre").last.inner_text()
    page.reload()
    page.get_by_label("Rows").fill("5")
    expect(page.locator("pre").last).to_have_text(first)  # same seed, same data
    page.get_by_role("radio", name="SQL").click()
    expect(page.locator("pre").last).to_contain_text('CREATE TABLE "test_users"')
    with page.expect_download() as d:
        page.get_by_role("button", name="Download .sql").click()
    assert d.value.suggested_filename == "test-data.sql"
    page.get_by_label("Column 2 name").fill("id")
    expect(alert(page)).to_contain_text('"id" is used twice')


def test_nothing_typed_leaves_the_page(page, base_url):
    sent = []
    page.on("request", lambda r: sent.append(r.url + " " + (r.post_data or "")))
    marker = "QA-ARENA-PRIVATE-7f3c"
    open_tool(page, base_url, "curl-converter")
    page.get_by_label("cURL command").fill(f"curl https://api.example.com -H 'Authorization: Bearer {marker}'")
    open_tool(page, base_url, "json")
    page.get_by_label("JSON input").fill(f'{{"secret": "{marker}"}}')
    open_tool(page, base_url, "regex")
    page.get_by_label("Test text").fill(marker)
    open_tool(page, base_url, "bug-report")
    page.get_by_label(re.compile(r"^Title")).fill(f"Checkout breaks with code {marker}")
    open_tool(page, base_url, "test-case-writer")
    page.get_by_label("Step 1 action").fill(marker)
    open_tool(page, base_url, "exploratory-session")
    page.get_by_label("Note", exact=True).fill(marker)
    page.get_by_label("Note", exact=True).press("Enter")
    open_tool(page, base_url, "link-checker")
    page.get_by_role("radio", name="Paste HTML or URLs").click()
    page.get_by_label("HTML or URLs").fill(f"<p>{marker}</p><a href='https://example.com/{marker}'>x</a>")
    page.wait_for_timeout(1000)
    assert not [s for s in sent if marker in s]


def test_xml_mode_in_locator_tester(page, base_url):
    open_tool(page, base_url, "locator-tester")
    page.get_by_role("radio", name="XML document").click()
    expr = page.get_by_label("XPath expression")
    expect(page.get_by_text("2 matches")).to_be_visible()
    expect(page.locator("table").first).to_contain_text("Ana Silva")
    expr.fill("count(//o:order)")
    expect(page.get_by_text("Result (number): 3")).to_be_visible()
    expr.fill("//x:order")
    expect(alert(page)).to_contain_text("prefix")
    page.get_by_label("XML", exact=True).fill('<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>A</title></entry></feed>')
    expr.fill("/feed/entry")
    expect(page.get_by_text("default namespace")).to_be_visible()
    expr.fill("//*[local-name()='title']")
    expect(page.get_by_text("1 match", exact=True)).to_be_visible()
    page.get_by_label("XML", exact=True).fill("<a><b></a>")
    expect(alert(page)).to_contain_text("well-formed")


def test_test_case_writer(page, base_url):
    open_tool(page, base_url, "test-case-writer")
    expect(page.get_by_text("Clear, checkable and ready to run.")).to_be_visible()
    page.get_by_role("button", name="New").click()
    page.get_by_label(re.compile(r"^Title")).fill("Login works")
    page.get_by_label("Step 1 action").fill("Log in with valid data")
    page.get_by_label("Step 1 expected result").fill("It works properly")
    expect(page.get_by_text("is vague")).to_be_visible()
    expect(page.get_by_text("no test data is given")).to_be_visible()
    page.get_by_role("button", name="Add step").click()
    page.get_by_label("Step 2 action").fill("Open the profile page")
    page.get_by_role("tab", name="Gherkin").click()
    expect(page.locator("pre").last).to_contain_text("Scenario: Login works")
    page.reload()
    page.wait_for_load_state("networkidle")
    expect(page.get_by_label("Test cases").get_by_text("Login works")).to_be_visible()  # the draft survived a reload
    page.get_by_role("tab", name="CSV").click()
    expect(page.locator("pre").last).to_contain_text("ID,Title,Feature,Priority,Type,Preconditions,Test data,Step,Action,Expected result")
    page.evaluate("localStorage.clear()")


def test_bug_report_builder(page, base_url):
    open_tool(page, base_url, "bug-report")
    expect(page.get_by_text("8/8")).to_be_visible()
    page.once("dialog", lambda d: d.accept())
    page.get_by_role("button", name="Clear").click()
    page.get_by_label(re.compile(r"^Title")).fill("Not working!!")
    page.get_by_label(re.compile(r"^Actual result")).fill("doesn't work")
    expect(page.get_by_text("Drop the exclamation marks")).to_be_visible()
    expect(page.get_by_text('"doesn\'t work" doesn\'t say what you saw')).to_be_visible()
    page.get_by_role("button", name="Load example").click()
    page.get_by_role("tab", name="Jira wiki").click()
    expect(page.locator("pre").last).to_contain_text("h3. Steps to reproduce")
    page.evaluate("localStorage.clear()")


def test_exploratory_session(page, base_url):
    open_tool(page, base_url, "exploratory-session")
    page.get_by_label(re.compile(r"^Explore…")).fill("the cart")
    page.get_by_label(re.compile(r"^To discover…")).fill("rounding errors")
    page.get_by_role("button", name="Start").click()
    page.wait_for_timeout(1300)
    expect(page.get_by_label("Elapsed time")).not_to_contain_text("0:00 ")
    page.get_by_role("radio", name="Question").click()
    page.get_by_label("Note", exact=True).fill("Does tax round per line?")
    page.get_by_label("Note", exact=True).press("Enter")
    page.get_by_role("button", name="Pause").click()
    report = page.locator("pre").last
    expect(report).to_contain_text("Explore the cart to discover rounding errors")
    expect(report).to_contain_text("Does tax round per line?")
    page.reload()
    page.wait_for_load_state("networkidle")
    expect(page.get_by_label("Session notes")).to_contain_text("Does tax round per line?")
    page.evaluate("localStorage.clear()")


def test_link_checker_signed_out(page, base_url):
    open_tool(page, base_url, "link-checker")
    expect(page.get_by_text("needs an account")).to_be_visible()
    expect(page.get_by_role("button", name="Find links")).to_be_disabled()
    page.get_by_role("radio", name="Paste HTML or URLs").click()
    expect(page.get_by_text("5 unique links (1 skipped")).to_be_visible()
    expect(page.get_by_role("button", name="Check 5 links")).to_be_disabled()
    page.get_by_label(re.compile(r"^Base URL")).fill("")
    expect(alert(page)).to_contain_text("need a base URL")
    expect(page.locator("pre").last).to_contain_text('"https://example.com/",')


def test_home_demo_plays_and_respects_reduced_motion(browser, base_url):
    ctx = browser.new_context(viewport={"width": 1400, "height": 900})
    page = ctx.new_page()
    page.goto(base_url + "/")
    demo = page.get_by_role("tablist", name="Demo")
    expect(page.get_by_text("6/6 passed")).to_be_visible(timeout=12000)  # the coding scene plays to the end
    demo.get_by_role("tab", name="API lab").click()
    expect(page.get_by_text("200 OK")).to_be_visible(timeout=6000)
    ctx.close()

    ctx = browser.new_context(viewport={"width": 1400, "height": 900}, reduced_motion="reduce")
    page = ctx.new_page()
    page.goto(base_url + "/")
    page.wait_for_load_state("networkidle")
    expect(page.get_by_text("6/6 passed")).to_be_visible(timeout=5000)  # finished state once hydrated, not after the ~9 s animation
    page.wait_for_timeout(9500)
    expect(page.get_by_role("tab", name="Coding challenge")).to_have_attribute("aria-selected", "true")  # never advances by itself
    page.get_by_role("tab", name="Interview practice").click()
    expect(page.get_by_text("Correct.")).to_be_visible(timeout=2000)
    ctx.close()

"""Selenium and Playwright challenges that run for real: the learner's pytest file drives headless Chromium
against a practice site served inside the sandbox (see ``browser.py``).

Scoring works like the pytest challenges: the tests must pass against the correct site, then each version of
the site with one planted bug is a hidden case, caught when at least one test fails. Each site answers after a
short delay, like a real server, so tests that don't wait properly fail even on the correct site.
"""
from .browser import pages_module
from .catalog import PytestChallenge


def _variants(site: dict[str, str], bugs: list[tuple[str, str, str, str]]) -> list[tuple[str, str]]:
    """Planted bugs as (what changed, path, original text, replacement): each must change the page exactly once."""
    out = []
    for note, path, old, new in bugs:
        assert site[path].count(old) == 1, (note, old)
        out.append((note, pages_module({**site, path: site[path].replace(old, new)})))
    return out


STYLE = """<style>
body{font-family:system-ui,sans-serif;max-width:640px;margin:32px auto;padding:0 16px;color:#111}
label{display:block;margin:10px 0}input{display:block;padding:6px;margin-top:4px;width:260px}
button{padding:6px 14px;margin-top:8px}[hidden]{display:none!important}
table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #ddd;padding:6px;text-align:left}
th[data-sort]{cursor:pointer;text-decoration:underline}.spinner{color:#666}
</style>"""

# ───────────────────────────── Selenium: login page object ─────────────────────────────

LOGIN_SITE = {"/login": """<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sign in · ShopLite</title>""" + STYLE + """</head>
<body><main>
<h1>Sign in</h1>
<form id="login" novalidate>
  <label>Email <input id="email" type="email" autocomplete="username"></label>
  <label>Password <input id="password" type="password" autocomplete="current-password"></label>
  <button type="submit" data-test="login-submit">Sign in</button>
  <p role="alert" id="error" hidden></p>
</form>
<h2 data-test="welcome" hidden></h2>
</main>
<script>
const USERS = {"ada@example.test": {password: "Correct-Horse-1", name: "Ada"}};
const form = document.getElementById("login");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const error = document.getElementById("error");
  const button = form.querySelector("button");
  error.hidden = true;
  button.disabled = true;
  setTimeout(() => {  // the server answers after a moment
    button.disabled = false;
    const user = USERS[email];
    if (user && user.password === password) {
      form.hidden = true;
      const welcome = document.querySelector('[data-test="welcome"]');
      welcome.textContent = "Welcome back, " + user.name;
      welcome.hidden = false;
    } else {
      error.textContent = "Email or password is incorrect";
      error.hidden = false;
    }
  }, 400);
});
</script></body></html>
"""}

SELENIUM_LOGIN = PytestChallenge(
    slug="selenium-login-page-object", title="Login test with a page object", category="selenium", difficulty="Beginner",
    xp=40, min_tests=2, lab="browser", allow=["selenium"], module="pages",
    summary="Write Selenium login tests that keep locators and actions in a page object. Runs in a real browser.",
    statement="""The login page at `http://shop.example.test/login` has:

* an email field with id `email` and a password field with id `password`
* a submit button with `data-test="login-submit"`
* after a successful login, a heading with `data-test="welcome"` reading `Welcome back, Ada`
* after a failed login, an element with `role="alert"` containing the error text

The page checks the password with the server, so results appear **after a short delay**.

Write a `LoginPage` page object with `open()`, `login(email, password)`, `welcome_text()` and `error_text()`,
and at least two tests:

1. A valid login (`ada@example.test` / `Correct-Horse-1`) shows `Welcome back, Ada`.
2. A wrong password shows `Email or password is incorrect`.

Use the `driver` fixture (a headless Chrome, already set up) and the `base_url` fixture
(`http://shop.example.test`). Wait for elements explicitly with `WebDriverWait`; don't use `time.sleep`.

**How it's scored:** Run checks your tests pass against the real page. Submit also runs them against versions
of the page with a planted bug. Each bug your tests catch (at least one test fails) counts.""",
    reference=pages_module(LOGIN_SITE),
    mutants=_variants(LOGIN_SITE, [
        ("Any password was accepted", "/login", "if (user && user.password === password) {", "if (user) {"),
        ("The error message had the wrong text", "/login", '"Email or password is incorrect"', '"Something went wrong"'),
        ("The welcome heading showed the email instead of the name", "/login", '"Welcome back, " + user.name', '"Welcome back, " + email'),
        ("The correct password was rejected", "/login", "user.password === password)", "user.password === password.toLowerCase())"),
        ("The error message never appeared", "/login", "error.hidden = false;", "error.hidden = true;"),
    ]),
    starter='''from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


class LoginPage:
    EMAIL = (By.ID, "email")
    # TODO: the other locators

    def __init__(self, driver, base_url):
        self.driver = driver
        self.url = base_url + "/login"
        self.wait = WebDriverWait(driver, 10)

    # TODO: open(), login(email, password), welcome_text(), error_text()


def test_valid_login(driver, base_url):
    ...


def test_wrong_password_shows_error(driver, base_url):
    ...
''',
    model_tests='''from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


class LoginPage:
    EMAIL = (By.ID, "email")
    PASSWORD = (By.ID, "password")
    SUBMIT = (By.CSS_SELECTOR, '[data-test="login-submit"]')
    WELCOME = (By.CSS_SELECTOR, '[data-test="welcome"]')
    ERROR = (By.CSS_SELECTOR, '[role="alert"]')

    def __init__(self, driver, base_url):
        self.driver = driver
        self.url = base_url + "/login"
        self.wait = WebDriverWait(driver, 5)

    def open(self):
        self.driver.get(self.url)
        self.wait.until(EC.visibility_of_element_located(self.EMAIL))
        return self

    def login(self, email, password):
        self.driver.find_element(*self.EMAIL).send_keys(email)
        self.driver.find_element(*self.PASSWORD).send_keys(password)
        self.wait.until(EC.element_to_be_clickable(self.SUBMIT)).click()
        return self

    def welcome_text(self):
        return self.wait.until(EC.visibility_of_element_located(self.WELCOME)).text

    def error_text(self):
        return self.wait.until(EC.visibility_of_element_located(self.ERROR)).text


def test_valid_login(driver, base_url):
    page = LoginPage(driver, base_url).open().login("ada@example.test", "Correct-Horse-1")
    assert page.welcome_text() == "Welcome back, Ada"


def test_wrong_password_shows_error(driver, base_url):
    page = LoginPage(driver, base_url).open().login("ada@example.test", "wrong")
    assert page.error_text() == "Email or password is incorrect"
''',
)

# ───────────────────────────── Selenium: sorted table ─────────────────────────────

ORDERS_SITE = {"/orders": """<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Orders · ShopLite</title>""" + STYLE + """</head>
<body><main>
<h1>Orders</h1>
<p class="spinner" role="status">Loading orders…</p>
<table id="orders">
  <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th data-sort="total">Total</th><th>Status</th></tr></thead>
  <tbody></tbody>
</table>
</main>
<script>
const ORDERS = [
  ["QA-100231", "Grace Hopper", "2026-11-02", 89.99, "Shipped"],
  ["QA-100232", "Alan Turing", "2026-11-03", 1204.50, "Paid"],
  ["QA-100233", "Ada Lovelace", "2026-11-03", 12.00, "Refunded"],
  ["QA-100234", "Katherine Johnson", "2026-11-04", 450.00, "Shipped"],
  ["QA-100235", "Margaret Hamilton", "2026-11-05", 230.10, "Paid"],
  ["QA-100236", "Tim Berners-Lee", "2026-11-06", 9.50, "Cancelled"],
  ["QA-100237", "Barbara Liskov", "2026-11-07", 1050.00, "Paid"],
];
const money = (n) => "£" + n.toLocaleString("en-GB", {minimumFractionDigits: 2, maximumFractionDigits: 2});
const spinner = document.querySelector(".spinner");
const body = document.querySelector("#orders tbody");
let rows = ORDERS.slice();

function render() {
  body.innerHTML = rows.map((o) => "<tr><td>" + o[0] + "</td><td>" + o[1] + "</td><td>" + o[2] + "</td><td>" + money(o[3]) + "</td><td>" + o[4] + "</td></tr>").join("");
}

function load(after) {  // the server answers after a moment
  spinner.hidden = false;
  body.innerHTML = "";
  setTimeout(() => { after(); render(); spinner.hidden = true; }, 350);
}

function sortByTotal() {
  const amount = (o) => o[3];
  rows = rows.slice().sort((a, b) => amount(b) - amount(a));
}

document.querySelector('th[data-sort="total"]').addEventListener("click", () => load(sortByTotal));
load(() => {});
</script></body></html>
"""}

SELENIUM_TABLE = PytestChallenge(
    slug="selenium-read-a-table", title="Check a sorted results table", category="selenium", difficulty="Intermediate",
    xp=50, min_tests=1, lab="browser", allow=["selenium"], module="pages",
    summary="Sort a table that loads after a spinner, and check every row is in order. Runs in a real browser.",
    statement="""The orders page at `http://shop.example.test/orders` shows a table with `id="orders"`.

* Rows load from the server: while loading, a `.spinner` is visible and the table body is empty.
* Clicking the header `th[data-sort="total"]` reloads the rows sorted by total, **highest first**
  (the spinner shows again while it loads).
* Column 4 holds the total, as text like `£1,204.50`. Don't hard-code how many rows there are.

Write a test that sorts by total and checks every row's total is less than or equal to the one above it.
If not, fail with a message naming the first row that's out of order.

Use the `driver` and `base_url` fixtures, and wait for the spinner to disappear rather than sleeping.

**How it's scored:** your test must pass on the real page; Submit also runs it against versions with a
planted sorting bug, and each one it catches counts.""",
    reference=pages_module(ORDERS_SITE),
    mutants=_variants(ORDERS_SITE, [
        ("Totals were sorted lowest first", "/orders", "amount(b) - amount(a)", "amount(a) - amount(b)"),
        ("Totals were sorted as text, not numbers", "/orders", "rows.slice().sort((a, b) => amount(b) - amount(a));",
         "rows.slice().sort((a, b) => money(amount(b)).localeCompare(money(amount(a))));"),
        ("The thousands separator broke the sort", "/orders", "const amount = (o) => o[3];",
         "const amount = (o) => parseFloat(money(o[3]).slice(1));"),
        ("The last row was left out of the sort", "/orders", "rows = rows.slice().sort((a, b) => amount(b) - amount(a));",
         "rows = rows.slice(0, -1).sort((a, b) => amount(b) - amount(a)).concat(rows.slice(-1));"),
        ("Clicking the header didn't sort at all", "/orders", "load(sortByTotal)", "load(() => {})"),
    ]),
    starter='''from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


def money(text: str) -> float:
    ...


def test_orders_sorted_by_total(driver, base_url):
    driver.get(base_url + "/orders")
    ...
''',
    model_tests='''from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

SPINNER = (By.CSS_SELECTOR, ".spinner")


def money(text: str) -> float:
    return float(text.replace("£", "").replace(",", "").strip())


def test_orders_sorted_by_total(driver, base_url):
    wait = WebDriverWait(driver, 5)
    driver.get(base_url + "/orders")
    wait.until(EC.invisibility_of_element_located(SPINNER))
    driver.find_element(By.CSS_SELECTOR, 'th[data-sort="total"]').click()
    wait.until(EC.invisibility_of_element_located(SPINNER))
    totals = [money(c.text) for c in driver.find_elements(By.CSS_SELECTOR, "#orders tbody tr td:nth-child(4)")]
    assert totals, "the table has no rows"
    for i in range(1, len(totals)):
        assert totals[i] <= totals[i - 1], f"row {i + 1} ({totals[i]}) is larger than row {i} ({totals[i - 1]})"
''',
)

# ───────────────────────────── Playwright: checkout ─────────────────────────────

SHOP_SITE = {"/": """<!doctype html><html lang="en"><head><meta charset="utf-8"><title>ShopLite</title>""" + STYLE + """</head>
<body>
<header><a href="#/" >ShopLite</a> · <a href="#/basket" aria-label="Basket">Basket (<span data-testid="basket-count">0</span>)</a></header>
<main id="view"></main>
<script>
const PRODUCTS = [
  {id: "mug-1", name: "Travel mug", price: 12.00},
  {id: "lid-2", name: "Travel mug lid", price: 3.50},
  {id: "bottle-3", name: "Steel water bottle", price: 18.00},
  {id: "flask-4", name: "Vacuum flask", price: 24.00},
];
let basket = [];
const view = document.getElementById("view");
const badge = document.querySelector('[data-testid="basket-count"]');
const later = (fn) => setTimeout(fn, 300);  // the server answers after a moment
const price = (n) => "£" + n.toFixed(2);

function home(query) {
  const results = query ? PRODUCTS.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())) : [];
  view.innerHTML = '<form id="search" role="search"><label for="q">Search products</label><input id="q" type="search" value="' + (query || "") + '"></form>' +
    (query ? "<h2>Results</h2><ul>" + results.map((p) => '<li><a href="#/product/' + p.id + '">' + p.name + "</a> " + price(p.price) + "</li>").join("") + "</ul>" : "");
  document.getElementById("search").addEventListener("submit", (e) => {
    e.preventDefault();
    location.hash = "#/search/" + encodeURIComponent(document.getElementById("q").value);
  });
}

function product(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  view.innerHTML = "<h1>" + p.name + "</h1><p>" + price(p.price) + "</p><button>Add to basket</button>";
  view.querySelector("button").addEventListener("click", () => later(() => {
    basket.push(p);
    badge.textContent = String(basket.length);
  }));
}

function basketView() {
  view.innerHTML = "<h1>Basket</h1><ul>" + basket.map((p) => "<li>" + p.name + " " + price(p.price) + "</li>").join("") + "</ul>" +
    '<button id="checkout">Checkout</button>';
  document.getElementById("checkout").addEventListener("click", checkout);
}

function checkout() {
  view.innerHTML = '<h1>Checkout</h1><form id="pay" novalidate>' +
    '<label>Full name <input name="name" autocomplete="name"></label>' +
    '<label>Email <input name="email" type="email" autocomplete="email"></label>' +
    '<label>Postcode <input name="postcode" autocomplete="postal-code"></label>' +
    '<p role="alert" id="problem" hidden></p><button type="submit">Place order</button></form>';
  document.getElementById("pay").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const problem = document.getElementById("problem");
    const postcodeOk = /^[A-Z]{1,2}[0-9][A-Z0-9]? ?[0-9][A-Z]{2}$/i.test(f.postcode.value.trim());
    if (!f.name.value.trim() || !f.email.value.includes("@") || !postcodeOk) {
      problem.textContent = "Please check your details";
      problem.hidden = false;
      return;
    }
    later(() => {
      const number = "QA-" + String(Math.floor(100000 + Math.random() * 900000));
      view.innerHTML = "<h1>Order confirmed</h1><p>Your order number is " + number + ".</p>";
      basket = [];
      badge.textContent = "0";
    });
  });
}

function route() {
  const h = location.hash;
  if (h.startsWith("#/product/")) product(h.slice(10));
  else if (h === "#/basket") basketView();
  else if (h.startsWith("#/search/")) home(decodeURIComponent(h.slice(9)));
  else home("");
}
window.addEventListener("hashchange", route);
route();
</script></body></html>
"""}

PLAYWRIGHT_CHECKOUT = PytestChallenge(
    slug="playwright-checkout-flow", title="Checkout flow with Playwright", category="playwright", difficulty="Intermediate",
    xp=50, min_tests=1, lab="browser", allow=["playwright"], module="pages",
    summary="Drive a checkout end to end with Playwright locators and web-first assertions. Runs in a real browser.",
    statement="""Using Playwright for Python with pytest (the `page` fixture), test the shop at `http://shop.example.test`:

1. Search for `travel mug` with the search box (label `Search products`) and press Enter.
2. Open the first result. Its heading must read `Travel mug`. Click the button named `Add to basket`.
3. The basket badge (`data-testid="basket-count"`) must show `1`.
4. Open the basket (the link named `Basket`), click `Checkout`, fill the fields labelled `Full name`, `Email` and
   `Postcode` (use the postcode `EC1A 1BB`), and click `Place order`.
5. The page must show a heading `Order confirmed` and an order number: `QA-` followed by exactly 6 digits.

Use role, label and test-id locators, and `expect` assertions. The shop answers after a short delay, and
`expect` waits for you, so you don't need manual waits.

**How it's scored:** your test must pass on the real shop; Submit also runs it against versions with a planted
bug, and each one it catches counts.""",
    reference=pages_module(SHOP_SITE),
    mutants=_variants(SHOP_SITE, [
        ("The basket badge didn't update", "/", "badge.textContent = String(basket.length);", "badge.textContent = String(basket.length - 1);"),
        ("One item was counted twice", "/", "basket.push(p);", "basket.push(p, p);"),
        ("Search ignored the query and listed everything", "/", "const results = query ? PRODUCTS.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())) : [];",
         "const results = query ? PRODUCTS.slice().reverse() : [];"),
        ("Postcodes with a space were rejected", "/", "[0-9][A-Z0-9]? ?[0-9][A-Z]{2}", "[0-9][A-Z0-9]?[0-9][A-Z]{2}"),
        ("The order number had only 5 digits", "/", "Math.floor(100000 + Math.random() * 900000)", "Math.floor(10000 + Math.random() * 90000)"),
        ("The confirmation heading had the wrong text", "/", "<h1>Order confirmed</h1>", "<h1>Thanks for shopping</h1>"),
    ]),
    starter='''import re

from playwright.sync_api import Page, expect


def test_checkout(page: Page, base_url):
    page.goto(base_url)
    ...
''',
    model_tests='''import re

from playwright.sync_api import Page, expect


def test_checkout(page: Page, base_url):
    page.goto(base_url)
    search = page.get_by_label("Search products")
    search.fill("travel mug")
    search.press("Enter")
    page.get_by_role("listitem").first.get_by_role("link").click()
    expect(page.get_by_role("heading", level=1)).to_have_text("Travel mug")
    page.get_by_role("button", name="Add to basket").click()
    expect(page.get_by_test_id("basket-count")).to_have_text("1")

    page.get_by_role("link", name="Basket").click()
    page.get_by_role("button", name="Checkout").click()
    page.get_by_label("Full name").fill("Ada Lovelace")
    page.get_by_label("Email").fill("ada@example.test")
    page.get_by_label("Postcode").fill("EC1A 1BB")
    page.get_by_role("button", name="Place order").click()

    expect(page.get_by_role("heading", name="Order confirmed")).to_be_visible()
    expect(page.get_by_text(re.compile(r"QA-\\d{6}\\."))).to_be_visible()
''',
)

ALL = [SELENIUM_LOGIN, SELENIUM_TABLE, PLAYWRIGHT_CHECKOUT]

"""Challenges that need a real browser or device. Not executable until the execution service has one:
the page says so, offers the editor, and lets the learner compare with a model answer."""
from .catalog import ReferenceChallenge

NO_BROWSER = "Running this needs a real browser inside the sandbox, which isn't available yet. Write your answer, then compare it with the model answer."
NO_DEVICE = "Running this needs an Android emulator or iOS simulator inside the sandbox, which isn't available yet. Write your answer, then compare it with the model answer."

SELENIUM_LOGIN = ReferenceChallenge(
    slug="selenium-login-page-object", title="Login test with a page object", category="selenium", difficulty="Beginner",
    summary="Write a Selenium login test that keeps locators and actions in a page object.",
    statement="""The login page at `https://shop.example.test/login` has:

* an email field with id `email`, a password field with id `password`
* a submit button with `data-test="login-submit"`
* after a successful login, a heading with `data-test="welcome"` reading `Welcome back, Ada`
* after a failed login, an element with `role="alert"` containing the error text

Write a `LoginPage` page object with `open()`, `login(email, password)`, `welcome_text()` and `error_text()`,
and two pytest tests: one valid login (`ada@example.test` / `Correct-Horse-1`) and one wrong password
(the alert must say `Email or password is incorrect`). Wait for elements explicitly; don't use `sleep`.""",
    languages=["python", "java"],
    starter={"python": '''import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


class LoginPage:
    URL = "https://shop.example.test/login"

    def __init__(self, driver):
        self.driver = driver
        self.wait = WebDriverWait(driver, 10)

    # TODO: open(), login(email, password), welcome_text(), error_text()


@pytest.fixture
def driver():
    d = webdriver.Chrome()
    yield d
    d.quit()


def test_valid_login(driver):
    ...


def test_wrong_password_shows_error(driver):
    ...
''', "java": '''import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.*;
import java.time.Duration;

class LoginPage {
    // TODO: locators, open(), login(email, password), welcomeText(), errorText()
}

class LoginTest {
    WebDriver driver;

    @BeforeEach void start() { driver = new ChromeDriver(); }
    @AfterEach void stop() { driver.quit(); }

    @Test void validLogin() { }
    @Test void wrongPasswordShowsError() { }
}
'''},
    solution={"python": '''import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


class LoginPage:
    URL = "https://shop.example.test/login"
    EMAIL = (By.ID, "email")
    PASSWORD = (By.ID, "password")
    SUBMIT = (By.CSS_SELECTOR, '[data-test="login-submit"]')
    WELCOME = (By.CSS_SELECTOR, '[data-test="welcome"]')
    ERROR = (By.CSS_SELECTOR, '[role="alert"]')

    def __init__(self, driver):
        self.driver = driver
        self.wait = WebDriverWait(driver, 10)

    def open(self):
        self.driver.get(self.URL)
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


@pytest.fixture
def driver():
    d = webdriver.Chrome()
    yield d
    d.quit()


def test_valid_login(driver):
    page = LoginPage(driver).open().login("ada@example.test", "Correct-Horse-1")
    assert page.welcome_text() == "Welcome back, Ada"


def test_wrong_password_shows_error(driver):
    page = LoginPage(driver).open().login("ada@example.test", "wrong")
    assert "Email or password is incorrect" in page.error_text()
''', "java": '''import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.*;
import java.time.Duration;
import static org.junit.jupiter.api.Assertions.*;

class LoginPage {
    static final String URL = "https://shop.example.test/login";
    final By email = By.id("email"), password = By.id("password");
    final By submit = By.cssSelector("[data-test='login-submit']");
    final By welcome = By.cssSelector("[data-test='welcome']"), error = By.cssSelector("[role='alert']");
    final WebDriver driver;
    final WebDriverWait wait;

    LoginPage(WebDriver driver) { this.driver = driver; this.wait = new WebDriverWait(driver, Duration.ofSeconds(10)); }

    LoginPage open() { driver.get(URL); wait.until(ExpectedConditions.visibilityOfElementLocated(email)); return this; }

    LoginPage login(String user, String pass) {
        driver.findElement(email).sendKeys(user);
        driver.findElement(password).sendKeys(pass);
        wait.until(ExpectedConditions.elementToBeClickable(submit)).click();
        return this;
    }

    String welcomeText() { return wait.until(ExpectedConditions.visibilityOfElementLocated(welcome)).getText(); }
    String errorText() { return wait.until(ExpectedConditions.visibilityOfElementLocated(error)).getText(); }
}

class LoginTest {
    WebDriver driver;

    @BeforeEach void start() { driver = new ChromeDriver(); }
    @AfterEach void stop() { driver.quit(); }

    @Test void validLogin() {
        assertEquals("Welcome back, Ada", new LoginPage(driver).open().login("ada@example.test", "Correct-Horse-1").welcomeText());
    }

    @Test void wrongPasswordShowsError() {
        assertTrue(new LoginPage(driver).open().login("ada@example.test", "wrong").errorText().contains("Email or password is incorrect"));
    }
}
'''},
    reason=NO_BROWSER,
)

SELENIUM_TABLE = ReferenceChallenge(
    slug="selenium-read-a-table", title="Check a sorted results table", category="selenium", difficulty="Intermediate",
    summary="Read a dynamic table and assert it's sorted, without hard-coding row counts.",
    statement="""The orders page at `https://shop.example.test/orders` shows a table with `id="orders"`.
Clicking the header `th[data-sort="total"]` sorts by total, descending. Rows load after a spinner
(`.spinner`) disappears; the number of rows varies.

Write a Python test that sorts by total and checks every row's total (column 4, text like `£1,204.50`)
is less than or equal to the one above it. Fail with a message naming the first out-of-order row.""",
    languages=["python"],
    starter={"python": '''from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


def money(text: str) -> float:
    ...


def test_orders_sorted_by_total(driver):
    ...
'''},
    solution={"python": '''from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


def money(text: str) -> float:
    return float(text.replace("£", "").replace(",", "").strip())


def test_orders_sorted_by_total(driver):
    wait = WebDriverWait(driver, 10)
    driver.get("https://shop.example.test/orders")
    wait.until(EC.invisibility_of_element_located((By.CSS_SELECTOR, ".spinner")))
    driver.find_element(By.CSS_SELECTOR, 'th[data-sort="total"]').click()
    wait.until(EC.invisibility_of_element_located((By.CSS_SELECTOR, ".spinner")))
    cells = driver.find_elements(By.CSS_SELECTOR, "#orders tbody tr td:nth-child(4)")
    totals = [money(c.text) for c in cells]
    assert totals, "the table has no rows"
    for i in range(1, len(totals)):
        assert totals[i] <= totals[i - 1], f"row {i + 1} ({totals[i]}) is larger than row {i} ({totals[i - 1]})"
'''},
    reason=NO_BROWSER,
)

PLAYWRIGHT_CHECKOUT = ReferenceChallenge(
    slug="playwright-checkout-flow", title="Checkout flow with Playwright", category="playwright", difficulty="Intermediate",
    summary="Drive a checkout end to end with Playwright's locators and web-first assertions.",
    statement="""Using Playwright for Python with pytest (`page` fixture), test the shop at `https://shop.example.test`:

1. Search for `travel mug` with the search box (label `Search products`) and press Enter.
2. Open the first result and click the button named `Add to basket`.
3. The basket badge (`data-testid="basket-count"`) must show `1`.
4. Go to the basket, click `Checkout`, fill the fields labelled `Full name`, `Email` and `Postcode`,
   and click `Place order`.
5. The page must show a heading `Order confirmed` and an order number matching `QA-` followed by 6 digits.

Use role, label and test-id locators, and `expect` assertions (no manual waits).""",
    languages=["python"],
    starter={"python": '''import re
from playwright.sync_api import Page, expect


def test_checkout(page: Page):
    page.goto("https://shop.example.test")
    ...
'''},
    solution={"python": '''import re
from playwright.sync_api import Page, expect


def test_checkout(page: Page):
    page.goto("https://shop.example.test")
    search = page.get_by_label("Search products")
    search.fill("travel mug")
    search.press("Enter")
    page.get_by_role("listitem").first.get_by_role("link").click()
    page.get_by_role("button", name="Add to basket").click()
    expect(page.get_by_test_id("basket-count")).to_have_text("1")

    page.get_by_test_id("basket-count").click()
    page.get_by_role("button", name="Checkout").click()
    page.get_by_label("Full name").fill("Ada Lovelace")
    page.get_by_label("Email").fill("ada@example.test")
    page.get_by_label("Postcode").fill("EC1A 1BB")
    page.get_by_role("button", name="Place order").click()

    expect(page.get_by_role("heading", name="Order confirmed")).to_be_visible()
    expect(page.get_by_text(re.compile(r"QA-\\d{6}"))).to_be_visible()
'''},
    reason=NO_BROWSER,
)

APPIUM_LOGIN = ReferenceChallenge(
    slug="appium-android-login", title="Android login with Appium", category="appium", difficulty="Intermediate",
    summary="Start an Android session with UiAutomator2 and test a login screen by accessibility id.",
    statement="""An Android app (`com.example.shop`, launch activity `.MainActivity`) has a login screen with
accessibility ids `email-input`, `password-input`, `login-button`, and after logging in a text view with
accessibility id `greeting` showing `Hi, Ada`.

Using the Appium Python client (version 3+) against a server at `http://127.0.0.1:4723`, write a pytest
fixture that starts a UiAutomator2 session (and always quits it), and a test that logs in as
`ada@example.test` / `Correct-Horse-1` and checks the greeting. Use explicit waits.""",
    languages=["python"],
    starter={"python": '''import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


@pytest.fixture
def driver():
    ...


def test_login(driver):
    ...
'''},
    solution={"python": '''import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app_package = "com.example.shop"
    options.app_activity = ".MainActivity"
    options.no_reset = False
    d = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield d
    d.quit()


def by_id(value):
    return (AppiumBy.ACCESSIBILITY_ID, value)


def test_login(driver):
    wait = WebDriverWait(driver, 15)
    wait.until(EC.visibility_of_element_located(by_id("email-input"))).send_keys("ada@example.test")
    driver.find_element(*by_id("password-input")).send_keys("Correct-Horse-1")
    driver.find_element(*by_id("login-button")).click()
    greeting = wait.until(EC.visibility_of_element_located(by_id("greeting")))
    assert greeting.text == "Hi, Ada"
'''},
    reason=NO_DEVICE,
)

# Selenium and Playwright challenges now run for real (browser_challenges.py); these model answers are kept for reference.
ALL = [APPIUM_LOGIN]

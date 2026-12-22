import type { PlaygroundElement } from "./types";

export const formsDom: PlaygroundElement[] = [
  {
    slug: "form", title: "Form with validation", group: "Forms & tables",
    summary: "A registration form with required fields, format rules and error messages.",
    tasks: ["Submit the empty form and check every error message", "Enter a password without a digit and read its error", "Fill everything correctly and register", "Reset the form and check the errors are gone"],
    tips: ["Test the unhappy paths too: each rule should have its own error, next to its field.", "Errors linked with aria-describedby tell you which field they belong to.", "After a fix, assert the error is gone, not just that the success message shows."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_form_validation(page: Page):
    page.goto("/lab/web/playground/form")
    page.click("#reg-submit")
    expect(page.locator("#name-error")).to_have_text("Name is required")
    expect(page.locator("#terms-error")).to_have_text("You must accept the terms")

    page.fill("#reg-name", "Grace Hopper")
    page.fill("#reg-email", "grace@example.com")
    page.fill("#reg-password", "Cobol1959")
    page.fill("#reg-confirm", "Cobol1959")
    page.select_option("#reg-role", "SDET")
    page.check("#reg-terms")
    page.click("#reg-submit")
    expect(page.locator("#reg-result")).to_have_text("Registered Grace Hopper as SDET")
    expect(page.locator("#name-error")).to_be_empty()
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("form validation", async ({ page }) => {
  await page.goto("/lab/web/playground/form");
  await page.click("#reg-submit");
  await expect(page.locator("#name-error")).toHaveText("Name is required");
  await expect(page.locator("#terms-error")).toHaveText("You must accept the terms");

  await page.fill("#reg-name", "Grace Hopper");
  await page.fill("#reg-email", "grace@example.com");
  await page.fill("#reg-password", "Cobol1959");
  await page.fill("#reg-confirm", "Cobol1959");
  await page.selectOption("#reg-role", "SDET");
  await page.check("#reg-terms");
  await page.click("#reg-submit");
  await expect(page.locator("#reg-result")).toHaveText("Registered Grace Hopper as SDET");
  await expect(page.locator("#name-error")).toBeEmpty();
});
`,
      sel_py: `from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select

BASE_URL = "http://localhost:3000"


def test_form_validation(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/form")
    driver.find_element(By.ID, "reg-submit").click()
    assert driver.find_element(By.ID, "name-error").text == "Name is required"
    assert driver.find_element(By.ID, "terms-error").text == "You must accept the terms"

    driver.find_element(By.ID, "reg-name").send_keys("Grace Hopper")
    driver.find_element(By.ID, "reg-email").send_keys("grace@example.com")
    driver.find_element(By.ID, "reg-password").send_keys("Cobol1959")
    driver.find_element(By.ID, "reg-confirm").send_keys("Cobol1959")
    Select(driver.find_element(By.ID, "reg-role")).select_by_visible_text("SDET")
    driver.find_element(By.ID, "reg-terms").click()
    driver.find_element(By.ID, "reg-submit").click()
    assert driver.find_element(By.ID, "reg-result").text == "Registered Grace Hopper as SDET"
    assert driver.find_element(By.ID, "name-error").text == ""
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.Select;
import static org.junit.jupiter.api.Assertions.*;

class FormTest extends PlaygroundTest {
    @Test
    void formValidation() {
        driver.get(BASE_URL + "/lab/web/playground/form");
        driver.findElement(By.id("reg-submit")).click();
        assertEquals("Name is required", driver.findElement(By.id("name-error")).getText());
        assertEquals("You must accept the terms", driver.findElement(By.id("terms-error")).getText());

        driver.findElement(By.id("reg-name")).sendKeys("Grace Hopper");
        driver.findElement(By.id("reg-email")).sendKeys("grace@example.com");
        driver.findElement(By.id("reg-password")).sendKeys("Cobol1959");
        driver.findElement(By.id("reg-confirm")).sendKeys("Cobol1959");
        new Select(driver.findElement(By.id("reg-role"))).selectByVisibleText("SDET");
        driver.findElement(By.id("reg-terms")).click();
        driver.findElement(By.id("reg-submit")).click();
        assertEquals("Registered Grace Hopper as SDET", driver.findElement(By.id("reg-result")).getText());
        assertEquals("", driver.findElement(By.id("name-error")).getText());
    }
}
`,
    },
  },
  {
    slug: "web-table", title: "Web table", group: "Forms & tables",
    summary: "A searchable, sortable, paginated table of test runs.",
    tasks: ["Read the duration of TC-03", "Search for “checkout” and count the rows", "Sort by duration, longest first, and read the top row", "Page through all three pages", "Count the failed runs across every page"],
    tips: ["Find a row by something unique in it (here data-id), then read cells by column position.", "Paginated tables only show one page: to check every row, read each page.", "After sorting, check the order of a whole column, not just the first row."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_web_table(page: Page):
    page.goto("/lab/web/playground/web-table")
    duration = page.locator("tr[data-id='TC-03'] td").nth(4)
    expect(duration).to_have_text("1320")

    page.fill("#table-search", "checkout")
    expect(page.locator("#row-count")).to_have_text("2 results")
    page.fill("#table-search", "")

    page.click("[data-sort=duration]")
    page.click("[data-sort=duration]")  # second click: longest first
    expect(page.locator("#runs-table tbody tr").first).to_have_attribute("data-id", "TC-07")

    failed = 0
    while True:
        failed += page.locator("#runs-table tbody td", has_text="Failed").count()
        if page.locator("#page-next").is_disabled():
            break
        page.click("#page-next")
    assert failed == 3
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("web table", async ({ page }) => {
  await page.goto("/lab/web/playground/web-table");
  await expect(page.locator("tr[data-id='TC-03'] td").nth(4)).toHaveText("1320");

  await page.fill("#table-search", "checkout");
  await expect(page.locator("#row-count")).toHaveText("2 results");
  await page.fill("#table-search", "");

  await page.click("[data-sort=duration]");
  await page.click("[data-sort=duration]"); // second click: longest first
  await expect(page.locator("#runs-table tbody tr").first()).toHaveAttribute("data-id", "TC-07");

  let failed = 0;
  while (true) {
    failed += await page.locator("#runs-table tbody td", { hasText: "Failed" }).count();
    if (await page.locator("#page-next").isDisabled()) break;
    await page.click("#page-next");
  }
  expect(failed).toBe(3);
});
`,
      sel_py: `from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_web_table(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/web-table")
    cells = driver.find_elements(By.CSS_SELECTOR, "tr[data-id='TC-03'] td")
    assert cells[4].text == "1320"

    search = driver.find_element(By.ID, "table-search")
    search.send_keys("checkout")
    assert driver.find_element(By.ID, "row-count").text == "2 results"
    driver.refresh()  # simplest way back to the full table

    driver.find_element(By.CSS_SELECTOR, "[data-sort=duration]").click()
    driver.find_element(By.CSS_SELECTOR, "[data-sort=duration]").click()
    first = driver.find_element(By.CSS_SELECTOR, "#runs-table tbody tr")
    assert first.get_attribute("data-id") == "TC-07"

    failed = 0
    while True:
        statuses = driver.find_elements(By.CSS_SELECTOR, "#runs-table tbody td:nth-child(4)")
        failed += sum(1 for s in statuses if s.text == "Failed")
        next_page = driver.find_element(By.ID, "page-next")
        if not next_page.is_enabled():
            break
        next_page.click()
    assert failed == 3
`,
      sel_java: `import java.util.List;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import static org.junit.jupiter.api.Assertions.*;

class WebTableTest extends PlaygroundTest {
    @Test
    void webTable() {
        driver.get(BASE_URL + "/lab/web/playground/web-table");
        List<WebElement> cells = driver.findElements(By.cssSelector("tr[data-id='TC-03'] td"));
        assertEquals("1320", cells.get(4).getText());

        driver.findElement(By.id("table-search")).sendKeys("checkout");
        assertEquals("2 results", driver.findElement(By.id("row-count")).getText());
        driver.navigate().refresh();

        driver.findElement(By.cssSelector("[data-sort=duration]")).click();
        driver.findElement(By.cssSelector("[data-sort=duration]")).click();
        assertEquals("TC-07", driver.findElement(By.cssSelector("#runs-table tbody tr")).getDomAttribute("data-id"));

        int failed = 0;
        while (true) {
            for (WebElement s : driver.findElements(By.cssSelector("#runs-table tbody td:nth-child(4)"))) {
                if (s.getText().equals("Failed")) failed++;
            }
            WebElement next = driver.findElement(By.id("page-next"));
            if (!next.isEnabled()) break;
            next.click();
        }
        assertEquals(3, failed);
    }
}
`,
    },
  },
  {
    slug: "iframes", title: "iFrames", group: "Frames, windows & DOM",
    summary: "Work with a form inside an iframe, and read text two frames deep.",
    tasks: ["Type a name in the framed form and click Say hi", "Read the greeting inside the frame", "Read the text in the inner frame of the nested pair", "Come back to the main page and read something there"],
    tips: ["An iframe is a separate document: locators on the main page can't see inside it.", "Selenium switches into a frame and must switch back out (default_content). Playwright scopes a locator with frame_locator instead.", "Nested frames: switch into each level in turn."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_iframes(page: Page):
    page.goto("/lab/web/playground/iframes")
    frame = page.frame_locator("#frame-simple")
    frame.locator("#frame-input").fill("Ada")
    frame.locator("#frame-button").click()
    expect(frame.locator("#frame-output")).to_have_text("Hi Ada, from inside the frame")

    inner = page.frame_locator("#frame-outer").frame_locator("#frame-inner")
    expect(inner.locator("#inner-text")).to_have_text("Deep inside the inner frame")
    expect(page.locator("h1")).to_have_text("iFrames")  # the main page is still reachable
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("iframes", async ({ page }) => {
  await page.goto("/lab/web/playground/iframes");
  const frame = page.frameLocator("#frame-simple");
  await frame.locator("#frame-input").fill("Ada");
  await frame.locator("#frame-button").click();
  await expect(frame.locator("#frame-output")).toHaveText("Hi Ada, from inside the frame");

  const inner = page.frameLocator("#frame-outer").frameLocator("#frame-inner");
  await expect(inner.locator("#inner-text")).toHaveText("Deep inside the inner frame");
  await expect(page.locator("h1")).toHaveText("iFrames"); // the main page is still reachable
});
`,
      sel_py: `from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = "http://localhost:3000"


def test_iframes(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/iframes")
    wait = WebDriverWait(driver, 5)
    wait.until(EC.frame_to_be_available_and_switch_to_it((By.ID, "frame-simple")))
    driver.find_element(By.ID, "frame-input").send_keys("Ada")
    driver.find_element(By.ID, "frame-button").click()
    assert driver.find_element(By.ID, "frame-output").text == "Hi Ada, from inside the frame"
    driver.switch_to.default_content()

    wait.until(EC.frame_to_be_available_and_switch_to_it((By.ID, "frame-outer")))
    wait.until(EC.frame_to_be_available_and_switch_to_it((By.ID, "frame-inner")))
    assert driver.find_element(By.ID, "inner-text").text == "Deep inside the inner frame"
    driver.switch_to.default_content()
    assert driver.find_element(By.TAG_NAME, "h1").text == "iFrames"
`,
      sel_java: `import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import static org.junit.jupiter.api.Assertions.*;

class IframesTest extends PlaygroundTest {
    @Test
    void iframes() {
        driver.get(BASE_URL + "/lab/web/playground/iframes");
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(5));
        wait.until(ExpectedConditions.frameToBeAvailableAndSwitchToIt(By.id("frame-simple")));
        driver.findElement(By.id("frame-input")).sendKeys("Ada");
        driver.findElement(By.id("frame-button")).click();
        assertEquals("Hi Ada, from inside the frame", driver.findElement(By.id("frame-output")).getText());
        driver.switchTo().defaultContent();

        wait.until(ExpectedConditions.frameToBeAvailableAndSwitchToIt(By.id("frame-outer")));
        wait.until(ExpectedConditions.frameToBeAvailableAndSwitchToIt(By.id("frame-inner")));
        assertEquals("Deep inside the inner frame", driver.findElement(By.id("inner-text")).getText());
        driver.switchTo().defaultContent();
        assertEquals("iFrames", driver.findElement(By.tagName("h1")).getText());
    }
}
`,
    },
  },
  {
    slug: "shadow-dom", title: "Shadow DOM", group: "Frames, windows & DOM",
    summary: "Elements inside open shadow roots, including a shadow root inside another.",
    tasks: ["Type a name inside the shadow root and click Greet", "Read the greeting", "Read the text in the nested shadow root"],
    tips: ["Playwright's CSS locators go into open shadow roots automatically. XPath does not.", "Selenium reaches in through the host element's shadow_root, one level at a time.", "Inside a shadow root, Selenium only supports CSS selectors."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_shadow_dom(page: Page):
    page.goto("/lab/web/playground/shadow-dom")
    page.fill("#shadow-input", "Linus")  # CSS pierces open shadow roots
    page.click("#shadow-button")
    expect(page.locator("#shadow-output")).to_have_text("Hello from the shadow DOM, Linus")
    expect(page.locator("#deep-text")).to_have_text("Text in a nested shadow root")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("shadow DOM", async ({ page }) => {
  await page.goto("/lab/web/playground/shadow-dom");
  await page.fill("#shadow-input", "Linus"); // CSS pierces open shadow roots
  await page.click("#shadow-button");
  await expect(page.locator("#shadow-output")).toHaveText("Hello from the shadow DOM, Linus");
  await expect(page.locator("#deep-text")).toHaveText("Text in a nested shadow root");
});
`,
      sel_py: `from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_shadow_dom(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/shadow-dom")
    root = driver.find_element(By.ID, "shadow-host").shadow_root
    root.find_element(By.CSS_SELECTOR, "#shadow-input").send_keys("Linus")
    root.find_element(By.CSS_SELECTOR, "#shadow-button").click()
    assert root.find_element(By.CSS_SELECTOR, "#shadow-output").text == "Hello from the shadow DOM, Linus"

    outer = driver.find_element(By.ID, "outer-host").shadow_root
    inner = outer.find_element(By.CSS_SELECTOR, "#inner-host").shadow_root
    assert inner.find_element(By.CSS_SELECTOR, "#deep-text").text == "Text in a nested shadow root"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.SearchContext;
import static org.junit.jupiter.api.Assertions.*;

class ShadowDomTest extends PlaygroundTest {
    @Test
    void shadowDom() {
        driver.get(BASE_URL + "/lab/web/playground/shadow-dom");
        SearchContext root = driver.findElement(By.id("shadow-host")).getShadowRoot();
        root.findElement(By.cssSelector("#shadow-input")).sendKeys("Linus");
        root.findElement(By.cssSelector("#shadow-button")).click();
        assertEquals("Hello from the shadow DOM, Linus", root.findElement(By.cssSelector("#shadow-output")).getText());

        SearchContext outer = driver.findElement(By.id("outer-host")).getShadowRoot();
        SearchContext inner = outer.findElement(By.cssSelector("#inner-host")).getShadowRoot();
        assertEquals("Text in a nested shadow root", inner.findElement(By.cssSelector("#deep-text")).getText());
    }
}
`,
    },
  },
  {
    slug: "windows", title: "Windows, tabs and modals", group: "Frames, windows & DOM",
    summary: "Links that open new tabs, popup windows, and an in-page modal dialog.",
    tasks: ["Open the new tab, read its heading, close it and return", "Do the same with the popup window", "Open the modal, enter a name, save, and check the result", "Open the modal again and close it with ×"],
    tips: ["A new tab or window is a new page (Playwright) or a new window handle (Selenium). Switch to it explicitly.", "Remember the original handle so you can switch back.", "A modal is part of the same page: no switching, just wait for it to show."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_windows_and_modal(page: Page):
    page.goto("/lab/web/playground/windows")
    with page.context.expect_page() as new_tab:
        page.click("#open-tab")
    tab = new_tab.value
    expect(tab.locator("#window-heading")).to_have_text("You are in the new window")
    tab.close()

    page.click("#open-modal")
    expect(page.get_by_role("dialog")).to_be_visible()
    page.fill("#modal-name", "Margaret")
    page.click("#modal-save")
    expect(page.get_by_role("dialog")).to_be_hidden()
    expect(page.locator("#modal-result")).to_have_text("Saved: Margaret")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("windows and modal", async ({ page }) => {
  await page.goto("/lab/web/playground/windows");
  const [tab] = await Promise.all([page.context().waitForEvent("page"), page.click("#open-tab")]);
  await expect(tab.locator("#window-heading")).toHaveText("You are in the new window");
  await tab.close();

  await page.click("#open-modal");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.fill("#modal-name", "Margaret");
  await page.click("#modal-save");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator("#modal-result")).toHaveText("Saved: Margaret");
});
`,
      sel_py: `from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = "http://localhost:3000"


def test_windows_and_modal(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/windows")
    original = driver.current_window_handle
    driver.find_element(By.ID, "open-window").click()
    WebDriverWait(driver, 5).until(EC.number_of_windows_to_be(2))
    popup = next(h for h in driver.window_handles if h != original)
    driver.switch_to.window(popup)
    assert driver.find_element(By.ID, "window-heading").text == "You are in the new window"
    driver.close()
    driver.switch_to.window(original)

    driver.find_element(By.ID, "open-modal").click()
    driver.find_element(By.ID, "modal-name").send_keys("Margaret")
    driver.find_element(By.ID, "modal-save").click()
    assert driver.find_element(By.ID, "modal-result").text == "Saved: Margaret"
`,
      sel_java: `import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import static org.junit.jupiter.api.Assertions.*;

class WindowsTest extends PlaygroundTest {
    @Test
    void windowsAndModal() {
        driver.get(BASE_URL + "/lab/web/playground/windows");
        String original = driver.getWindowHandle();
        driver.findElement(By.id("open-window")).click();
        new WebDriverWait(driver, Duration.ofSeconds(5)).until(ExpectedConditions.numberOfWindowsToBe(2));
        for (String handle : driver.getWindowHandles()) {
            if (!handle.equals(original)) driver.switchTo().window(handle);
        }
        assertEquals("You are in the new window", driver.findElement(By.id("window-heading")).getText());
        driver.close();
        driver.switchTo().window(original);

        driver.findElement(By.id("open-modal")).click();
        driver.findElement(By.id("modal-name")).sendKeys("Margaret");
        driver.findElement(By.id("modal-save")).click();
        assertEquals("Saved: Margaret", driver.findElement(By.id("modal-result")).getText());
    }
}
`,
    },
  },
];

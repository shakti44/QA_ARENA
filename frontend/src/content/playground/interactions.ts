import type { PlaygroundElement } from "./types";

const G = "Mouse & keyboard";

export const interactions: PlaygroundElement[] = [
  {
    slug: "alerts", title: "JavaScript alerts", group: G,
    summary: "alert, confirm and prompt dialogs, plus one that only appears after a delay.",
    tasks: ["Accept the alert and read its message", "Dismiss the confirm and check it says Cancel", "Answer the prompt with a build number", "Wait for the late alert and accept it"],
    tips: ["A browser dialog blocks the page until it's handled.", "Playwright dismisses dialogs automatically unless you register a handler before the click.", "In Selenium, wait for the alert to be present before switching to it, especially for delayed ones."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_alerts(page: Page):
    page.goto("/lab/web/playground/alerts")
    messages = []

    def handle(dialog):
        messages.append(dialog.message)
        if dialog.type == "prompt":
            dialog.accept("2.4.0")
        elif dialog.type == "confirm":
            dialog.dismiss()
        else:
            dialog.accept()

    page.on("dialog", handle)  # register before the click
    page.click("#btn-alert")
    expect(page.locator("#alert-result")).to_have_text("Alert accepted")
    page.click("#btn-confirm")
    expect(page.locator("#confirm-result")).to_have_text("You pressed Cancel")
    page.click("#btn-prompt")
    expect(page.locator("#prompt-result")).to_have_text("Testing build 2.4.0")
    page.click("#btn-delayed-alert")
    expect(page.locator("#delayed-result")).to_have_text("Late alert accepted")
    assert messages[0] == "The nightly run finished"
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("alerts", async ({ page }) => {
  await page.goto("/lab/web/playground/alerts");
  const messages: string[] = [];
  page.on("dialog", async (dialog) => {
    messages.push(dialog.message());
    if (dialog.type() === "prompt") await dialog.accept("2.4.0");
    else if (dialog.type() === "confirm") await dialog.dismiss();
    else await dialog.accept();
  });

  await page.click("#btn-alert");
  await expect(page.locator("#alert-result")).toHaveText("Alert accepted");
  await page.click("#btn-confirm");
  await expect(page.locator("#confirm-result")).toHaveText("You pressed Cancel");
  await page.click("#btn-prompt");
  await expect(page.locator("#prompt-result")).toHaveText("Testing build 2.4.0");
  await page.click("#btn-delayed-alert");
  await expect(page.locator("#delayed-result")).toHaveText("Late alert accepted");
  expect(messages[0]).toBe("The nightly run finished");
});
`,
      sel_py: `from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = "http://localhost:3000"


def test_alerts(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/alerts")
    wait = WebDriverWait(driver, 5)

    driver.find_element(By.ID, "btn-alert").click()
    alert = wait.until(EC.alert_is_present())
    assert alert.text == "The nightly run finished"
    alert.accept()
    assert driver.find_element(By.ID, "alert-result").text == "Alert accepted"

    driver.find_element(By.ID, "btn-confirm").click()
    wait.until(EC.alert_is_present()).dismiss()
    assert driver.find_element(By.ID, "confirm-result").text == "You pressed Cancel"

    driver.find_element(By.ID, "btn-prompt").click()
    prompt = wait.until(EC.alert_is_present())
    prompt.send_keys("2.4.0")
    prompt.accept()
    assert driver.find_element(By.ID, "prompt-result").text == "Testing build 2.4.0"

    driver.find_element(By.ID, "btn-delayed-alert").click()
    wait.until(EC.alert_is_present()).accept()  # arrives after 2 seconds
    assert driver.find_element(By.ID, "delayed-result").text == "Late alert accepted"
`,
      sel_java: `import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.Alert;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import static org.junit.jupiter.api.Assertions.*;

class AlertsTest extends PlaygroundTest {
    @Test
    void alerts() {
        driver.get(BASE_URL + "/lab/web/playground/alerts");
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(5));

        driver.findElement(By.id("btn-alert")).click();
        Alert alert = wait.until(ExpectedConditions.alertIsPresent());
        assertEquals("The nightly run finished", alert.getText());
        alert.accept();
        assertEquals("Alert accepted", driver.findElement(By.id("alert-result")).getText());

        driver.findElement(By.id("btn-confirm")).click();
        wait.until(ExpectedConditions.alertIsPresent()).dismiss();
        assertEquals("You pressed Cancel", driver.findElement(By.id("confirm-result")).getText());

        driver.findElement(By.id("btn-prompt")).click();
        Alert prompt = wait.until(ExpectedConditions.alertIsPresent());
        prompt.sendKeys("2.4.0");
        prompt.accept();
        assertEquals("Testing build 2.4.0", driver.findElement(By.id("prompt-result")).getText());

        driver.findElement(By.id("btn-delayed-alert")).click();
        wait.until(ExpectedConditions.alertIsPresent()).accept();
        assertEquals("Late alert accepted", driver.findElement(By.id("delayed-result")).getText());
    }
}
`,
    },
  },
  {
    slug: "drag-drop", title: "Drag and drop", group: G,
    summary: "Native HTML5 drag and drop, and a board that moves cards with plain mouse events.",
    tasks: ["Drag the bug report onto the drop zone", "Move “Automate login” to Done", "Move a second card and check both are listed"],
    tips: ["There are two kinds of drag and drop: HTML5 (draggable, drop events) and mouse-event based (most UI libraries).", "Playwright's drag_to handles both.", "Selenium's drag_and_drop works for mouse-based drags but not HTML5 in Chrome. For HTML5, dispatch the drag events with JavaScript."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_drag_and_drop(page: Page):
    page.goto("/lab/web/playground/drag-drop")
    page.drag_and_drop("#drag-source", "#drop-target")
    expect(page.locator("#drop-status")).to_have_text("Dropped: bug report filed")

    page.locator("#card-automate").drag_to(page.locator("#col-done"))
    page.locator("#card-review").drag_to(page.locator("#col-done"))
    expect(page.locator("#board-status")).to_have_text("Done: Automate login, Review bugs")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("drag and drop", async ({ page }) => {
  await page.goto("/lab/web/playground/drag-drop");
  await page.dragAndDrop("#drag-source", "#drop-target");
  await expect(page.locator("#drop-status")).toHaveText("Dropped: bug report filed");

  await page.locator("#card-automate").dragTo(page.locator("#col-done"));
  await page.locator("#card-review").dragTo(page.locator("#col-done"));
  await expect(page.locator("#board-status")).toHaveText("Done: Automate login, Review bugs");
});
`,
      sel_py: `from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"

# Chrome doesn't fire HTML5 drag events for WebDriver mouse actions, so we dispatch them ourselves.
HTML5_DRAG = """
const [source, target] = arguments;
const data = new DataTransfer();
source.dispatchEvent(new DragEvent('dragstart', {bubbles: true, dataTransfer: data}));
target.dispatchEvent(new DragEvent('dragover', {bubbles: true, cancelable: true, dataTransfer: data}));
target.dispatchEvent(new DragEvent('drop', {bubbles: true, cancelable: true, dataTransfer: data}));
source.dispatchEvent(new DragEvent('dragend', {bubbles: true, dataTransfer: data}));
"""


def test_drag_and_drop(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/drag-drop")
    source = driver.find_element(By.ID, "drag-source")
    target = driver.find_element(By.ID, "drop-target")
    driver.execute_script(HTML5_DRAG, source, target)
    assert driver.find_element(By.ID, "drop-status").text == "Dropped: bug report filed"

    done = driver.find_element(By.ID, "col-done")
    ActionChains(driver).drag_and_drop(driver.find_element(By.ID, "card-automate"), done).perform()
    ActionChains(driver).drag_and_drop(driver.find_element(By.ID, "card-review"), done).perform()
    assert driver.find_element(By.ID, "board-status").text == "Done: Automate login, Review bugs"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.interactions.Actions;
import static org.junit.jupiter.api.Assertions.*;

class DragDropTest extends PlaygroundTest {
    // Chrome doesn't fire HTML5 drag events for WebDriver mouse actions, so we dispatch them ourselves.
    static final String HTML5_DRAG = String.join("\\n",
        "const [source, target] = arguments;",
        "const data = new DataTransfer();",
        "source.dispatchEvent(new DragEvent('dragstart', {bubbles: true, dataTransfer: data}));",
        "target.dispatchEvent(new DragEvent('dragover', {bubbles: true, cancelable: true, dataTransfer: data}));",
        "target.dispatchEvent(new DragEvent('drop', {bubbles: true, cancelable: true, dataTransfer: data}));",
        "source.dispatchEvent(new DragEvent('dragend', {bubbles: true, dataTransfer: data}));");

    @Test
    void dragAndDrop() {
        driver.get(BASE_URL + "/lab/web/playground/drag-drop");
        WebElement source = driver.findElement(By.id("drag-source"));
        WebElement target = driver.findElement(By.id("drop-target"));
        ((JavascriptExecutor) driver).executeScript(HTML5_DRAG, source, target);
        assertEquals("Dropped: bug report filed", driver.findElement(By.id("drop-status")).getText());

        WebElement done = driver.findElement(By.id("col-done"));
        new Actions(driver).dragAndDrop(driver.findElement(By.id("card-automate")), done).perform();
        new Actions(driver).dragAndDrop(driver.findElement(By.id("card-review")), done).perform();
        assertEquals("Done: Automate login, Review bugs", driver.findElement(By.id("board-status")).getText());
    }
}
`,
    },
  },
  {
    slug: "hover", title: "Hover menus and tooltips", group: G,
    summary: "A menu that only opens while the mouse is over it, and a tooltip.",
    tasks: ["Hover over Courses and choose Mobile testing", "Hover over the info icon and read the tooltip", "Check the tooltip goes away when the mouse leaves"],
    tips: ["Hover first, then click the item that appeared: it doesn't exist until the menu opens.", "Selenium chains the moves in one ActionChains so the pointer doesn't leave the menu between steps."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_hover(page: Page):
    page.goto("/lab/web/playground/hover")
    page.hover("#menu-courses")
    page.click("#sub-mobile")
    expect(page.locator("#hover-result")).to_have_text("You chose Mobile testing")

    page.hover("#info-icon")
    expect(page.get_by_role("tooltip")).to_have_text("Runs every night at 02:00 UTC")
    page.mouse.move(0, 0)
    expect(page.get_by_role("tooltip")).to_be_hidden()
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("hover", async ({ page }) => {
  await page.goto("/lab/web/playground/hover");
  await page.hover("#menu-courses");
  await page.click("#sub-mobile");
  await expect(page.locator("#hover-result")).toHaveText("You chose Mobile testing");

  await page.hover("#info-icon");
  await expect(page.getByRole("tooltip")).toHaveText("Runs every night at 02:00 UTC");
  await page.mouse.move(0, 0);
  await expect(page.getByRole("tooltip")).toBeHidden();
});
`,
      sel_py: `from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_hover(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/hover")
    menu = driver.find_element(By.ID, "menu-courses")
    ActionChains(driver).move_to_element(menu).perform()
    item = driver.find_element(By.ID, "sub-mobile")
    ActionChains(driver).move_to_element(item).click().perform()
    assert driver.find_element(By.ID, "hover-result").text == "You chose Mobile testing"

    ActionChains(driver).move_to_element(driver.find_element(By.ID, "info-icon")).perform()
    assert driver.find_element(By.ID, "tooltip").text == "Runs every night at 02:00 UTC"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.interactions.Actions;
import static org.junit.jupiter.api.Assertions.*;

class HoverTest extends PlaygroundTest {
    @Test
    void hover() {
        driver.get(BASE_URL + "/lab/web/playground/hover");
        Actions actions = new Actions(driver);
        actions.moveToElement(driver.findElement(By.id("menu-courses"))).perform();
        actions.moveToElement(driver.findElement(By.id("sub-mobile"))).click().perform();
        assertEquals("You chose Mobile testing", driver.findElement(By.id("hover-result")).getText());

        actions.moveToElement(driver.findElement(By.id("info-icon"))).perform();
        assertEquals("Runs every night at 02:00 UTC", driver.findElement(By.id("tooltip")).getText());
    }
}
`,
    },
  },
  {
    slug: "keyboard", title: "Keyboard", group: G,
    summary: "Single key presses, keyboard shortcuts with modifiers, and moving focus with Tab.",
    tasks: ["Press Enter in the input and check the last key", "Type “qa” and check the upper-case echo", "Focus the shortcut area and press Ctrl+K", "Press Tab from the first box and check the second has focus"],
    tips: ["Key names differ a little between tools: Enter, Control, ArrowDown in Playwright; Keys.ENTER, Keys.CONTROL in Selenium.", "A shortcut needs its modifier held down while the key is pressed.", "Check focus with :focus or the active element, not by looking."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_keyboard(page: Page):
    page.goto("/lab/web/playground/keyboard")
    page.locator("#key-input").press_sequentially("qa")
    expect(page.locator("#key-upper")).to_have_text("Upper case: QA")
    page.press("#key-input", "Enter")
    expect(page.locator("#key-last")).to_have_text("Last key: Enter")

    page.click("#shortcut-area")
    page.keyboard.press("Control+K")
    expect(page.locator("#shortcut-result")).to_have_text("Search opened (Ctrl/Cmd+K)")

    page.focus("#tab-first")
    page.keyboard.press("Tab")
    expect(page.locator("#tab-second")).to_be_focused()
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("keyboard", async ({ page }) => {
  await page.goto("/lab/web/playground/keyboard");
  await page.locator("#key-input").pressSequentially("qa");
  await expect(page.locator("#key-upper")).toHaveText("Upper case: QA");
  await page.press("#key-input", "Enter");
  await expect(page.locator("#key-last")).toHaveText("Last key: Enter");

  await page.click("#shortcut-area");
  await page.keyboard.press("Control+K");
  await expect(page.locator("#shortcut-result")).toHaveText("Search opened (Ctrl/Cmd+K)");

  await page.focus("#tab-first");
  await page.keyboard.press("Tab");
  await expect(page.locator("#tab-second")).toBeFocused();
});
`,
      sel_py: `from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

BASE_URL = "http://localhost:3000"


def test_keyboard(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/keyboard")
    box = driver.find_element(By.ID, "key-input")
    box.send_keys("qa")
    assert driver.find_element(By.ID, "key-upper").text == "Upper case: QA"
    box.send_keys(Keys.ENTER)
    assert driver.find_element(By.ID, "key-last").text == "Last key: Enter"

    driver.find_element(By.ID, "shortcut-area").click()
    ActionChains(driver).key_down(Keys.CONTROL).send_keys("k").key_up(Keys.CONTROL).perform()
    assert driver.find_element(By.ID, "shortcut-result").text == "Search opened (Ctrl/Cmd+K)"

    driver.find_element(By.ID, "tab-first").send_keys(Keys.TAB)
    assert driver.switch_to.active_element.get_attribute("id") == "tab-second"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.Keys;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.interactions.Actions;
import static org.junit.jupiter.api.Assertions.*;

class KeyboardTest extends PlaygroundTest {
    @Test
    void keyboard() {
        driver.get(BASE_URL + "/lab/web/playground/keyboard");
        WebElement box = driver.findElement(By.id("key-input"));
        box.sendKeys("qa");
        assertEquals("Upper case: QA", driver.findElement(By.id("key-upper")).getText());
        box.sendKeys(Keys.ENTER);
        assertEquals("Last key: Enter", driver.findElement(By.id("key-last")).getText());

        driver.findElement(By.id("shortcut-area")).click();
        new Actions(driver).keyDown(Keys.CONTROL).sendKeys("k").keyUp(Keys.CONTROL).perform();
        assertEquals("Search opened (Ctrl/Cmd+K)", driver.findElement(By.id("shortcut-result")).getText());

        driver.findElement(By.id("tab-first")).sendKeys(Keys.TAB);
        assertEquals("tab-second", driver.switchTo().activeElement().getDomAttribute("id"));
    }
}
`,
    },
  },
  {
    slug: "notifications", title: "Toast notifications", group: G,
    summary: "A success toast that hides itself after 3 seconds, and an error toast you close by hand.",
    tasks: ["Show the success toast, read it, then wait for it to disappear", "Show the error toast and check it's still there after 4 seconds", "Close the error toast with its × button"],
    tips: ["Toasts are timing-sensitive: assert on them straight after the action that shows them.", "To check one disappears, wait for it to be hidden. Don't sleep for a fixed time.", "role=status and role=alert are good stable hooks for toasts."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_toasts(page: Page):
    page.goto("/lab/web/playground/notifications")
    page.click("#toast-success")
    toast = page.locator(".toast[data-kind=success]")
    expect(toast).to_have_text("Test plan saved")
    expect(toast).to_be_hidden(timeout=6000)  # hides itself after 3 seconds

    page.click("#toast-error")
    error = page.get_by_role("alert").filter(has_text="Upload failed")
    expect(error).to_be_visible()
    error.locator(".toast-close").click()
    expect(error).to_be_hidden()
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("toasts", async ({ page }) => {
  await page.goto("/lab/web/playground/notifications");
  await page.click("#toast-success");
  const toast = page.locator(".toast[data-kind=success]");
  await expect(toast).toHaveText("Test plan saved");
  await expect(toast).toBeHidden({ timeout: 6000 }); // hides itself after 3 seconds

  await page.click("#toast-error");
  const error = page.getByRole("alert").filter({ hasText: "Upload failed" });
  await expect(error).toBeVisible();
  await error.locator(".toast-close").click();
  await expect(error).toBeHidden();
});
`,
      sel_py: `from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = "http://localhost:3000"
SUCCESS = (By.CSS_SELECTOR, ".toast[data-kind=success]")
ERROR = (By.CSS_SELECTOR, ".toast[data-kind=error]")


def test_toasts(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/notifications")
    wait = WebDriverWait(driver, 8)
    driver.find_element(By.ID, "toast-success").click()
    assert wait.until(EC.visibility_of_element_located(SUCCESS)).text == "Test plan saved"
    wait.until(EC.invisibility_of_element_located(SUCCESS))

    driver.find_element(By.ID, "toast-error").click()
    error = wait.until(EC.visibility_of_element_located(ERROR))
    error.find_element(By.CSS_SELECTOR, ".toast-close").click()
    wait.until(EC.invisibility_of_element_located(ERROR))
`,
      sel_java: `import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import static org.junit.jupiter.api.Assertions.*;

class NotificationsTest extends PlaygroundTest {
    static final By SUCCESS = By.cssSelector(".toast[data-kind=success]");
    static final By ERROR = By.cssSelector(".toast[data-kind=error]");

    @Test
    void toasts() {
        driver.get(BASE_URL + "/lab/web/playground/notifications");
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(8));
        driver.findElement(By.id("toast-success")).click();
        assertEquals("Test plan saved", wait.until(ExpectedConditions.visibilityOfElementLocated(SUCCESS)).getText());
        wait.until(ExpectedConditions.invisibilityOfElementLocated(SUCCESS));

        driver.findElement(By.id("toast-error")).click();
        WebElement error = wait.until(ExpectedConditions.visibilityOfElementLocated(ERROR));
        error.findElement(By.cssSelector(".toast-close")).click();
        wait.until(ExpectedConditions.invisibilityOfElementLocated(ERROR));
    }
}
`,
    },
  },
];

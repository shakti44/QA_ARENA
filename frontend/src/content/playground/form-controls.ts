import type { PlaygroundElement } from "./types";

const G = "Form controls";

export const formControls: PlaygroundElement[] = [
  {
    slug: "text-inputs", title: "Text inputs", group: G,
    summary: "Type, clear, read values, and deal with read-only and disabled fields.",
    tasks: ["Type a name and check the greeting under it", "Clear the pre-filled email and type a new one", "Read the read-only voucher code", "Enable the comment field, then type into it", "Type a bio and check the character counter"],
    tips: ["Read what's in a field from its value (input_value in Playwright, get_attribute(\"value\") in Selenium), not its text.", "Typing into a disabled field fails or does nothing. Check it's enabled first, then wait for it to be enabled if the page enables it later.", "Clear before typing when a field already has a value, or you'll append to it."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_text_inputs(page: Page):
    page.goto("/lab/web/playground/text-inputs")
    page.fill("#full-name", "Ada Lovelace")
    expect(page.locator("#greeting")).to_have_text("Hello, Ada Lovelace!")

    page.fill("#email", "ada@example.com")  # fill() clears the old value first
    expect(page.locator("#email")).to_have_value("ada@example.com")
    expect(page.locator("#readonly-code")).to_have_value("QA-2026-SPRING")

    expect(page.locator("#disabled-input")).to_be_disabled()
    page.click("#enable-input")
    page.fill("#disabled-input", "Now enabled")
    expect(page.locator("#disabled-input")).to_have_value("Now enabled")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("text inputs", async ({ page }) => {
  await page.goto("/lab/web/playground/text-inputs");
  await page.fill("#full-name", "Ada Lovelace");
  await expect(page.locator("#greeting")).toHaveText("Hello, Ada Lovelace!");

  await page.fill("#email", "ada@example.com"); // fill() clears the old value first
  await expect(page.locator("#email")).toHaveValue("ada@example.com");
  await expect(page.locator("#readonly-code")).toHaveValue("QA-2026-SPRING");

  await expect(page.locator("#disabled-input")).toBeDisabled();
  await page.click("#enable-input");
  await page.fill("#disabled-input", "Now enabled");
  await expect(page.locator("#disabled-input")).toHaveValue("Now enabled");
});
`,
      sel_py: `from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_text_inputs(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/text-inputs")
    driver.find_element(By.ID, "full-name").send_keys("Ada Lovelace")
    assert driver.find_element(By.ID, "greeting").text == "Hello, Ada Lovelace!"

    email = driver.find_element(By.ID, "email")
    email.clear()
    email.send_keys("ada@example.com")
    assert email.get_attribute("value") == "ada@example.com"
    assert driver.find_element(By.ID, "readonly-code").get_attribute("value") == "QA-2026-SPRING"

    comment = driver.find_element(By.ID, "disabled-input")
    assert not comment.is_enabled()
    driver.find_element(By.ID, "enable-input").click()
    comment.send_keys("Now enabled")
    assert comment.get_attribute("value") == "Now enabled"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import static org.junit.jupiter.api.Assertions.*;

class TextInputsTest extends PlaygroundTest {
    @Test
    void textInputs() {
        driver.get(BASE_URL + "/lab/web/playground/text-inputs");
        driver.findElement(By.id("full-name")).sendKeys("Ada Lovelace");
        assertEquals("Hello, Ada Lovelace!", driver.findElement(By.id("greeting")).getText());

        WebElement email = driver.findElement(By.id("email"));
        email.clear();
        email.sendKeys("ada@example.com");
        assertEquals("ada@example.com", email.getDomProperty("value"));
        assertEquals("QA-2026-SPRING", driver.findElement(By.id("readonly-code")).getDomProperty("value"));

        WebElement comment = driver.findElement(By.id("disabled-input"));
        assertFalse(comment.isEnabled());
        driver.findElement(By.id("enable-input")).click();
        comment.sendKeys("Now enabled");
        assertEquals("Now enabled", comment.getDomProperty("value"));
    }
}
`,
    },
  },
  {
    slug: "buttons", title: "Buttons", group: G,
    summary: "Click, double-click and right-click, and wait for a disabled button to become usable.",
    tasks: ["Click the first button twice and check it says “Clicked 2 times”", "Double-click and right-click the other two", "Check the Submit button is disabled, tick the box, then submit"],
    tips: ["A double-click and a right-click are separate events: a plain click() won't trigger them.", "Selenium needs ActionChains (Actions in Java) for double and right clicks.", "Assert a button is disabled before you try it: clicking a disabled button silently does nothing."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_buttons(page: Page):
    page.goto("/lab/web/playground/buttons")
    page.click("#btn-click")
    page.click("#btn-click")
    expect(page.locator("#click-result")).to_have_text("Clicked 2 times")

    page.dblclick("#btn-double")
    expect(page.locator("#double-result")).to_have_text("Double-clicked")
    page.click("#btn-right", button="right")
    expect(page.locator("#right-result")).to_have_text("Right-clicked")

    expect(page.locator("#btn-submit")).to_be_disabled()
    page.check("#agree")
    page.click("#btn-submit")
    expect(page.locator("#submit-result")).to_have_text("Plan submitted")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("buttons", async ({ page }) => {
  await page.goto("/lab/web/playground/buttons");
  await page.click("#btn-click");
  await page.click("#btn-click");
  await expect(page.locator("#click-result")).toHaveText("Clicked 2 times");

  await page.dblclick("#btn-double");
  await expect(page.locator("#double-result")).toHaveText("Double-clicked");
  await page.click("#btn-right", { button: "right" });
  await expect(page.locator("#right-result")).toHaveText("Right-clicked");

  await expect(page.locator("#btn-submit")).toBeDisabled();
  await page.check("#agree");
  await page.click("#btn-submit");
  await expect(page.locator("#submit-result")).toHaveText("Plan submitted");
});
`,
      sel_py: `from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_buttons(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/buttons")
    button = driver.find_element(By.ID, "btn-click")
    button.click()
    button.click()
    assert driver.find_element(By.ID, "click-result").text == "Clicked 2 times"

    actions = ActionChains(driver)
    actions.double_click(driver.find_element(By.ID, "btn-double")).perform()
    assert driver.find_element(By.ID, "double-result").text == "Double-clicked"
    actions.context_click(driver.find_element(By.ID, "btn-right")).perform()
    assert driver.find_element(By.ID, "right-result").text == "Right-clicked"

    submit = driver.find_element(By.ID, "btn-submit")
    assert not submit.is_enabled()
    driver.find_element(By.ID, "agree").click()
    submit.click()
    assert driver.find_element(By.ID, "submit-result").text == "Plan submitted"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.interactions.Actions;
import static org.junit.jupiter.api.Assertions.*;

class ButtonsTest extends PlaygroundTest {
    @Test
    void buttons() {
        driver.get(BASE_URL + "/lab/web/playground/buttons");
        WebElement button = driver.findElement(By.id("btn-click"));
        button.click();
        button.click();
        assertEquals("Clicked 2 times", driver.findElement(By.id("click-result")).getText());

        Actions actions = new Actions(driver);
        actions.doubleClick(driver.findElement(By.id("btn-double"))).perform();
        assertEquals("Double-clicked", driver.findElement(By.id("double-result")).getText());
        actions.contextClick(driver.findElement(By.id("btn-right"))).perform();
        assertEquals("Right-clicked", driver.findElement(By.id("right-result")).getText());

        WebElement submit = driver.findElement(By.id("btn-submit"));
        assertFalse(submit.isEnabled());
        driver.findElement(By.id("agree")).click();
        submit.click();
        assertEquals("Plan submitted", driver.findElement(By.id("submit-result")).getText());
    }
}
`,
    },
  },
  {
    slug: "checkboxes", title: "Checkboxes", group: G,
    summary: "Tick, untick and read checkbox state, including a select-all box with a mixed state.",
    tasks: ["Accept the terms and check the status text", "Tick API and Mobile, then check the summary", "Check that select-all is in the mixed (indeterminate) state", "Use select-all to tick everything, then untick everything"],
    tips: ["Read the checked state (is_checked / is_selected), never the label text.", "Playwright's check() does nothing if a box is already ticked; click() always toggles.", "The indeterminate state is a DOM property only: read it with evaluate or get_property."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_checkboxes(page: Page):
    page.goto("/lab/web/playground/checkboxes")
    page.check("#check-terms")
    expect(page.locator("#terms-status")).to_have_text("Terms accepted")

    page.check("#topic-api")
    page.check("#topic-mobile")
    expect(page.locator("#topics-selected")).to_have_text("Selected: api, mobile")
    assert page.locator("#check-all").evaluate("el => el.indeterminate")

    page.check("#check-all")
    expect(page.locator("input[name=topics]:checked")).to_have_count(4)
    page.uncheck("#check-all")
    expect(page.locator("#topics-selected")).to_have_text("Selected: none")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("checkboxes", async ({ page }) => {
  await page.goto("/lab/web/playground/checkboxes");
  await page.check("#check-terms");
  await expect(page.locator("#terms-status")).toHaveText("Terms accepted");

  await page.check("#topic-api");
  await page.check("#topic-mobile");
  await expect(page.locator("#topics-selected")).toHaveText("Selected: api, mobile");
  expect(await page.locator("#check-all").evaluate((el: HTMLInputElement) => el.indeterminate)).toBe(true);

  await page.check("#check-all");
  await expect(page.locator("input[name=topics]:checked")).toHaveCount(4);
  await page.uncheck("#check-all");
  await expect(page.locator("#topics-selected")).toHaveText("Selected: none");
});
`,
      sel_py: `from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_checkboxes(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/checkboxes")
    driver.find_element(By.ID, "check-terms").click()
    assert driver.find_element(By.ID, "terms-status").text == "Terms accepted"

    driver.find_element(By.ID, "topic-api").click()
    driver.find_element(By.ID, "topic-mobile").click()
    assert driver.find_element(By.ID, "topics-selected").text == "Selected: api, mobile"
    select_all = driver.find_element(By.ID, "check-all")
    assert select_all.get_property("indeterminate") is True

    select_all.click()
    boxes = driver.find_elements(By.NAME, "topics")
    assert all(box.is_selected() for box in boxes)
    select_all.click()
    assert driver.find_element(By.ID, "topics-selected").text == "Selected: none"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import static org.junit.jupiter.api.Assertions.*;

class CheckboxesTest extends PlaygroundTest {
    @Test
    void checkboxes() {
        driver.get(BASE_URL + "/lab/web/playground/checkboxes");
        driver.findElement(By.id("check-terms")).click();
        assertEquals("Terms accepted", driver.findElement(By.id("terms-status")).getText());

        driver.findElement(By.id("topic-api")).click();
        driver.findElement(By.id("topic-mobile")).click();
        assertEquals("Selected: api, mobile", driver.findElement(By.id("topics-selected")).getText());
        WebElement selectAll = driver.findElement(By.id("check-all"));
        assertEquals("true", selectAll.getDomProperty("indeterminate"));

        selectAll.click();
        assertTrue(driver.findElements(By.name("topics")).stream().allMatch(WebElement::isSelected));
        selectAll.click();
        assertEquals("Selected: none", driver.findElement(By.id("topics-selected")).getText());
    }
}
`,
    },
  },
  {
    slug: "radio-buttons", title: "Radio buttons", group: G,
    summary: "Pick one option from a group, read the default, and spot a disabled option.",
    tasks: ["Check that “No” is selected by default", "Choose Intermediate and check the result", "Check that Expert can't be chosen"],
    tips: ["Radios in a group share a name: find the group by name, then pick by value.", "Only one radio in a group can be checked, so checking one unchecks the others."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_radio_buttons(page: Page):
    page.goto("/lab/web/playground/radio-buttons")
    expect(page.locator("#notify-no")).to_be_checked()

    page.check("input[name=level][value=intermediate]")
    expect(page.locator("#level-result")).to_have_text("Level: intermediate")
    expect(page.locator("#level-expert")).to_be_disabled()

    page.check("#notify-yes")
    expect(page.locator("#notify-no")).not_to_be_checked()
    expect(page.locator("#notify-result")).to_have_text("Notifications on")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("radio buttons", async ({ page }) => {
  await page.goto("/lab/web/playground/radio-buttons");
  await expect(page.locator("#notify-no")).toBeChecked();

  await page.check("input[name=level][value=intermediate]");
  await expect(page.locator("#level-result")).toHaveText("Level: intermediate");
  await expect(page.locator("#level-expert")).toBeDisabled();

  await page.check("#notify-yes");
  await expect(page.locator("#notify-no")).not.toBeChecked();
  await expect(page.locator("#notify-result")).toHaveText("Notifications on");
});
`,
      sel_py: `from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_radio_buttons(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/radio-buttons")
    assert driver.find_element(By.ID, "notify-no").is_selected()

    driver.find_element(By.CSS_SELECTOR, "input[name=level][value=intermediate]").click()
    assert driver.find_element(By.ID, "level-result").text == "Level: intermediate"
    assert not driver.find_element(By.ID, "level-expert").is_enabled()

    driver.find_element(By.ID, "notify-yes").click()
    assert not driver.find_element(By.ID, "notify-no").is_selected()
    assert driver.find_element(By.ID, "notify-result").text == "Notifications on"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import static org.junit.jupiter.api.Assertions.*;

class RadioButtonsTest extends PlaygroundTest {
    @Test
    void radioButtons() {
        driver.get(BASE_URL + "/lab/web/playground/radio-buttons");
        assertTrue(driver.findElement(By.id("notify-no")).isSelected());

        driver.findElement(By.cssSelector("input[name=level][value=intermediate]")).click();
        assertEquals("Level: intermediate", driver.findElement(By.id("level-result")).getText());
        assertFalse(driver.findElement(By.id("level-expert")).isEnabled());

        driver.findElement(By.id("notify-yes")).click();
        assertFalse(driver.findElement(By.id("notify-no")).isSelected());
        assertEquals("Notifications on", driver.findElement(By.id("notify-result")).getText());
    }
}
`,
    },
  },
  {
    slug: "dropdowns", title: "Dropdowns", group: G,
    summary: "Native selects, multi-selects, and a custom dropdown built from buttons and a list.",
    tasks: ["Choose Germany by its value and check the result", "Choose Japan by its visible text", "Select Java and Playwright in the multi-select", "Open the custom dropdown and pick Cypress"],
    tips: ["Selenium's Select class only works on real <select> elements. A custom dropdown is just clicks.", "Choose by value when you can: visible text changes with translations.", "In a custom dropdown, wait for the list to open before clicking an option."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_dropdowns(page: Page):
    page.goto("/lab/web/playground/dropdowns")
    page.select_option("#country", "de")
    expect(page.locator("#country-result")).to_have_text("Country: de")
    page.select_option("#country", label="Japan")
    expect(page.locator("#country")).to_have_value("jp")

    page.select_option("#skills", ["java", "playwright"])
    expect(page.locator("#skills-result")).to_have_text("Skills: java, playwright")

    page.click("#framework-toggle")
    page.get_by_role("option", name="Cypress").click()
    expect(page.locator("#framework-result")).to_have_text("Framework: Cypress")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("dropdowns", async ({ page }) => {
  await page.goto("/lab/web/playground/dropdowns");
  await page.selectOption("#country", "de");
  await expect(page.locator("#country-result")).toHaveText("Country: de");
  await page.selectOption("#country", { label: "Japan" });
  await expect(page.locator("#country")).toHaveValue("jp");

  await page.selectOption("#skills", ["java", "playwright"]);
  await expect(page.locator("#skills-result")).toHaveText("Skills: java, playwright");

  await page.click("#framework-toggle");
  await page.getByRole("option", { name: "Cypress" }).click();
  await expect(page.locator("#framework-result")).toHaveText("Framework: Cypress");
});
`,
      sel_py: `from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select

BASE_URL = "http://localhost:3000"


def test_dropdowns(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/dropdowns")
    country = Select(driver.find_element(By.ID, "country"))
    country.select_by_value("de")
    assert driver.find_element(By.ID, "country-result").text == "Country: de"
    country.select_by_visible_text("Japan")
    assert country.first_selected_option.get_attribute("value") == "jp"

    skills = Select(driver.find_element(By.ID, "skills"))
    skills.select_by_value("java")
    skills.select_by_value("playwright")
    assert driver.find_element(By.ID, "skills-result").text == "Skills: java, playwright"

    driver.find_element(By.ID, "framework-toggle").click()
    driver.find_element(By.CSS_SELECTOR, "#framework-menu [data-value=cypress]").click()
    assert driver.find_element(By.ID, "framework-result").text == "Framework: Cypress"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.Select;
import static org.junit.jupiter.api.Assertions.*;

class DropdownsTest extends PlaygroundTest {
    @Test
    void dropdowns() {
        driver.get(BASE_URL + "/lab/web/playground/dropdowns");
        Select country = new Select(driver.findElement(By.id("country")));
        country.selectByValue("de");
        assertEquals("Country: de", driver.findElement(By.id("country-result")).getText());
        country.selectByVisibleText("Japan");
        assertEquals("jp", country.getFirstSelectedOption().getDomProperty("value"));

        Select skills = new Select(driver.findElement(By.id("skills")));
        skills.selectByValue("java");
        skills.selectByValue("playwright");
        assertEquals("Skills: java, playwright", driver.findElement(By.id("skills-result")).getText());

        driver.findElement(By.id("framework-toggle")).click();
        driver.findElement(By.cssSelector("#framework-menu [data-value=cypress]")).click();
        assertEquals("Framework: Cypress", driver.findElement(By.id("framework-result")).getText());
    }
}
`,
    },
  },
  {
    slug: "list-box", title: "List box", group: G,
    summary: "Move items between two multi-select lists with Add and Remove buttons.",
    tasks: ["Move Login and Cart into scope", "Check the counter says 2 in scope", "Remove Cart again", "Use Add all, then Remove all"],
    tips: ["Assert on the options inside each list, not just the counter.", "Buttons are disabled until something is selected: select first, then click."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_list_box(page: Page):
    page.goto("/lab/web/playground/list-box")
    page.select_option("#available", ["Login", "Cart"])
    page.click("#add")
    expect(page.locator("#chosen option")).to_have_text(["Login", "Cart"])
    expect(page.locator("#chosen-count")).to_have_text("2 in scope")

    page.select_option("#chosen", "Cart")
    page.click("#remove")
    expect(page.locator("#chosen option")).to_have_text(["Login"])

    page.click("#add-all")
    expect(page.locator("#available option")).to_have_count(0)
    page.click("#remove-all")
    expect(page.locator("#chosen-count")).to_have_text("0 in scope")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("list box", async ({ page }) => {
  await page.goto("/lab/web/playground/list-box");
  await page.selectOption("#available", ["Login", "Cart"]);
  await page.click("#add");
  await expect(page.locator("#chosen option")).toHaveText(["Login", "Cart"]);
  await expect(page.locator("#chosen-count")).toHaveText("2 in scope");

  await page.selectOption("#chosen", "Cart");
  await page.click("#remove");
  await expect(page.locator("#chosen option")).toHaveText(["Login"]);

  await page.click("#add-all");
  await expect(page.locator("#available option")).toHaveCount(0);
  await page.click("#remove-all");
  await expect(page.locator("#chosen-count")).toHaveText("0 in scope");
});
`,
      sel_py: `from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select

BASE_URL = "http://localhost:3000"


def options(driver, list_id):
    return [o.text for o in Select(driver.find_element(By.ID, list_id)).options]


def test_list_box(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/list-box")
    available = Select(driver.find_element(By.ID, "available"))
    available.select_by_value("Login")
    available.select_by_value("Cart")
    driver.find_element(By.ID, "add").click()
    assert options(driver, "chosen") == ["Login", "Cart"]
    assert driver.find_element(By.ID, "chosen-count").text == "2 in scope"

    Select(driver.find_element(By.ID, "chosen")).select_by_value("Cart")
    driver.find_element(By.ID, "remove").click()
    assert options(driver, "chosen") == ["Login"]

    driver.find_element(By.ID, "add-all").click()
    assert options(driver, "available") == []
    driver.find_element(By.ID, "remove-all").click()
    assert driver.find_element(By.ID, "chosen-count").text == "0 in scope"
`,
      sel_java: `import java.util.List;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.Select;
import static org.junit.jupiter.api.Assertions.*;

class ListBoxTest extends PlaygroundTest {
    List<String> options(String id) {
        return new Select(driver.findElement(By.id(id))).getOptions().stream()
                .map(WebElement::getText).collect(Collectors.toList());
    }

    @Test
    void listBox() {
        driver.get(BASE_URL + "/lab/web/playground/list-box");
        Select available = new Select(driver.findElement(By.id("available")));
        available.selectByValue("Login");
        available.selectByValue("Cart");
        driver.findElement(By.id("add")).click();
        assertEquals(List.of("Login", "Cart"), options("chosen"));
        assertEquals("2 in scope", driver.findElement(By.id("chosen-count")).getText());

        new Select(driver.findElement(By.id("chosen"))).selectByValue("Cart");
        driver.findElement(By.id("remove")).click();
        assertEquals(List.of("Login"), options("chosen"));

        driver.findElement(By.id("add-all")).click();
        assertTrue(options("available").isEmpty());
        driver.findElement(By.id("remove-all")).click();
        assertEquals("0 in scope", driver.findElement(By.id("chosen-count")).getText());
    }
}
`,
    },
  },
  {
    slug: "slider", title: "Slider", group: G,
    summary: "Set range sliders with the keyboard or directly, and read their value.",
    tasks: ["Move the volume from 50 to 80", "Set the threshold to 7", "Check both labels"],
    tips: ["Arrow keys move a slider one step: reliable in every tool.", "Dragging by pixels is fragile: the slider's width changes with the window.", "Playwright's fill() can set a range input's value directly."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_slider(page: Page):
    page.goto("/lab/web/playground/slider")
    volume = page.locator("#volume")
    volume.focus()
    for _ in range(6):  # step is 5: 50 -> 80
        page.keyboard.press("ArrowRight")
    expect(page.locator("#volume-value")).to_have_text("Volume: 80")

    page.fill("#threshold", "7")
    expect(page.locator("#threshold-value")).to_have_text("Alert after 7s")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("slider", async ({ page }) => {
  await page.goto("/lab/web/playground/slider");
  await page.locator("#volume").focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight"); // step is 5: 50 -> 80
  await expect(page.locator("#volume-value")).toHaveText("Volume: 80");

  await page.fill("#threshold", "7");
  await expect(page.locator("#threshold-value")).toHaveText("Alert after 7s");
});
`,
      sel_py: `from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

BASE_URL = "http://localhost:3000"


def test_slider(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/slider")
    driver.find_element(By.ID, "volume").send_keys(Keys.ARROW_RIGHT * 6)  # step is 5: 50 -> 80
    assert driver.find_element(By.ID, "volume-value").text == "Volume: 80"

    driver.find_element(By.ID, "threshold").send_keys(Keys.ARROW_RIGHT * 5)  # 2 -> 7
    assert driver.find_element(By.ID, "threshold-value").text == "Alert after 7s"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.Keys;
import static org.junit.jupiter.api.Assertions.*;

class SliderTest extends PlaygroundTest {
    @Test
    void slider() {
        driver.get(BASE_URL + "/lab/web/playground/slider");
        for (int i = 0; i < 6; i++) driver.findElement(By.id("volume")).sendKeys(Keys.ARROW_RIGHT); // 50 -> 80
        assertEquals("Volume: 80", driver.findElement(By.id("volume-value")).getText());

        for (int i = 0; i < 5; i++) driver.findElement(By.id("threshold")).sendKeys(Keys.ARROW_RIGHT); // 2 -> 7
        assertEquals("Alert after 7s", driver.findElement(By.id("threshold-value")).getText());
    }
}
`,
    },
  },
  {
    slug: "date-picker", title: "Date picker", group: G,
    summary: "A native date input and a custom calendar you have to navigate month by month.",
    tasks: ["Set the native date to 2026-05-01", "Open the calendar, go to May 2026 and pick the 14th", "Go back to February and check the month label"],
    tips: ["Native date inputs take ISO dates (YYYY-MM-DD) as their value, but typing into them depends on the browser's locale.", "For custom calendars, click the arrows until the month label matches, then pick the day by a stable attribute."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_date_picker(page: Page):
    page.goto("/lab/web/playground/date-picker")
    page.fill("#start-date", "2026-05-01")
    expect(page.locator("#start-date-result")).to_have_text("Release on 2026-05-01")

    page.click("#open-calendar")
    while page.locator("#cal-month").inner_text() != "May 2026":
        page.click("#cal-next")
    page.click("[data-date='2026-05-14']")
    expect(page.locator("#picked-date")).to_have_text("Picked 2026-05-14")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("date picker", async ({ page }) => {
  await page.goto("/lab/web/playground/date-picker");
  await page.fill("#start-date", "2026-05-01");
  await expect(page.locator("#start-date-result")).toHaveText("Release on 2026-05-01");

  await page.click("#open-calendar");
  while ((await page.locator("#cal-month").innerText()) !== "May 2026") {
    await page.click("#cal-next");
  }
  await page.click("[data-date='2026-05-14']");
  await expect(page.locator("#picked-date")).toHaveText("Picked 2026-05-14");
});
`,
      sel_py: `from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_date_picker(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/date-picker")
    driver.find_element(By.ID, "open-calendar").click()
    while driver.find_element(By.ID, "cal-month").text != "May 2026":
        driver.find_element(By.ID, "cal-next").click()
    driver.find_element(By.CSS_SELECTOR, "[data-date='2026-05-14']").click()
    assert driver.find_element(By.ID, "picked-date").text == "Picked 2026-05-14"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import static org.junit.jupiter.api.Assertions.*;

class DatePickerTest extends PlaygroundTest {
    @Test
    void customCalendar() {
        driver.get(BASE_URL + "/lab/web/playground/date-picker");
        driver.findElement(By.id("open-calendar")).click();
        while (!driver.findElement(By.id("cal-month")).getText().equals("May 2026")) {
            driver.findElement(By.id("cal-next")).click();
        }
        driver.findElement(By.cssSelector("[data-date='2026-05-14']")).click();
        assertEquals("Picked 2026-05-14", driver.findElement(By.id("picked-date")).getText());
    }
}
`,
    },
  },
];

import type { PlaygroundElement } from "./types";

const W = "Waits & dynamic content";
const F = "Files & links";

export const dynamicFiles: PlaygroundElement[] = [
  {
    slug: "waits", title: "Waits", group: W,
    summary: "A spinner before data, a button that enables itself, text that changes, and an element that appears late.",
    tasks: ["Load the browsers and wait for the list (2 s)", "Start the timer and click the button once it enables (3 s)", "Click Process and wait for “Done” (2 s)", "Reveal the message and wait for it (2.5 s)"],
    tips: ["Never sleep for a fixed time: wait for the condition you need.", "Playwright's expect() retries until the condition holds or the timeout (5 s by default) runs out.", "Selenium: WebDriverWait with an expected condition. Avoid mixing a long implicit wait with explicit waits."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_waits(page: Page):
    page.goto("/lab/web/playground/waits")
    page.click("#load-data")
    expect(page.locator("#spinner")).to_be_visible()
    expect(page.locator(".data-item")).to_have_count(3)
    expect(page.locator("#spinner")).to_be_hidden()

    page.click("#start-timer")
    expect(page.locator("#delayed-button")).to_be_enabled()  # waits up to 5 s
    page.click("#delayed-button")
    expect(page.locator("#status-text")).to_have_text("Delayed button clicked")

    page.click("#change-text")
    expect(page.locator("#status-text")).to_have_text("Done")
    page.click("#reveal")
    expect(page.locator("#hidden-message")).to_have_text("Thanks for waiting!")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("waits", async ({ page }) => {
  await page.goto("/lab/web/playground/waits");
  await page.click("#load-data");
  await expect(page.locator("#spinner")).toBeVisible();
  await expect(page.locator(".data-item")).toHaveCount(3);
  await expect(page.locator("#spinner")).toBeHidden();

  await page.click("#start-timer");
  await expect(page.locator("#delayed-button")).toBeEnabled(); // waits up to 5 s
  await page.click("#delayed-button");
  await expect(page.locator("#status-text")).toHaveText("Delayed button clicked");

  await page.click("#change-text");
  await expect(page.locator("#status-text")).toHaveText("Done");
  await page.click("#reveal");
  await expect(page.locator("#hidden-message")).toHaveText("Thanks for waiting!");
});
`,
      sel_py: `from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = "http://localhost:3000"


def test_waits(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/waits")
    wait = WebDriverWait(driver, 6)

    driver.find_element(By.ID, "load-data").click()
    wait.until(lambda d: len(d.find_elements(By.CLASS_NAME, "data-item")) == 3)

    driver.find_element(By.ID, "start-timer").click()
    wait.until(EC.element_to_be_clickable((By.ID, "delayed-button"))).click()
    assert driver.find_element(By.ID, "status-text").text == "Delayed button clicked"

    driver.find_element(By.ID, "change-text").click()
    wait.until(EC.text_to_be_present_in_element((By.ID, "status-text"), "Done"))
    driver.find_element(By.ID, "reveal").click()
    message = wait.until(EC.visibility_of_element_located((By.ID, "hidden-message")))
    assert message.text == "Thanks for waiting!"
`,
      sel_java: `import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import static org.junit.jupiter.api.Assertions.*;

class WaitsTest extends PlaygroundTest {
    @Test
    void waits() {
        driver.get(BASE_URL + "/lab/web/playground/waits");
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(6));

        driver.findElement(By.id("load-data")).click();
        wait.until(ExpectedConditions.numberOfElementsToBe(By.className("data-item"), 3));

        driver.findElement(By.id("start-timer")).click();
        wait.until(ExpectedConditions.elementToBeClickable(By.id("delayed-button"))).click();
        assertEquals("Delayed button clicked", driver.findElement(By.id("status-text")).getText());

        driver.findElement(By.id("change-text")).click();
        wait.until(ExpectedConditions.textToBe(By.id("status-text"), "Done"));
        driver.findElement(By.id("reveal")).click();
        assertEquals("Thanks for waiting!",
            wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("hidden-message"))).getText());
    }
}
`,
    },
  },
  {
    slug: "infinite-scroll", title: "Infinite scroll", group: W,
    summary: "A feed that loads 10 more items each time you scroll to its bottom, up to 50.",
    tasks: ["Count the items before scrolling", "Scroll once and wait for 20 items", "Keep scrolling until “All 50 loaded”", "Read the text of the last item"],
    tips: ["Scroll the container that actually scrolls (here #feed), not the window.", "After each scroll, wait for the item count to grow before scrolling again.", "Put a limit on your loop so a broken feed can't hang the test."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_infinite_scroll(page: Page):
    page.goto("/lab/web/playground/infinite-scroll")
    items = page.locator(".feed-item")
    expect(items).to_have_count(10)
    for expected in (20, 30, 40, 50):
        page.locator("#feed").evaluate("el => el.scrollTo(0, el.scrollHeight)")
        expect(items).to_have_count(expected)
    expect(page.locator("#feed-status")).to_have_text("All 50 loaded")
    expect(items.last).to_have_text("Build #1050 finished")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("infinite scroll", async ({ page }) => {
  await page.goto("/lab/web/playground/infinite-scroll");
  const items = page.locator(".feed-item");
  await expect(items).toHaveCount(10);
  for (const expected of [20, 30, 40, 50]) {
    await page.locator("#feed").evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await expect(items).toHaveCount(expected);
  }
  await expect(page.locator("#feed-status")).toHaveText("All 50 loaded");
  await expect(items.last()).toHaveText("Build #1050 finished");
});
`,
      sel_py: `from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = "http://localhost:3000"


def test_infinite_scroll(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/infinite-scroll")
    feed = driver.find_element(By.ID, "feed")
    count = lambda d: len(d.find_elements(By.CLASS_NAME, "feed-item"))  # noqa: E731
    WebDriverWait(driver, 5).until(lambda d: count(d) == 10)
    for expected in (20, 30, 40, 50):
        driver.execute_script("arguments[0].scrollTop = arguments[0].scrollHeight", feed)
        WebDriverWait(driver, 5).until(lambda d: count(d) == expected)
    assert driver.find_element(By.ID, "feed-status").text == "All 50 loaded"
    assert driver.find_elements(By.CLASS_NAME, "feed-item")[-1].text == "Build #1050 finished"
`,
      sel_java: `import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import static org.junit.jupiter.api.Assertions.*;

class InfiniteScrollTest extends PlaygroundTest {
    @Test
    void infiniteScroll() {
        driver.get(BASE_URL + "/lab/web/playground/infinite-scroll");
        By item = By.className("feed-item");
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(5));
        wait.until(ExpectedConditions.numberOfElementsToBe(item, 10));
        WebElement feed = driver.findElement(By.id("feed"));
        for (int expected : new int[] {20, 30, 40, 50}) {
            ((JavascriptExecutor) driver).executeScript("arguments[0].scrollTop = arguments[0].scrollHeight", feed);
            wait.until(ExpectedConditions.numberOfElementsToBe(item, expected));
        }
        assertEquals("All 50 loaded", driver.findElement(By.id("feed-status")).getText());
        List<WebElement> items = driver.findElements(item);
        assertEquals("Build #1050 finished", items.get(items.size() - 1).getText());
    }
}
`,
    },
  },
  {
    slug: "dynamic-ids", title: "Dynamic ids", group: W,
    summary: "A sign-in form whose ids and classes change on every load. Find things another way.",
    tasks: ["Reload twice and see the ids change", "Sign in using labels, names or the test id, not ids", "Try a wrong password and read the message"],
    tips: ["Generated ids (user-x7k2p) break on the next build. Prefer labels, roles, names and data-testid.", "Playwright's get_by_label / get_by_role / get_by_test_id match what users and developers rely on.", "If you must match a generated id, match its stable prefix: [id^='user-']."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_dynamic_ids(page: Page):
    page.goto("/lab/web/playground/dynamic-ids")
    page.get_by_label("Username").fill("tester")
    page.get_by_label("Password").fill("Pass1234")
    page.get_by_test_id("sign-in").click()
    expect(page.get_by_role("status")).to_have_text("Welcome back, tester")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("dynamic ids", async ({ page }) => {
  await page.goto("/lab/web/playground/dynamic-ids");
  await page.getByLabel("Username").fill("tester");
  await page.getByLabel("Password").fill("Pass1234");
  await page.getByTestId("sign-in").click();
  await expect(page.getByRole("status")).toHaveText("Welcome back, tester");
});
`,
      sel_py: `from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_dynamic_ids(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/dynamic-ids")
    driver.find_element(By.NAME, "username").send_keys("tester")
    driver.find_element(By.CSS_SELECTOR, "input[id^='pass-']").send_keys("Pass1234")
    driver.find_element(By.CSS_SELECTOR, "[data-testid='sign-in']").click()
    assert driver.find_element(By.CSS_SELECTOR, "[role='status']").text == "Welcome back, tester"
`,
      sel_java: `import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import static org.junit.jupiter.api.Assertions.*;

class DynamicIdsTest extends PlaygroundTest {
    @Test
    void dynamicIds() {
        driver.get(BASE_URL + "/lab/web/playground/dynamic-ids");
        driver.findElement(By.name("username")).sendKeys("tester");
        driver.findElement(By.cssSelector("input[id^='pass-']")).sendKeys("Pass1234");
        driver.findElement(By.cssSelector("[data-testid='sign-in']")).click();
        assertEquals("Welcome back, tester", driver.findElement(By.cssSelector("[role='status']")).getText());
    }
}
`,
    },
  },
  {
    slug: "file-upload", title: "File upload", group: F,
    summary: "A single upload with a size limit, a multiple upload, and a styled button over a hidden input.",
    tasks: ["Upload one small file and check its name and size", "Upload a file over 1 MB and read the error", "Upload two files at once", "Upload through the styled button"],
    tips: ["Never click the file input: the native file dialog can't be automated. Set the file on the input directly.", "Hidden file inputs still accept files: target the input, not the pretty button.", "Selenium needs a real path on the machine running the browser."],
    snippets: {
      pw_py: `from playwright.sync_api import Page, expect


def test_file_upload(page: Page):
    page.goto("/lab/web/playground/file-upload")
    page.set_input_files("#file-single", files=[{"name": "report.txt", "mimeType": "text/plain", "buffer": b"x" * 2048}])
    expect(page.locator("#file-name")).to_have_text("report.txt (2 KB)")

    big = {"name": "video.mp4", "mimeType": "video/mp4", "buffer": b"0" * (2 * 1024 * 1024)}
    page.set_input_files("#file-single", files=[big])
    expect(page.locator("#file-error")).to_have_text("video.mp4 is larger than 1 MB")

    page.set_input_files("#file-multi", files=[
        {"name": "a.log", "mimeType": "text/plain", "buffer": b"a"},
        {"name": "b.log", "mimeType": "text/plain", "buffer": b"b"},
    ])
    expect(page.locator("#file-list li")).to_have_text(["a.log", "b.log"])

    page.set_input_files("#file-hidden", files=[{"name": "evidence.png", "mimeType": "image/png", "buffer": b"png"}])
    expect(page.locator("#hidden-file-name")).to_have_text("Evidence: evidence.png")
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("file upload", async ({ page }) => {
  await page.goto("/lab/web/playground/file-upload");
  await page.setInputFiles("#file-single", { name: "report.txt", mimeType: "text/plain", buffer: Buffer.alloc(2048, "x") });
  await expect(page.locator("#file-name")).toHaveText("report.txt (2 KB)");

  await page.setInputFiles("#file-single", { name: "video.mp4", mimeType: "video/mp4", buffer: Buffer.alloc(2 * 1024 * 1024) });
  await expect(page.locator("#file-error")).toHaveText("video.mp4 is larger than 1 MB");

  await page.setInputFiles("#file-multi", [
    { name: "a.log", mimeType: "text/plain", buffer: Buffer.from("a") },
    { name: "b.log", mimeType: "text/plain", buffer: Buffer.from("b") },
  ]);
  await expect(page.locator("#file-list li")).toHaveText(["a.log", "b.log"]);

  await page.setInputFiles("#file-hidden", { name: "evidence.png", mimeType: "image/png", buffer: Buffer.from("png") });
  await expect(page.locator("#hidden-file-name")).toHaveText("Evidence: evidence.png");
});
`,
      sel_py: `from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_file_upload(driver, tmp_path):
    report = tmp_path / "report.txt"
    report.write_bytes(b"x" * 2048)
    driver.get(f"{BASE_URL}/lab/web/playground/file-upload")
    driver.find_element(By.ID, "file-single").send_keys(str(report))
    assert driver.find_element(By.ID, "file-name").text == "report.txt (2 KB)"

    a, b = tmp_path / "a.log", tmp_path / "b.log"
    a.write_text("a")
    b.write_text("b")
    driver.find_element(By.ID, "file-multi").send_keys(f"{a}\\n{b}")  # one path per line
    assert [li.text for li in driver.find_elements(By.CSS_SELECTOR, "#file-list li")] == ["a.log", "b.log"]

    driver.find_element(By.ID, "file-hidden").send_keys(str(report))  # hidden inputs still take files
    assert driver.find_element(By.ID, "hidden-file-name").text == "Evidence: report.txt"
`,
      sel_java: `import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import static org.junit.jupiter.api.Assertions.*;

class FileUploadTest extends PlaygroundTest {
    @Test
    void fileUpload() throws Exception {
        Path report = Files.createTempFile("report", ".txt");
        Files.write(report, new byte[2048]);
        driver.get(BASE_URL + "/lab/web/playground/file-upload");
        driver.findElement(By.id("file-single")).sendKeys(report.toString());
        assertEquals(report.getFileName() + " (2 KB)", driver.findElement(By.id("file-name")).getText());

        driver.findElement(By.id("file-hidden")).sendKeys(report.toString()); // hidden inputs still take files
        assertEquals("Evidence: " + report.getFileName(), driver.findElement(By.id("hidden-file-name")).getText());
    }
}
`,
    },
  },
  {
    slug: "file-download", title: "File download", group: F,
    summary: "Buttons that generate and download a CSV and a text file.",
    tasks: ["Download test-results.csv and check its name", "Read the file and count the failed tests", "Download the release notes and check the first line"],
    tips: ["Check the downloaded file's content, not just that a download started.", "Playwright gives you the download object; Selenium needs Chrome's download folder set before the browser starts.", "Downloads take time: wait for the file to exist and finish before reading it."],
    snippets: {
      pw_py: `from playwright.sync_api import Page


def test_file_download(page: Page):
    page.goto("/lab/web/playground/file-download")
    with page.expect_download() as info:
        page.click("#download-csv")
    download = info.value
    assert download.suggested_filename == "test-results.csv"

    with open(download.path(), encoding="utf-8") as f:
        rows = f.read().strip().splitlines()[1:]  # skip the header
    assert len(rows) == 3
    assert sum(1 for r in rows if r.endswith(",Failed")) == 1
`,
      pw_ts: `import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test("file download", async ({ page }) => {
  await page.goto("/lab/web/playground/file-download");
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#download-csv")]);
  expect(download.suggestedFilename()).toBe("test-results.csv");

  const rows = readFileSync(await download.path(), "utf8").trim().split("\\n").slice(1); // skip the header
  expect(rows).toHaveLength(3);
  expect(rows.filter((r) => r.endsWith(",Failed"))).toHaveLength(1);
});
`,
      sel_py: `import time

from selenium import webdriver
from selenium.webdriver.common.by import By

BASE_URL = "http://localhost:3000"


def test_file_download(tmp_path):
    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")
    options.add_argument("--window-size=1280,900")  # a small default window can hide the button
    options.add_experimental_option("prefs", {"download.default_directory": str(tmp_path)})
    driver = webdriver.Chrome(options=options)  # the download folder must be set at start-up
    try:
        driver.get(f"{BASE_URL}/lab/web/playground/file-download")
        driver.implicitly_wait(5)
        driver.find_element(By.ID, "download-csv").click()
        target = tmp_path / "test-results.csv"
        for _ in range(50):  # wait up to 5 s for the file to finish
            if target.exists():
                break
            time.sleep(0.1)
        rows = target.read_text().strip().splitlines()[1:]
        assert len(rows) == 3
        assert sum(1 for r in rows if r.endswith(",Failed")) == 1
    finally:
        driver.quit()
`,
      sel_java: `import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import static org.junit.jupiter.api.Assertions.*;

class FileDownloadTest extends PlaygroundTest {
    @Test
    void fileDownload() throws Exception {
        Path folder = Files.createTempDirectory("downloads");
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless=new", "--window-size=1280,900");
        options.setExperimentalOption("prefs", Map.of("download.default_directory", folder.toString()));
        WebDriver downloader = new ChromeDriver(options); // the download folder must be set at start-up
        try {
            downloader.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));
            downloader.get(BASE_URL + "/lab/web/playground/file-download");
            downloader.findElement(By.id("download-csv")).click();
            Path file = folder.resolve("test-results.csv");
            for (int i = 0; i < 50 && !Files.exists(file); i++) Thread.sleep(100);
            List<String> rows = Files.readAllLines(file);
            assertEquals(4, rows.size()); // header + 3 tests
            assertEquals(1, rows.stream().filter(r -> r.endsWith(",Failed")).count());
        } finally {
            downloader.quit();
        }
    }
}
`,
    },
  },
  {
    slug: "links", title: "Broken links and images", group: F,
    summary: "Four links with different HTTP statuses and two images, one of them broken.",
    tasks: ["Collect every link's href", "Request each one and record its status", "Find the broken ones (status 400 or more)", "Find the image that failed to load"],
    tips: ["You don't need to click links to check them: request each href and look at the status.", "Don't follow redirects if you want to see the 301 itself.", "A broken image is still in the DOM: check naturalWidth (0 means it didn't load)."],
    snippets: {
      pw_py: `from playwright.sync_api import Page


def test_broken_links_and_images(page: Page):
    page.goto("/lab/web/playground/links")
    page.wait_for_selector("#link-ok")
    statuses = {}
    for link in page.locator("a[id^='link-']").all():
        href = link.get_attribute("href")
        statuses[link.get_attribute("id")] = page.request.get(href, max_redirects=0).status
    assert statuses == {"link-ok": 200, "link-404": 404, "link-500": 500, "link-301": 301}

    loaded = "img => img.complete ? img.naturalWidth : new Promise(r => { img.onload = () => r(img.naturalWidth); img.onerror = () => r(0); })"
    assert page.locator("#img-ok").evaluate(loaded) > 0
    assert page.locator("#img-broken").evaluate(loaded) == 0
`,
      pw_ts: `import { test, expect } from "@playwright/test";

test("broken links and images", async ({ page }) => {
  await page.goto("/lab/web/playground/links");
  await page.waitForSelector("#link-ok");
  const statuses: Record<string, number> = {};
  for (const link of await page.locator("a[id^='link-']").all()) {
    const response = await page.request.get((await link.getAttribute("href"))!, { maxRedirects: 0 });
    statuses[(await link.getAttribute("id"))!] = response.status();
  }
  expect(statuses).toEqual({ "link-ok": 200, "link-404": 404, "link-500": 500, "link-301": 301 });

  const width = (id: string) => page.locator(id).evaluate((img: HTMLImageElement) =>
    img.complete ? img.naturalWidth : new Promise<number>((r) => { img.onload = () => r(img.naturalWidth); img.onerror = () => r(0); }));
  expect(await width("#img-ok")).toBeGreaterThan(0);
  expect(await width("#img-broken")).toBe(0);
});
`,
      sel_py: `import urllib.error
import urllib.request

from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = "http://localhost:3000"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None  # report the 3xx itself


def status_of(url):
    try:
        return urllib.request.build_opener(NoRedirect).open(url).status
    except urllib.error.HTTPError as e:
        return e.code


def test_broken_links_and_images(driver):
    driver.get(f"{BASE_URL}/lab/web/playground/links")
    links = driver.find_elements(By.CSS_SELECTOR, "a[id^='link-']")
    statuses = {a.get_attribute("id"): status_of(a.get_attribute("href")) for a in links}
    assert statuses == {"link-ok": 200, "link-404": 404, "link-500": 500, "link-301": 301}

    for image_id, should_load in (("img-ok", True), ("img-broken", False)):
        img = driver.find_element(By.ID, image_id)
        WebDriverWait(driver, 5).until(lambda d: d.execute_script("return arguments[0].complete", img))
        width = driver.execute_script("return arguments[0].naturalWidth", img)
        assert (width > 0) == should_load
`,
      sel_java: `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebElement;
import static org.junit.jupiter.api.Assertions.*;

class LinksTest extends PlaygroundTest {
    @Test
    void brokenLinks() throws Exception {
        driver.get(BASE_URL + "/lab/web/playground/links");
        // HTTP/1.1: some dev servers drop Java's default HTTP/2 upgrade request
        HttpClient http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1)
                .followRedirects(HttpClient.Redirect.NEVER).build();
        Map<String, Integer> statuses = new HashMap<>();
        for (WebElement a : driver.findElements(By.cssSelector("a[id^='link-']"))) {
            HttpRequest request = HttpRequest.newBuilder(URI.create(a.getDomProperty("href"))).build();
            statuses.put(a.getDomAttribute("id"), http.send(request, HttpResponse.BodyHandlers.discarding()).statusCode());
        }
        assertEquals(Map.of("link-ok", 200, "link-404", 404, "link-500", 500, "link-301", 301), statuses);

        WebElement broken = driver.findElement(By.id("img-broken"));
        JavascriptExecutor js = (JavascriptExecutor) driver;
        for (int i = 0; i < 50 && !Boolean.TRUE.equals(js.executeScript("return arguments[0].complete", broken)); i++) Thread.sleep(100);
        assertEquals(0L, js.executeScript("return arguments[0].naturalWidth", broken));
    }
}
`,
    },
  },
];

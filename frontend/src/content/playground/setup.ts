/** One-time setup the snippets rely on. The checker in e2e/ uses these same files. */
export const SETUP: { title: string; note: string; file: string; lang: string; code: string }[] = [
  {
    title: "Playwright · Python",
    note: "Install with pip install pytest-playwright, then playwright install chromium. Put this next to your tests and run pytest.",
    file: "pytest.ini", lang: "ini",
    code: `[pytest]
addopts = --base-url http://localhost:3000 --browser chromium
`,
  },
  {
    title: "Playwright · TypeScript",
    note: "Create a project with npm init playwright@latest, then point it at the app. Run npx playwright test.",
    file: "playwright.config.ts", lang: "typescript",
    code: `import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL: "http://localhost:3000", acceptDownloads: true },
});
`,
  },
  {
    title: "Selenium · Python",
    note: "Install with pip install selenium pytest. Selenium Manager downloads the right ChromeDriver for you.",
    file: "conftest.py", lang: "python",
    code: `import pytest
from selenium import webdriver


@pytest.fixture
def driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")  # remove to watch the browser
    options.add_argument("--window-size=1280,900")
    driver = webdriver.Chrome(options=options)
    driver.implicitly_wait(5)  # the playground renders after the page loads
    yield driver
    driver.quit()
`,
  },
  {
    title: "Selenium · Java",
    note: "Add selenium-java and junit-jupiter to your Maven or Gradle project. Every Java snippet extends this class.",
    file: "PlaygroundTest.java", lang: "java",
    code: `import java.time.Duration;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

abstract class PlaygroundTest {
    static final String BASE_URL = "http://localhost:3000";
    WebDriver driver;

    @BeforeEach
    void start() {
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless=new", "--window-size=1280,900");
        driver = new ChromeDriver(options);
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));
    }

    @AfterEach
    void stop() {
        driver.quit();
    }
}
`,
  },
];

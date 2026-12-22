export type Platform = "android" | "ios";

export type DeviceState = {
  platform: Platform; orientation: "portrait" | "landscape"; online: boolean; backgrounded: boolean;
  screen: string; title: string; dialog: string | null; logged_in: boolean;
};

export type Provider = { key: string; name: string; platforms: Platform[]; available: boolean; description: string; reason: string | null };

export type MobileInfo = {
  providers: Provider[]; strategies: string[]; account: { email: string; password: string }; scenes: Record<string, string>;
};

export type MobileSummary = {
  slug: string; title: string; kind: "bug_hunt" | "locators" | "appium"; difficulty: string; summary: string;
  technique: string; xp: number; bug_count?: number; platform?: Platform; best_score: number | null;
};

export type Target = { key: string; scene: string; scene_title: string; label: string; points: number };

export type LocatorMission = {
  slug: string; title: string; kind: "locators"; difficulty: string; summary: string; brief: string; technique: string;
  xp: number; platform: Platform; targets: Target[];
};

export type AppiumTask = { slug: string; title: string; kind: "appium"; difficulty: string; xp: number; summary: string; goal: string; starter: string };

export type Match = { xpath: string; tag: string; attrs: Record<string, string>; id: string | null };
export type LocateResult = { count: number; matches: Match[]; error: string | null };

export type LocatorRow = { key: string; label: string; points: number; max: number; matches: number; correct: boolean; note: string | null };
export type LocatorResult = { score: number; rows: LocatorRow[]; xp_awarded: number; best_score: number; new_achievements?: import("./progress").NewBadge[] };

export type RunResult = {
  status: "passed" | "failed" | "error" | "timeout" | "invalid" | "memory" | "output_limit"; message: string | null; output: string;
  passed: number; failed: number; duration_ms: number;
  task: { slug: string; done: boolean; missing: string | null; xp_awarded: number } | null;
};

export const STRATEGY_HINT: Record<string, string> = {
  "id": "search_button  (resource-id on Android, name on iOS)",
  "accessibility id": "Navigate up  (content-desc on Android, name on iOS)",
  "xpath": "//*[@text='Done']",
  "class name": "android.widget.ImageView",
  "-android uiautomator": 'new UiSelector().text("Search")',
  "-ios predicate string": "label == 'Search'",
};

export const PLAYGROUND_STARTER = `import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app_package = "com.quickbite.app"
    d = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield d
    d.quit()


def test_login_screen(driver):
    assert driver.find_element(AppiumBy.ID, "title").text == "Welcome to QuickBite"
    driver.find_element(AppiumBy.ID, "email_input").send_keys("alex@quickbite.test")
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Password").send_keys("Bite-1234")
    driver.find_element(AppiumBy.ID, "sign_in_button").click()
    assert "notifications" in driver.find_element(AppiumBy.ID, "permission_message").text
`;

/** Mobile element playground (TouchKit screens), from GET /lab/mobile/playground. */
export type MobileElement = { slug: string; screen: string; title: string; summary: string; tasks: string[]; tips: string[]; android: string; ios: string };
export type MobilePlayground = { app: { package: string; bundle_id: string }; elements: MobileElement[] };

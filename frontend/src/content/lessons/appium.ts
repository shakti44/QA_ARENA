import type { Lesson } from "../types";

const java = String.raw;
const BT = "`";
const APPIUM = "Appium 2 server + java-client 9 + Android emulator or device";

export const appiumLessons: Lesson[] = [
  {
    slug: "appium-architecture-and-drivers",
    title: "Appium architecture and drivers",
    minutes: 13,
    objectives: ["Explain how a test command reaches a phone", "Install Appium 2 and its drivers", "Know UiAutomator2 and XCUITest"],
    blocks: [
      { type: "p", text: "**Appium** is an open-source server that automates native, hybrid and mobile-web apps on Android and iOS using the **W3C WebDriver protocol**, the same protocol Selenium uses. If you know Selenium, most concepts carry over." },
      { type: "code", lang: "text", caption: "How a tap travels", code: "Your test (Java/Python/JS client)\n        │  HTTP + JSON (W3C WebDriver)\n        ▼\nAppium server (Node.js, port 4723)\n        │  routes the session to a driver\n        ▼\nDriver: UiAutomator2 (Android) / XCUITest (iOS)\n        │  installs a helper app on the device\n        ▼\nGoogle UiAutomator2 / Apple XCTest frameworks\n        │\n        ▼\nThe app on the emulator, simulator or real device" },
      { type: "table", head: ["Driver", "Platform", "Underlying framework"], rows: [
        ["UiAutomator2", "Android", "Google's UiAutomator2"],
        ["Espresso", "Android", "Google's Espresso (in-process, faster; needs app build access)"],
        ["XCUITest", "iOS / tvOS", "Apple's XCTest (requires macOS + Xcode)"],
        ["Mac2, Windows, Flutter, …", "Other", "Community and vendor drivers"],
      ] },
      { type: "h", text: "Appium 2 setup" },
      { type: "code", lang: "bash", needs: "Node.js 18+, Android SDK (ANDROID_HOME) and/or Xcode", code: "npm install -g appium\nappium driver install uiautomator2\nappium driver install xcuitest            # macOS only\nappium driver list --installed\nnpm install -g appium-doctor && appium-doctor --android   # checks JAVA_HOME, ANDROID_HOME, adb…\nappium                                    # starts the server on http://127.0.0.1:4723" },
      { type: "list", items: [
        "Appium 2 separates the **server** from **drivers** and **plugins**, which you install individually.",
        "The default base path changed from `/wd/hub` (Appium 1) to `/`.",
        "**Appium Inspector** is a separate desktop app to view the element tree and try locators.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Explain Appium architecture.” Client library → HTTP/W3C → Appium server → driver (UiAutomator2/XCUITest) → native framework → device. “What changed in Appium 2?” Drivers and plugins installed separately, base path `/`, W3C-only capabilities with the `appium:` prefix." },
    ],
    keyPoints: ["Appium = W3C WebDriver server for mobile.", "Drivers: UiAutomator2/Espresso (Android), XCUITest (iOS, needs macOS).", "Appium 2 installs drivers separately; base path is /.", "Appium Inspector explores the element tree."],
    quiz: [
      { q: "Which driver automates iOS apps?", options: ["UiAutomator2", "Espresso", "XCUITest", "ChromeDriver"], answer: 2, why: "Built on Apple's XCTest." },
      { q: "Default Appium 2 server URL path:", options: ["/wd/hub", "/", "/appium", "/api"], answer: 1, why: "Appium 2 dropped /wd/hub as default." },
    ],
  },
  {
    slug: "desired-capabilities",
    title: "Desired capabilities",
    minutes: 11,
    objectives: ["Start a session with options/capabilities", "Know the capabilities you'll set most often", "Launch an installed app vs install an APK"],
    blocks: [
      { type: "p", text: "**Capabilities** tell Appium what session you want: platform, device, app, and behaviour settings. In Appium 2 every non-standard capability needs the `appium:` prefix; the Java client's options classes add it for you." },
      { type: "code", lang: "java", needs: APPIUM, code: java`UiAutomator2Options options = new UiAutomator2Options()
        .setPlatformName("Android")
        .setAutomationName("UiAutomator2")
        .setDeviceName("Pixel_7_API_34")                 // emulator name or any label
        .setUdid("emulator-5554")                        // pick a specific device (adb devices)
        .setApp(System.getProperty("user.dir") + "/apps/shop.apk")   // installs this build
        .setAppWaitActivity("*.MainActivity")
        .setNoReset(false)                               // fresh app data each session
        .setNewCommandTimeout(Duration.ofSeconds(120))
        .setAutoGrantPermissions(true);

AndroidDriver driver = new AndroidDriver(new URL("http://127.0.0.1:4723"), options);` },
      { type: "code", lang: "json", caption: "The same as raw W3C capabilities", code: `{
  "platformName": "Android",
  "appium:automationName": "UiAutomator2",
  "appium:deviceName": "Pixel_7_API_34",
  "appium:udid": "emulator-5554",
  "appium:app": "/path/to/shop.apk",
  "appium:noReset": false,
  "appium:autoGrantPermissions": true
}` },
      { type: "table", head: ["Capability", "Purpose"], rows: [
        ["`platformName`", "Android or iOS (standard W3C, no prefix)"],
        ["`appium:automationName`", "Driver: UiAutomator2, XCUITest, Espresso"],
        ["`appium:app`", "Path/URL of the .apk / .ipa / .app to install"],
        ["`appium:appPackage` + `appium:appActivity`", "Launch an already-installed Android app"],
        ["`appium:bundleId`", "Launch an installed iOS app"],
        ["`appium:udid`", "Target a specific device"],
        ["`appium:noReset` / `appium:fullReset`", "Keep data / uninstall and reinstall"],
        ["`appium:platformVersion`", "OS version (important on device farms)"],
      ] },
      { type: "code", lang: "bash", caption: "Find the package and activity of the app in front", needs: "Android SDK platform-tools", code: "adb shell dumpsys window | grep -E 'mCurrentFocus'\n# mCurrentFocus=Window{... com.example.shop/com.example.shop.MainActivity}" },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What are desired capabilities?” Key/value settings that define the session (platform, driver, device, app, reset behaviour). “noReset vs fullReset?” Keep app data vs uninstall/reinstall. “How do you find appPackage/appActivity?” `adb shell dumpsys window` or the APK manifest." },
    ],
    keyPoints: ["Capabilities define platform, driver, device, app and behaviour.", "Appium 2 needs the appium: prefix (options classes add it).", "app installs a build; appPackage/appActivity or bundleId launch an installed one.", "noReset keeps data; fullReset reinstalls."],
    quiz: [
      { q: "Launch an Android app that's already installed:", options: ["appium:app", "appium:appPackage + appium:appActivity", "appium:bundleId", "browserName"], answer: 1, why: "Package and activity identify the installed app." },
    ],
  },
  {
    slug: "locating-mobile-elements",
    title: "Locating mobile elements",
    minutes: 12,
    objectives: ["Use accessibility id, id, and platform locators", "Inspect apps with Appium Inspector", "Scroll to elements with UiScrollable"],
    blocks: [
      { type: "table", head: ["Strategy", "Android maps to", "iOS maps to", "Speed / stability"], rows: [
        ["`AppiumBy.accessibilityId`", "content-desc", "accessibility identifier", "Best: fast, cross-platform"],
        ["`AppiumBy.id`", "resource-id (`com.shop:id/login`)", "name / identifier", "Good"],
        ["`AppiumBy.androidUIAutomator`", "UiSelector expression", "–", "Powerful (scrolling, text)"],
        ["`AppiumBy.iOSClassChain`", "–", "Class chain query", "Fast iOS alternative to XPath"],
        ["`AppiumBy.iOSNsPredicateString`", "–", "NSPredicate (`label == 'Login'`)", "Fast on iOS"],
        ["`By.xpath`", "XML tree", "XML tree", "Slowest; last resort, especially on iOS"],
      ] },
      { type: "code", lang: "java", needs: APPIUM, code: java`driver.findElement(AppiumBy.accessibilityId("login-button")).click();
driver.findElement(AppiumBy.id("com.example.shop:id/email")).sendKeys("asha@example.com");

// Android: scroll until the element is visible, then return it
WebElement settings = driver.findElement(AppiumBy.androidUIAutomator(
        "new UiScrollable(new UiSelector().scrollable(true))" +
        ".scrollIntoView(new UiSelector().text(\"Privacy settings\"))"));
settings.click();

// iOS
driver.findElement(AppiumBy.iOSNsPredicateString("type == 'XCUIElementTypeButton' AND label == 'Checkout'")).click();
driver.findElement(AppiumBy.iOSClassChain("**/XCUIElementTypeCell[${BT}name CONTAINS 'Order'${BT}][1]")).click();` },
      { type: "callout", tone: "tip", title: "Ask developers for accessibility ids", text: "Ask for `contentDescription` (Android) and `accessibilityIdentifier` (iOS) on key elements. One locator then works on both platforms, tests get faster and more stable, and the app becomes more accessible. That's the mobile equivalent of `data-testid`." },
      { type: "h", text: "Waits work as in Selenium" },
      { type: "code", lang: "java", needs: APPIUM, code: java`WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
wait.until(ExpectedConditions.visibilityOfElementLocated(AppiumBy.accessibilityId("order-confirmed")));` },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Which locator strategy do you prefer in Appium and why?” Accessibility id: cross-platform, fast, stable. Avoid XPath on iOS (slow tree traversal). Know UiScrollable for scrolling on Android, and predicate/class chain for iOS." },
    ],
    keyPoints: ["Prefer accessibility id, then id.", "Android: UiAutomator selectors (UiScrollable for scrolling).", "iOS: predicate strings and class chains instead of XPath.", "Use Appium Inspector to explore; waits work like Selenium."],
    quiz: [
      { q: "Most recommended cross-platform locator?", options: ["XPath", "accessibilityId", "className", "index"], answer: 1, why: "Fast, stable, works on both platforms." },
    ],
  },
  {
    slug: "gestures-with-w3c-actions",
    title: "Gestures with W3C actions",
    minutes: 12,
    objectives: ["Perform swipe, scroll, long press and pinch with W3C actions", "Use driver-specific mobile: commands", "Know that TouchAction is deprecated"],
    blocks: [
      { type: "p", text: "Older Appium code used `TouchAction` and `MultiTouchAction`. They're **removed** in current clients. Gestures now use **W3C Actions** (pointer input sequences), or driver shortcuts called with `executeScript(\"mobile: ...\")`." },
      { type: "h", text: "Swipe up with W3C actions" },
      { type: "code", lang: "java", needs: APPIUM, code: java`Dimension size = driver.manage().window().getSize();
int x = size.width / 2;
int startY = (int) (size.height * 0.8);
int endY = (int) (size.height * 0.2);

PointerInput finger = new PointerInput(PointerInput.Kind.TOUCH, "finger");
Sequence swipe = new Sequence(finger, 1)
        .addAction(finger.createPointerMove(Duration.ZERO, PointerInput.Origin.viewport(), x, startY))
        .addAction(finger.createPointerDown(PointerInput.MouseButton.LEFT.asArg()))
        .addAction(finger.createPointerMove(Duration.ofMillis(600), PointerInput.Origin.viewport(), x, endY))
        .addAction(finger.createPointerUp(PointerInput.MouseButton.LEFT.asArg()));
driver.perform(List.of(swipe));` },
      { type: "h", text: "Driver shortcuts" },
      { type: "code", lang: "java", needs: APPIUM, code: java`WebElement list = driver.findElement(AppiumBy.id("com.example.shop:id/products"));

// Android (UiAutomator2)
driver.executeScript("mobile: swipeGesture", Map.of(
        "elementId", ((RemoteWebElement) list).getId(), "direction", "up", "percent", 0.75));
driver.executeScript("mobile: longClickGesture", Map.of(
        "elementId", ((RemoteWebElement) item).getId(), "duration", 1500));
driver.executeScript("mobile: pinchOpenGesture", Map.of(
        "elementId", ((RemoteWebElement) photo).getId(), "percent", 0.5));

// iOS (XCUITest)
driver.executeScript("mobile: swipe", Map.of("direction", "up"));
driver.executeScript("mobile: touchAndHold", Map.of("elementId", ((RemoteWebElement) item).getId(), "duration", 1.5));` },
      { type: "table", head: ["Other device actions", "Java client call"], rows: [
        ["Hide keyboard", "`driver.hideKeyboard()`"],
        ["Back button (Android)", "`driver.navigate().back()` or `pressKey(new KeyEvent(AndroidKey.BACK))`"],
        ["Rotate", "`driver.rotate(ScreenOrientation.LANDSCAPE)`"],
        ["Background the app", "`driver.runAppInBackground(Duration.ofSeconds(5))`"],
        ["Restart the app", "`driver.terminateApp(id)` then `driver.activateApp(id)`"],
        ["Deep link", "`driver.executeScript(\"mobile: deepLink\", Map.of(\"url\", \"shop://orders/58213\", \"package\", id))`"],
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you swipe or scroll in Appium?” W3C Actions with a touch PointerInput (down → move → up), `mobile:` gesture commands, or UiScrollable for scrolling to an element on Android. Mentioning that TouchAction is deprecated shows you're current." },
    ],
    keyPoints: ["TouchAction is gone; use W3C Actions (PointerInput sequences).", "mobile: swipeGesture / longClickGesture / pinch… for Android; mobile: swipe / touchAndHold for iOS.", "Device actions: hideKeyboard, back, rotate, background, deep links.", "Calculate coordinates from window size, not fixed pixels."],
    quiz: [
      { q: "Modern way to perform a swipe:", options: ["TouchAction.press().moveTo()", "W3C Actions with a touch PointerInput", "Robot class", "JavascriptExecutor scroll"], answer: 1, why: "TouchAction was removed from current clients." },
    ],
  },
  {
    slug: "native-hybrid-and-webview-contexts",
    title: "Native, hybrid and webview contexts",
    minutes: 10,
    objectives: ["Tell native, hybrid and mobile-web apps apart", "Switch into a webview context", "Run mobile-web tests in Chrome/Safari"],
    blocks: [
      { type: "table", head: ["Type", "Built with", "Automate with"], rows: [
        ["Native", "Kotlin/Java (Android), Swift (iOS)", "Native locators (accessibility id, id…)"],
        ["Hybrid", "Native shell + web pages in a WebView (Ionic, Cordova, in-app help pages)", "Native context, then switch to WEBVIEW for web content"],
        ["Mobile web", "A website in the mobile browser", "Chrome/Safari with `browserName`; CSS/XPath as on desktop"],
      ] },
      { type: "code", lang: "java", needs: APPIUM, code: java`System.out.println(driver.getContextHandles());   // [NATIVE_APP, WEBVIEW_com.example.shop]

driver.findElement(AppiumBy.accessibilityId("help")).click();
new WebDriverWait(driver, Duration.ofSeconds(10))
        .until(d -> ((SupportsContextSwitching) d).getContextHandles().size() > 1);

driver.context("WEBVIEW_com.example.shop");      // now CSS selectors work on the web page
driver.findElement(By.cssSelector("input[name='question']")).sendKeys("refund");
driver.context("NATIVE_APP");                    // back to native elements` },
      { type: "list", items: [
        "Android webviews must be **debuggable** (`WebView.setWebContentsDebuggingEnabled(true)` in debug builds) to be automatable.",
        "Appium needs a matching **Chromedriver** for the WebView's Chrome version; `--allow-insecure chromedriver_autodownload` lets it fetch one.",
        "Mobile web: set `browserName` to `Chrome` (Android) or `Safari` (iOS) instead of `app`.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you automate a hybrid app?” `getContextHandles()`, switch to the WEBVIEW context, use web locators, switch back to NATIVE_APP. Mention debuggable WebViews and Chromedriver version matching as common blockers." },
    ],
    keyPoints: ["Native, hybrid (native + WebView) and mobile web.", "getContextHandles() and context(name) switch between NATIVE_APP and WEBVIEW_*.", "WebViews must be debuggable; Chromedriver must match.", "Mobile web uses browserName instead of app."],
    quiz: [
      { q: "CSS selectors don't work inside an in-app web page. Why?", options: ["Wrong capability", "Still in NATIVE_APP context", "XPath required", "Appium can't do it"], answer: 1, why: "Switch to the WEBVIEW context first." },
    ],
  },
  {
    slug: "real-devices-emulators-and-device-farms",
    title: "Real devices, emulators and device farms",
    minutes: 11,
    objectives: ["Compare emulators, simulators and real devices", "Choose a device coverage matrix", "Run tests on a cloud device farm and in CI"],
    blocks: [
      { type: "table", head: ["", "Emulator / simulator", "Real device"], rows: [
        ["Cost", "Free", "Devices or cloud subscription"],
        ["Speed to start", "Fast to create, slower to run", "Ready, realistic speed"],
        ["Fidelity", "Good for most UI logic", "Real performance, battery, sensors, network, OEM skins"],
        ["Good for", "Development, PR checks, CI", "Release sign-off, hardware features, performance"],
        ["Can't test well", "Camera, fingerprint, push notifications (partly), real network", "—"],
      ] },
      { type: "h", text: "Picking devices" },
      { type: "list", items: [
        "Use **analytics**: the top devices, OS versions and screen sizes your users have.",
        "Cover the **minimum supported OS**, the latest OS, and one in between.",
        "Include a small screen, a large screen/tablet, and at least one popular OEM skin (Samsung, Xiaomi).",
        "Run the full suite on 1–2 reference devices; smoke on the wider matrix.",
      ] },
      { type: "h", text: "Device farms" },
      { type: "p", text: "Cloud farms (BrowserStack App Automate, Sauce Labs, LambdaTest, AWS Device Farm, Firebase Test Lab) host real devices. You upload the app build, then point the same Appium code at their hub URL with their capabilities and credentials from environment variables." },
      { type: "code", lang: "java", needs: APPIUM + " + a device-farm account", code: java`UiAutomator2Options options = new UiAutomator2Options()
        .setPlatformVersion("14")
        .setDeviceName("Samsung Galaxy S23")
        .setApp("bs://<uploaded-app-id>");
options.setCapability("bstack:options", Map.of(
        "userName", System.getenv("BS_USER"),
        "accessKey", System.getenv("BS_KEY"),
        "projectName", "Shop app", "buildName", "build-" + System.getenv("BUILD_NUMBER")));
AndroidDriver driver = new AndroidDriver(new URL("https://hub.browserstack.com/wd/hub"), options);` },
      { type: "h", text: "Mobile-specific test ideas" },
      { type: "list", items: [
        "Interruptions: incoming call, notification, low battery, backgrounding and resuming.",
        "Network: offline, flaky 3G, switching Wi-Fi ↔ mobile data.",
        "Permissions denied, then granted later from Settings.",
        "Rotation, dark mode, large font sizes, different languages.",
        "Install/upgrade from the previous version with existing data.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Emulator or real device?” Both: emulators for speed and CI, real devices for fidelity and release sign-off; pick the matrix from analytics. Then list mobile-only test ideas (interruptions, network, permissions, upgrade), which separates mobile testers from web testers." },
    ],
    keyPoints: ["Emulators for speed and CI; real devices for fidelity.", "Choose devices from analytics: min/latest OS, screen sizes, OEM skins.", "Device farms run the same Appium code via their hub URL.", "Test interruptions, network, permissions, rotation and upgrades."],
    quiz: [
      { q: "Best evidence for choosing which devices to test on:", options: ["The newest phones", "User analytics", "The tester's own phone", "Alphabetical order"], answer: 1, why: "Cover what your users actually use." },
    ],
  },
];

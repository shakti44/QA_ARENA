import type { Lesson } from "../types";

const sh = String.raw;
const ADB = "Android SDK platform-tools";
const APPIUM = "Appium 2 server + java-client 9 + Android emulator or device";

/** Debugging with adb, and controlling the app's lifecycle from tests. */
export const appiumMore: Lesson[] = [
  {
    slug: "debugging-android-with-adb-and-logcat",
    title: "Debugging Android with adb and logcat",
    minutes: 11,
    objectives: [
      "Use adb to inspect devices, install apps and control them",
      "Read and filter logcat to find crashes",
      "Collect evidence for a mobile bug report",
    ],
    blocks: [
      { type: "p", text: "**adb** (Android Debug Bridge) is the command-line tool for talking to Android devices and emulators. Appium uses it behind the scenes, and testers use it directly to set up state, reproduce bugs and collect logs." },
      { type: "h", text: "Everyday commands" },
      { type: "code", lang: "bash", needs: ADB, code: sh`adb devices                                   # list connected devices / emulators
adb -s emulator-5554 shell                    # open a shell on one specific device
adb install -r app-debug.apk                  # install, or reinstall keeping data
adb uninstall com.shop.app
adb shell pm list packages | grep shop        # find the package name
adb shell pm clear com.shop.app               # wipe app data: a fresh-install state
adb shell am force-stop com.shop.app          # kill the app
adb shell am start -n com.shop.app/.MainActivity          # launch an activity
adb shell dumpsys window | grep -E 'mCurrentFocus'        # which screen is showing (appPackage/appActivity)` },
      { type: "callout", tone: "tip", title: "Finding appPackage and appActivity", text: "Open the app on the device, then run the `dumpsys window` command above. The focused window shows `package/activity`, exactly the two capabilities Appium needs." },
      { type: "h", text: "Setting up state" },
      { type: "code", lang: "bash", needs: ADB, code: sh`adb shell pm grant com.shop.app android.permission.CAMERA    # pre-grant a permission
adb shell pm revoke com.shop.app android.permission.CAMERA   # test the denied path
adb shell svc wifi disable                                    # network off (on most devices/emulators)
adb shell settings put system screen_off_timeout 600000      # keep the screen on
adb shell input text "qa@example.com"                       # type into the focused field
adb emu geo fix 73.8567 18.5204                               # emulator only: set GPS location` },
      { type: "h", text: "logcat: the device's log" },
      { type: "p", text: "Every app and system service writes to **logcat**. When an app crashes, the stack trace is there." },
      { type: "code", lang: "bash", needs: ADB, code: sh`adb logcat -c                                  # clear old logs before reproducing
adb logcat *:E                                 # errors only
adb logcat --pid=$(adb shell pidof com.shop.app)   # only this app's process
adb logcat -d > crash.txt                      # dump the current log to a file and exit` },
      { type: "code", lang: "text", caption: "What a crash looks like", code: sh`E AndroidRuntime: FATAL EXCEPTION: main
E AndroidRuntime: Process: com.shop.app, PID: 8123
E AndroidRuntime: java.lang.NullPointerException: Attempt to invoke virtual method
E AndroidRuntime:   'java.lang.String com.shop.model.Cart.getCoupon()' on a null object reference
E AndroidRuntime:   at com.shop.ui.CheckoutFragment.applyCoupon(CheckoutFragment.java:142)` },
      { type: "p", text: "Search for `FATAL EXCEPTION` (crashes) and `ANR` (“Application Not Responding”, a frozen main thread). Attach the relevant lines, not the whole log, to the bug report." },
      { type: "h", text: "Evidence for bug reports" },
      { type: "code", lang: "bash", needs: ADB, code: sh`adb exec-out screencap -p > screen.png         # screenshot
adb shell screenrecord /sdcard/bug.mp4         # record (Ctrl+C to stop, max 3 minutes)
adb pull /sdcard/bug.mp4 .
adb shell getprop ro.build.version.release     # Android version for the report
adb shell getprop ro.product.model             # device model` },
    ],
    keyPoints: [
      "adb lists devices, installs apps, clears data, launches activities and finds appPackage/appActivity.",
      "pm grant/revoke and svc commands set up permissions and network states for tests.",
      "logcat holds crash stack traces: clear it, reproduce, then filter by errors or the app's PID.",
      "screencap, screenrecord and getprop collect bug-report evidence.",
    ],
    quiz: [
      { q: "Which command gives an app a fresh-install state without reinstalling it?", options: ["adb reboot", "adb shell pm clear <package>", "adb logcat -c", "adb devices"], answer: 1, why: "pm clear wipes the app's data and cache." },
      { q: "In logcat, which text marks an app crash?", options: ["I/ActivityManager", "FATAL EXCEPTION", "D/OpenGL", "W/Settings"], answer: 1, why: "AndroidRuntime logs FATAL EXCEPTION with the stack trace." },
    ],
  },
  {
    slug: "app-lifecycle-permissions-and-deep-links",
    title: "App lifecycle, permissions and deep links",
    minutes: 10,
    objectives: [
      "Send the app to the background, restart it and check its state from a test",
      "Control permissions and resets with capabilities",
      "Open screens directly with deep links",
    ],
    blocks: [
      { type: "p", text: "Many mobile bugs appear when the app is interrupted: sent to the background, killed and restored, or opened from a link. Appium can create all of these states from a test." },
      { type: "h", text: "Background, terminate and activate" },
      { type: "code", lang: "java", needs: APPIUM, code: sh`String app = "com.shop.app";

driver.runAppInBackground(Duration.ofSeconds(5));   // like pressing Home, then coming back
assertTrue(cartPage.isItemShown("Wireless Mouse"));  // the cart survived

driver.terminateApp(app);                            // kill it
assertEquals(ApplicationState.NOT_RUNNING, driver.queryAppState(app));
driver.activateApp(app);                             // launch again
assertTrue(loginPage.isDisplayed() || homePage.isDisplayed());` },
      { type: "p", text: "Combine these with half-finished work: fill a form, background the app, come back and check nothing was lost." },
      { type: "h", text: "Permissions and resets" },
      { type: "table", head: ["Capability", "Effect"], rows: [
        ["`appium:autoGrantPermissions` (Android)", "Grants every permission the app declares at install, so dialogs don't interrupt tests"],
        ["`appium:autoAcceptAlerts` (iOS)", "Accepts system alerts such as permission prompts"],
        ["`appium:noReset`", "Keeps app data between sessions (stay logged in)"],
        ["`appium:fullReset`", "Uninstalls and reinstalls: a truly fresh start"],
      ] },
      { type: "p", text: "To test the **denied** path, don't auto-grant: tap “Don't allow” in the dialog with a locator, or revoke with `adb shell pm revoke` before the test, then assert the app explains what it needs." },
      { type: "h", text: "Deep links" },
      { type: "p", text: "A **deep link** opens a specific screen (`shopapp://orders/105` or an https app link). Tests use them to skip slow navigation, and testers must check them as a feature: right screen, login required where needed, invalid IDs handled." },
      { type: "code", lang: "java", needs: APPIUM, code: sh`// Android (UiAutomator2)
driver.executeScript("mobile: deepLink", Map.of(
    "url", "shopapp://orders/105",
    "package", "com.shop.app"));

// iOS (XCUITest)
driver.executeScript("mobile: deepLink", Map.of(
    "url", "shopapp://orders/105",
    "bundleId", "com.shop.app"));` },
      { type: "code", lang: "bash", needs: ADB, caption: "The same from the command line", code: sh`adb shell am start -W -a android.intent.action.VIEW -d "shopapp://orders/105" com.shop.app` },
      { type: "callout", tone: "interview", title: "Deep link test ideas", text: "Logged out (should ask to log in, then continue to the target), app not installed (store or web fallback), someone else's order ID (must be refused), malformed links (no crash), and links opened while the app is already on another screen." },
    ],
    keyPoints: [
      "runAppInBackground, terminateApp, activateApp and queryAppState recreate interruptions.",
      "autoGrantPermissions / autoAcceptAlerts skip dialogs; noReset keeps data; fullReset starts fresh.",
      "mobile: deepLink opens a screen directly; test deep links for auth, bad IDs and fallbacks.",
    ],
    quiz: [
      { q: "Which capability keeps the user logged in between test sessions?", options: ["fullReset", "noReset", "autoGrantPermissions", "newCommandTimeout"], answer: 1, why: "noReset keeps the app's data." },
      { q: "To test the permission-denied path on Android, you should…", options: ["Use autoGrantPermissions", "Leave auto-grant off and deny the dialog, or revoke with adb", "Use fullReset", "It can't be automated"], answer: 1, why: "Auto-granting would skip the very path you want to test." },
    ],
  },
];

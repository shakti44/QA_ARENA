"""Mobile element playground: one TouchKit screen per mobile interaction, with tasks, tips and an Appium Python
test for Android and iOS. Served by GET /lab/mobile/playground. tests/test_mobile_playground.py runs every
snippet in the sandbox against the simulated phone, so none of them goes out untested."""
from dataclasses import asdict, dataclass

ANDROID = '''import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy
{imports}

@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app_package = "com.qaarena.touchkit"
    options.app_activity = ".MainActivity"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "{menu}").click()
    yield driver
    driver.quit()

'''

IOS = '''import pytest
from appium import webdriver
from appium.options.ios import XCUITestOptions
from appium.webdriver.common.appiumby import AppiumBy
{imports}

@pytest.fixture
def driver():
    options = XCUITestOptions()
    options.bundle_id = "com.qaarena.touchkit"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    driver.find_element(AppiumBy.IOS_PREDICATE, "label == '{menu}'").click()
    yield driver
    driver.quit()

'''


@dataclass
class MobileElement:
    slug: str
    screen: str  # TouchKit screen key
    title: str  # also the menu label the fixture taps
    summary: str
    tasks: list
    tips: list
    android: str
    ios: str


def _el(slug, screen, title, summary, tasks, tips, android, ios, android_imports="", ios_imports=""):
    return MobileElement(slug, screen, title, summary, tasks, tips,
                         ANDROID.format(menu=title, imports=android_imports) + android.strip() + "\n",
                         IOS.format(menu=title, imports=ios_imports) + ios.strip() + "\n")


ELEMENTS = [
    _el("scrolling", "scroll", "Scrolling", "A list of 30 countries. Only 8 rows exist on screen at a time.",
        ["Find “Portugal”, which starts off screen, and tap it", "Check the screen says “Picked: Portugal”",
         "Scroll to the very end with gestures and read the position text"],
        ["Android lists only build the rows on screen, so an off-screen row can't be found until you scroll to it.",
         "UiScrollable(...).scrollIntoView(...) scrolls and finds in one locator. mobile: scrollGesture scrolls one step and tells you whether it can scroll further.",
         "On iOS, mobile: scroll with a predicateString scrolls until that element is visible.",
         "Rows are recycled as you scroll: find elements again after each scroll instead of reusing old ones.",
         "Real iOS apps list off-screen cells with visible=false. The simulated phone builds on-screen rows only on both platforms."],
        '''
def test_scroll_into_view(driver):
    row = driver.find_element(AppiumBy.ANDROID_UIAUTOMATOR,
                              'new UiScrollable(new UiSelector().scrollable(true))'
                              '.scrollIntoView(new UiSelector().text("Portugal"))')
    row.click()
    assert driver.find_element(AppiumBy.ID, "picked_country").text == "Picked: Portugal"


def test_scroll_to_the_end_with_gestures(driver):
    can_scroll = True
    while can_scroll:  # find the list again each time: scrolling recycles the rows
        country_list = driver.find_element(AppiumBy.ID, "country_list")
        can_scroll = driver.execute_script("mobile: scrollGesture", {
            "elementId": country_list.id, "direction": "down", "percent": 0.8})
    assert driver.find_element(AppiumBy.ID, "scroll_position").text == "Showing 23–30 of 30"
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Vietnam").is_displayed()
''',
        '''
def test_scroll_to_a_country(driver):
    driver.execute_script("mobile: scroll", {"direction": "down", "predicateString": "label == 'Portugal'"})
    driver.find_element(AppiumBy.IOS_PREDICATE, "label == 'Portugal'").click()
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "picked_country").text == "Picked: Portugal"


def test_scroll_down_and_back_up(driver):
    for _ in range(5):
        country_list = driver.find_element(AppiumBy.ACCESSIBILITY_ID, "country_list")
        driver.execute_script("mobile: scroll", {"elementId": country_list.id, "direction": "down"})
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "scroll_position").text == "Showing 23–30 of 30"
    country_list = driver.find_element(AppiumBy.ACCESSIBILITY_ID, "country_list")
    driver.execute_script("mobile: scroll", {"elementId": country_list.id, "direction": "up"})
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "scroll_position").text == "Showing 18–25 of 30"
'''),
    _el("swipe", "swipe", "Swipe carousel", "Four onboarding cards. Swipe left for the next one; the last has a Get started button.",
        ["Swipe through all four cards and check the indicator says 4 / 4", "Tap Get started", "Swipe back one card with W3C touch actions"],
        ["Swipe direction is the way the finger moves: swiping left shows the next card.",
         "mobile: swipeGesture (Android) and mobile: swipe (iOS) swipe on an element. You don't have to work out coordinates.",
         "W3C actions (ActionBuilder with a touch PointerInput) work everywhere: down, move, up. The old TouchAction class was removed from the Appium Python client.",
         "Use the element's rect to build coordinates, so the swipe still works on other screen sizes."],
        '''
def swipe_on(driver, element, direction):
    """A W3C touch swipe across the middle of an element."""
    r = element.rect
    y = r["y"] + r["height"] // 2
    left, right = r["x"] + r["width"] * 0.2, r["x"] + r["width"] * 0.8
    start, end = (right, left) if direction == "left" else (left, right)
    actions = ActionBuilder(driver, mouse=PointerInput(interaction.POINTER_TOUCH, "finger"))
    actions.pointer_action.move_to_location(start, y).pointer_down().pause(0.1).move_to_location(end, y).release()
    actions.perform()


def test_swipe_through_onboarding(driver):
    for _ in range(3):
        card = driver.find_element(AppiumBy.ID, "onboarding_card")
        driver.execute_script("mobile: swipeGesture", {"elementId": card.id, "direction": "left", "percent": 0.75})
    assert driver.find_element(AppiumBy.ID, "page_indicator").text == "4 / 4"
    driver.find_element(AppiumBy.ID, "get_started_button").click()
    assert driver.find_element(AppiumBy.ID, "onboarding_done").text == "Onboarding complete"


def test_swipe_back_with_w3c_actions(driver):
    swipe_on(driver, driver.find_element(AppiumBy.ID, "onboarding_card"), "left")
    swipe_on(driver, driver.find_element(AppiumBy.ID, "onboarding_card"), "left")
    assert driver.find_element(AppiumBy.ID, "page_indicator").text == "3 / 4"
    swipe_on(driver, driver.find_element(AppiumBy.ID, "onboarding_card"), "right")
    assert driver.find_element(AppiumBy.ID, "page_indicator").text == "2 / 4"
''',
        '''
def test_swipe_through_onboarding(driver):
    for _ in range(3):
        card = driver.find_element(AppiumBy.ACCESSIBILITY_ID, "onboarding_card")
        driver.execute_script("mobile: swipe", {"elementId": card.id, "direction": "left"})
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "page_indicator").text == "4 / 4"
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "get_started_button").click()
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "onboarding_done").text == "Onboarding complete"
''',
        android_imports="from selenium.webdriver.common.actions import interaction\n"
                        "from selenium.webdriver.common.actions.action_builder import ActionBuilder\n"
                        "from selenium.webdriver.common.actions.pointer_input import PointerInput\n"),
    _el("long-press", "long_press", "Long press", "Three messages. Long-press one to open its menu with Copy and Delete.",
        ["Long-press Ben's message and delete it", "Check the count says 2 messages", "Read the toast that confirms it"],
        ["A long press is a touch held for about a second without moving.",
         "mobile: longClickGesture (Android) and mobile: touchAndHold (iOS) take an element and a duration (milliseconds on Android, seconds on iOS).",
         "With W3C actions: pointer_down, pause(1), release.",
         "Android shows long-clickable=\"true\" in the page source for elements that react to it."],
        '''
def test_delete_with_long_press(driver):
    message = driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Message from Ben")
    assert message.get_attribute("long-clickable") == "true"
    driver.execute_script("mobile: longClickGesture", {"elementId": message.id, "duration": 1000})
    driver.find_element(AppiumBy.ID, "menu_delete").click()
    assert driver.find_element(AppiumBy.ID, "message_count").text == "2 messages"
    assert driver.find_element(AppiumBy.XPATH, "//android.widget.Toast").text == "Message deleted"


def test_long_press_with_action_chains(driver):
    message = driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Message from Chen")
    ActionChains(driver).click_and_hold(message).pause(1).release().perform()
    driver.find_element(AppiumBy.ID, "menu_copy").click()
    assert driver.find_element(AppiumBy.XPATH, "//android.widget.Toast").text == "Copied to clipboard"
''',
        '''
def test_delete_with_long_press(driver):
    message = driver.find_element(AppiumBy.IOS_PREDICATE, "label == 'Message from Ben'")
    driver.execute_script("mobile: touchAndHold", {"elementId": message.id, "duration": 1.0})
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "menu_delete").click()
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "message_count").text == "2 messages"
''',
        android_imports="from selenium.webdriver.common.action_chains import ActionChains\n"),
    _el("pull-to-refresh", "refresh", "Pull to refresh", "A feed that adds a post each time you pull it down from the top.",
        ["Pull the feed down once", "Check the status says “Refreshed 1 time”", "Check the newest post is at the top"],
        ["Pull to refresh is a swipe down (the finger moves down) that starts at the top of the list.",
         "If the list is scrolled down, the first swipe only scrolls it back up.",
         "driver.swipe(start_x, start_y, end_x, end_y, duration) takes screen coordinates: build them from the element's rect."],
        '''
def test_pull_to_refresh(driver):
    feed = driver.find_element(AppiumBy.ID, "feed_list")
    driver.execute_script("mobile: swipeGesture", {"elementId": feed.id, "direction": "down", "percent": 0.8})
    assert driver.find_element(AppiumBy.ID, "refresh_status").text == "Refreshed 1 time"
    posts = driver.find_elements(AppiumBy.ID, "post_text")
    assert [p.text for p in posts] == ["New post 1", "Welcome post"]
''',
        '''
def test_pull_to_refresh(driver):
    feed = driver.find_element(AppiumBy.ACCESSIBILITY_ID, "feed_list")
    r = feed.rect
    x = r["x"] + r["width"] // 2
    driver.swipe(x, r["y"] + 20, x, r["y"] + r["height"] - 20, 400)
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "refresh_status").text == "Refreshed 1 time"
    assert driver.find_elements(AppiumBy.ACCESSIBILITY_ID, "post_text")[0].text == "New post 1"
'''),
    _el("alerts", "alerts", "Alerts", "An app alert (Delete account?) and a system permission prompt for the camera.",
        ["Open the Delete account alert and cancel it", "Check the account is kept", "Answer the camera permission prompt with Allow"],
        ["App alerts belong to your app. Permission prompts belong to the operating system: on Android their resource ids start with com.android.permissioncontroller.",
         "On iOS, driver.switch_to.alert reads and answers both kinds; mobile: alert also lists the buttons.",
         "On Android, tap the dialog's buttons by id. UiAutomator2 also has mobile: acceptAlert and mobile: dismissAlert.",
         "While an alert is open, the app behind it can't be tapped."],
        '''
def test_cancel_delete_account(driver):
    driver.find_element(AppiumBy.ID, "delete_account_button").click()
    assert driver.find_element(AppiumBy.ID, "alert_title").text == "Delete account?"
    driver.find_element(AppiumBy.ID, "button_cancel").click()
    assert driver.find_element(AppiumBy.ID, "account_status").text == "Account kept"


def test_allow_the_camera(driver):
    driver.find_element(AppiumBy.ID, "camera_button").click()
    driver.find_element(AppiumBy.ID, "com.android.permissioncontroller:id/permission_allow_button").click()
    assert driver.find_element(AppiumBy.ID, "camera_status").text == "Camera: allowed"
''',
        '''
def test_cancel_delete_account(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "delete_account_button").click()
    alert = driver.switch_to.alert
    assert alert.text.startswith("Delete account?")
    alert.dismiss()
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "account_status").text == "Account kept"


def test_allow_the_camera(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "camera_button").click()
    assert driver.execute_script("mobile: alert", {"action": "getButtons"}) == ["Don’t Allow", "Allow"]
    driver.execute_script("mobile: alert", {"action": "accept"})
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "camera_status").text == "Camera: allowed"
'''),
    _el("toasts", "toasts", "Toasts", "Buttons that show a short message which disappears on the next action.",
        ["Add to favourites and read the toast", "Tap Share and check the toast changed", "Check the favourites count"],
        ["Android toasts appear in the page source as android.widget.Toast: find them with //android.widget.Toast.",
         "Read a toast straight after the action that shows it. On a real phone it disappears after a few seconds.",
         "iOS has no toasts. Apps draw their own banners, which you find like any other element."],
        '''
def test_toasts(driver):
    driver.find_element(AppiumBy.ID, "favourite_button").click()
    assert driver.find_element(AppiumBy.XPATH, "//android.widget.Toast").text == "Added to favourites"
    driver.find_element(AppiumBy.ID, "share_button").click()
    assert driver.find_element(AppiumBy.XPATH, "//android.widget.Toast").text == "Link copied"
    assert driver.find_element(AppiumBy.ID, "favourite_count").text == "Favourites: 1"
''',
        '''
def test_banner(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "favourite_button").click()
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "toast_message").text == "Added to favourites"
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "favourite_count").text == "Favourites: 1"
'''),
    _el("switches", "switches", "Switches and checkboxes", "Wi-Fi, a Bluetooth switch that needs Wi-Fi, and a Remember me checkbox.",
        ["Check Bluetooth is disabled while Wi-Fi is off", "Turn on Wi-Fi, then Bluetooth", "Untick Remember me and check the summary"],
        ["Read a switch's state, not its label: checked on Android, value 1 or 0 on iOS.",
         "A disabled control ignores taps. Assert is_enabled() before relying on it.",
         "After a tap, find the element again before reading its new state."],
        '''
def test_switches(driver):
    assert not driver.find_element(AppiumBy.ID, "bluetooth_switch").is_enabled()
    assert driver.find_element(AppiumBy.ID, "wifi_switch").get_attribute("checked") == "false"
    driver.find_element(AppiumBy.ID, "wifi_switch").click()
    assert driver.find_element(AppiumBy.ID, "wifi_switch").get_attribute("checked") == "true"
    driver.find_element(AppiumBy.ID, "bluetooth_switch").click()
    driver.find_element(AppiumBy.ID, "remember_checkbox").click()
    summary = driver.find_element(AppiumBy.ID, "settings_summary").text
    assert summary == "Wi-Fi on · Bluetooth on · Remember me off"
''',
        '''
def test_switches(driver):
    assert not driver.find_element(AppiumBy.ACCESSIBILITY_ID, "bluetooth_switch").is_enabled()
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "wifi_switch").get_attribute("value") == "0"
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "wifi_switch").click()
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "wifi_switch").get_attribute("value") == "1"
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "bluetooth_switch").click()
    summary = driver.find_element(AppiumBy.ACCESSIBILITY_ID, "settings_summary").text
    assert summary == "Wi-Fi on · Bluetooth on · Remember me on"
'''),
    _el("pickers", "pickers", "Pickers", "A country and a delivery-slot picker: spinners on Android, picker wheels on iOS.",
        ["Choose Japan as the country", "Choose Evening as the delivery slot", "Check the summary line"],
        ["Android spinners open a list: tap the spinner, then tap the option.",
         "iOS picker wheels take send_keys with the exact option text. That's quicker and steadier than scrolling the wheel.",
         "Check the choice on the picker itself (its text on Android, its value on iOS), not only somewhere else on the screen."],
        '''
def test_pickers(driver):
    driver.find_element(AppiumBy.ID, "country_picker").click()
    driver.find_element(AppiumBy.ANDROID_UIAUTOMATOR, 'new UiSelector().text("Japan")').click()
    assert driver.find_element(AppiumBy.ID, "country_picker").text == "Japan"
    driver.find_element(AppiumBy.ID, "slot_picker").click()
    driver.find_element(AppiumBy.ANDROID_UIAUTOMATOR, 'new UiSelector().text("Evening")').click()
    assert driver.find_element(AppiumBy.ID, "choice_summary").text == "Country: Japan · Slot: Evening"
''',
        '''
def test_picker_wheels(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "country_picker").send_keys("Japan")
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "country_picker").get_attribute("value") == "Japan"
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "slot_picker").send_keys("Evening")
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "choice_summary").text == "Country: Japan · Slot: Evening"
'''),
    _el("slider", "slider", "Slider", "A volume slider from 0 to 100, starting at 50.",
        ["Set the volume to 80", "Check the label and the slider's own value"],
        ["On Android, drag the SeekBar's thumb: mobile: dragGesture from the slider to a point across it. The value follows the x position.",
         "On iOS, send_keys sets an XCUIElementTypeSlider directly, as a fraction from 0 to 1.",
         "Android reports a SeekBar's position in its text (80.0); iOS reports it as a percentage value (80%)."],
        '''
def test_drag_the_slider(driver):
    slider = driver.find_element(AppiumBy.ID, "volume_slider")
    r = slider.rect
    driver.execute_script("mobile: dragGesture", {
        "elementId": slider.id, "endX": r["x"] + int(r["width"] * 0.8), "endY": r["y"] + r["height"] // 2})
    assert driver.find_element(AppiumBy.ID, "volume_value").text == "Volume: 80"
    assert driver.find_element(AppiumBy.ID, "volume_slider").text == "80.0"
''',
        '''
def test_set_the_slider(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "volume_slider").send_keys("0.8")
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "volume_slider").get_attribute("value") == "80%"
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "volume_value").text == "Volume: 80"
'''),
    _el("keyboard", "keyboard", "Keyboard", "A note field. While the keyboard is open, it covers the Save button.",
        ["Type a note and check the keyboard is showing", "Check Save can't be seen yet", "Hide the keyboard, save, and read the saved note"],
        ["Typing opens the on-screen keyboard, which can cover buttons near the bottom of the screen.",
         "driver.is_keyboard_shown() tells you if it's open; driver.hide_keyboard() closes it and keeps what you typed.",
         "A covered element is reported as not displayed, and tapping it fails. Hide the keyboard first, or scroll."],
        '''
def test_hide_keyboard_then_save(driver):
    driver.find_element(AppiumBy.ID, "note_input").send_keys("Retest checkout on Android 15")
    assert driver.is_keyboard_shown()
    assert not driver.find_element(AppiumBy.ID, "save_note_button").is_displayed()
    driver.hide_keyboard()
    assert not driver.is_keyboard_shown()
    driver.find_element(AppiumBy.ID, "save_note_button").click()
    assert driver.find_element(AppiumBy.ID, "saved_note").text == "Saved: Retest checkout on Android 15"
''',
        '''
def test_hide_keyboard_then_save(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "note_input").send_keys("Retest checkout on iOS 19")
    assert driver.is_keyboard_shown()
    assert not driver.find_element(AppiumBy.ACCESSIBILITY_ID, "save_note_button").is_displayed()
    driver.hide_keyboard()
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "save_note_button").click()
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "saved_note").text == "Saved: Retest checkout on iOS 19"
'''),
    _el("drag-and-drop", "drag", "Drag and drop", "A board with To do and Done columns. Drag task cards between them.",
        ["Drag “Automate login” to Done", "Drag a second card with ActionChains", "Check the board summary"],
        ["Drag and drop is: touch down on the item, hold, move to the target, lift.",
         "mobile: dragGesture (Android) drags an element to a point; mobile: dragFromToForDuration (iOS) drags between two points.",
         "ActionChains(driver).drag_and_drop(source, target) works with touch too: it holds, moves and releases for you.",
         "Aim at the middle of the target, worked out from its rect."],
        '''
def middle(element):
    r = element.rect
    return r["x"] + r["width"] // 2, r["y"] + r["height"] // 2


def test_drag_cards_to_done(driver):
    card = driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Automate login")
    x, y = middle(driver.find_element(AppiumBy.ID, "done_column"))
    driver.execute_script("mobile: dragGesture", {"elementId": card.id, "endX": x, "endY": y})
    assert driver.find_element(AppiumBy.ID, "board_status").text == "Done: Automate login"

    card = driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Write test plan")
    ActionChains(driver).drag_and_drop(card, driver.find_element(AppiumBy.ID, "done_column")).perform()
    assert driver.find_element(AppiumBy.ID, "board_status").text == "Done: Automate login, Write test plan"
''',
        '''
def middle(element):
    r = element.rect
    return r["x"] + r["width"] / 2, r["y"] + r["height"] / 2


def test_drag_a_card_to_done(driver):
    from_x, from_y = middle(driver.find_element(AppiumBy.IOS_PREDICATE, "label == 'Automate login'"))
    to_x, to_y = middle(driver.find_element(AppiumBy.ACCESSIBILITY_ID, "done_column"))
    driver.execute_script("mobile: dragFromToForDuration", {
        "fromX": from_x, "fromY": from_y, "toX": to_x, "toY": to_y, "duration": 1.0})
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "board_status").text == "Done: Automate login"
''',
        android_imports="from selenium.webdriver.common.action_chains import ActionChains\n"),
]
BY_SLUG = {e.slug: e for e in ELEMENTS}


def public() -> list[dict]:
    return [asdict(e) for e in ELEMENTS]

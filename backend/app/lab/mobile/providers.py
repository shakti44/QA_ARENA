"""Where mobile tests run. Today only the simulated phone exists; real emulators and device clouds plug in here.

A provider turns an Appium session request (platform + capabilities) into a running device. The lab UI lists
providers from `PROVIDERS`, and the Appium runner picks one. Adding real devices later means adding a provider
whose `run_tests` starts an Appium server next to an emulator (Docker: budtmo/docker-android, or a macOS host with
Xcode for iOS simulators) or calls a device cloud, and returns the same result shape. Learner code doesn't change:
it is ordinary Appium Python either way.
"""
from dataclasses import asdict, dataclass


@dataclass
class Provider:
    key: str
    name: str
    platforms: list[str]
    available: bool
    description: str
    reason: str | None = None  # why it isn't available


PROVIDERS = [
    Provider("simulated", "Simulated phone", ["android", "ios"], True,
             "A simulated Android/iOS phone running QuickBite or TouchKit, built into the lab. Supports the common Appium "
             "commands: finding elements (id, accessibility id, XPath, UiAutomator incl. UiScrollable, iOS predicates), "
             "tap, type, back, rotation, network, background and resume, page source, waits, gestures (mobile: commands, "
             "swipe, W3C actions), alerts and the keyboard."),
    Provider("android-emulator", "Android emulator", ["android"], False,
             "A real Android emulator with an Appium server, running in a container next to the code sandbox.",
             "Needs Docker with hardware virtualisation on the execution host."),
    Provider("ios-simulator", "iOS simulator", ["ios"], False,
             "A real iOS simulator driven by XCUITest, on a macOS execution host.", "Needs a macOS host with Xcode."),
    Provider("device-cloud", "Real devices (device cloud)", ["android", "ios"], False,
             "Real phones from a device cloud, through its Appium endpoint.", "Needs a device-cloud account and API key."),
]


def public() -> list[dict]:
    return [asdict(p) for p in PROVIDERS]

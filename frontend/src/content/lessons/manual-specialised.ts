import type { Lesson } from "../types";

/** Specialised testing types every manual tester is expected to know. */
export const manualSpecialised: Lesson[] = [
  {
    slug: "usability-and-accessibility-testing",
    title: "Usability and accessibility testing",
    minutes: 10,
    objectives: [
      "Check a feature for usability problems with simple heuristics",
      "Explain accessibility and the WCAG principles",
      "Run quick accessibility checks with a keyboard and a screen reader",
    ],
    blocks: [
      { type: "p", text: "A feature can meet every requirement and still be hard to use. **Usability testing** asks whether real people can complete tasks easily. **Accessibility testing** asks whether people with disabilities can use it at all: people who are blind, have low vision, can't use a mouse, are deaf or have cognitive impairments." },
      { type: "h", text: "Usability: what to look for" },
      { type: "list", items: [
        "**Clarity:** can a new user tell what each page is for and what to do next?",
        "**Feedback:** does every action show a result (a spinner, a success message, an inline error)?",
        "**Error prevention and recovery:** are destructive actions confirmed? Do error messages say how to fix the problem?",
        "**Consistency:** do buttons, labels and wording behave the same everywhere?",
        "**Efficiency:** how many steps does a common task take? Do forms keep what was typed after an error?",
      ] },
      { type: "p", text: "Formal usability studies watch real users attempt tasks while thinking aloud. As a tester you can still raise usability defects, ideally with the reason (“the error message doesn't say which field is wrong”) rather than opinion (“I don't like it”)." },
      { type: "h", text: "Accessibility and WCAG" },
      { type: "p", text: "The **Web Content Accessibility Guidelines (WCAG)** are the standard most companies and many laws refer to. Level **AA** is the usual target. They're organised under four principles, remembered as **POUR**:" },
      { type: "table", head: ["Principle", "Means", "Example checks"], rows: [
        ["Perceivable", "Information can be seen or heard another way", "Images have alt text; videos have captions; text contrast is at least 4.5:1"],
        ["Operable", "Everything works without a mouse", "Tab reaches every control in a sensible order; focus is visible; no keyboard traps"],
        ["Understandable", "Content and behaviour are predictable", "Form fields have labels; errors are described in text, not just red colour"],
        ["Robust", "Works with assistive technology", "Buttons are real buttons; custom widgets expose a name, role and state"],
      ] },
      { type: "h", text: "A 10-minute accessibility check" },
      { type: "list", ordered: true, items: [
        "Unplug the mouse. Tab through the page: can you reach and use every control, and always see where focus is?",
        "Zoom the browser to 200%: does content reflow without overlapping or cutting off?",
        "Turn on a screen reader (NVDA on Windows, VoiceOver on macOS and iOS, TalkBack on Android) and listen: are images, buttons and fields announced meaningfully?",
        "Run an automated checker (axe DevTools or Lighthouse). It catches roughly a third of issues, such as missing labels and low contrast.",
        "Check that information isn't given by colour alone (a red border must come with an error message).",
      ] },
      { type: "callout", tone: "interview", title: "Can accessibility be fully automated?", text: "No. Tools catch mechanical problems (missing alt text, contrast, missing labels) but not whether the alt text is meaningful or the focus order makes sense. A good answer mentions both automated scans in CI and manual keyboard and screen-reader checks." },
    ],
    keyPoints: [
      "Usability: can users complete tasks easily? Accessibility: can people with disabilities use it at all?",
      "WCAG principles are POUR: perceivable, operable, understandable, robust; AA is the usual target.",
      "Test with the keyboard, zoom and a screen reader, plus an automated checker.",
    ],
    quiz: [
      { q: "A form shows invalid fields only by turning their border red. Which problem is this?", options: ["Performance", "Accessibility: information given by colour alone", "Security", "Compatibility"], answer: 1, why: "Users who can't distinguish colours, and screen-reader users, get no message." },
      { q: "What does the O in WCAG's POUR stand for?", options: ["Optional", "Operable", "Observable", "Organised"], answer: 1, why: "Operable: every function works with a keyboard and without timing traps." },
    ],
  },
  {
    slug: "compatibility-and-cross-browser-testing",
    title: "Compatibility and cross-browser testing",
    minutes: 9,
    objectives: [
      "Explain what compatibility testing covers",
      "Build a browser and device matrix from real usage data",
      "Know the bugs that typically appear only on some platforms",
    ],
    blocks: [
      { type: "p", text: "**Compatibility testing** checks that the application works across the environments its users actually have: browsers, operating systems, devices, screen sizes, and sometimes networks or older app versions. **Cross-browser testing** is the browser part of it." },
      { type: "h", text: "What to cover" },
      { type: "table", head: ["Dimension", "Examples"], rows: [
        ["Browsers", "Chrome, Safari, Firefox, Edge, and their recent versions"],
        ["Operating systems", "Windows, macOS, Android, iOS"],
        ["Devices and screens", "Phones, tablets, laptops; portrait and landscape; high-density displays"],
        ["Backward compatibility", "Does the new release still read data saved by the old one? Does an old mobile app still work with the new API?"],
        ["Forward compatibility", "Does it behave when the next OS or browser version arrives (beta channels)?"],
      ] },
      { type: "h", text: "Building the matrix" },
      { type: "p", text: "You can't test every combination. Start from **analytics**: which browsers, OS versions and screen sizes do real users have? Cover the combinations that make up most of the traffic, plus any your contract requires, and accept a lighter check for the long tail." },
      { type: "table", head: ["Priority", "Combination", "Depth"], rows: [
        ["1", "Chrome / Windows, Safari / iOS (most traffic)", "Full regression"],
        ["2", "Edge / Windows, Chrome / Android, Safari / macOS", "Smoke plus key journeys"],
        ["3", "Firefox, older supported versions", "Smoke"],
      ] },
      { type: "h", text: "Bugs that hide on one platform" },
      { type: "list", items: [
        "Layout breaks: flex/grid differences, fonts that wrap differently, elements hidden behind the iOS notch or on-screen keyboard.",
        "Date and file inputs that look and behave differently per browser.",
        "Features a browser doesn't support yet, or blocks (third-party cookies in Safari, autoplay rules).",
        "Touch-only problems: hover menus that can't be opened on a phone, tap targets that are too small.",
      ] },
      { type: "callout", tone: "tip", title: "Tools", text: "Cloud device farms (BrowserStack, Sauce Labs, LambdaTest) give access to real browsers and devices. Automated suites can run the same tests across the matrix through Selenium Grid or Playwright projects, which you'll meet in the automation courses." },
    ],
    keyPoints: [
      "Compatibility covers browsers, OS, devices, screen sizes and old/new versions.",
      "Build the matrix from real usage analytics; test the top combinations deeply.",
      "Watch for layout, input, unsupported-feature and touch bugs.",
    ],
    quiz: [
      { q: "The best source for choosing which browsers to test is…", options: ["The latest browser news", "The application's real usage analytics", "Testing every browser equally", "The developer's own browser"], answer: 1, why: "Analytics show what your users actually run." },
      { q: "An old mobile app version must keep working with the new API. This is…", options: ["Forward compatibility", "Backward compatibility", "Localization", "Load testing"], answer: 1, why: "Backward compatibility: new releases support older clients and data." },
    ],
  },
  {
    slug: "localization-and-globalization-testing",
    title: "Localization and globalization testing",
    minutes: 8,
    objectives: [
      "Tell internationalization, localization and globalization apart",
      "Check dates, numbers, currencies and text for each locale",
      "Spot layout problems caused by translation and right-to-left languages",
    ],
    blocks: [
      { type: "p", text: "An app sold in several countries must feel native in each. Three related terms come up:" },
      { type: "table", head: ["Term", "Short form", "Means"], rows: [
        ["Internationalization", "i18n", "Engineering the product so it *can* support many locales: no hard-coded text, Unicode everywhere, flexible layouts"],
        ["Localization", "l10n", "Adapting it for *one* locale: translated text, local formats, currency, legal content"],
        ["Globalization", "g11n", "The overall process: i18n plus l10n for every target market"],
      ] },
      { type: "h", text: "What to check per locale" },
      { type: "list", items: [
        "**Text:** everything translated (no leftover English), no truncation, correct plurals (“1 item” vs “2 items”).",
        "**Dates and times:** 03/04/2026 means 3 April in India and the UK but March 4 in the US. Check time zones and daylight-saving changes.",
        "**Numbers and currency:** 1,234.56 in English is 1.234,56 in German; the rupee symbol, euro placement, and decimal rules.",
        "**Input:** names with accents or non-Latin scripts, longer addresses, phone and postcode formats.",
        "**Sorting:** alphabetical order differs by language.",
        "**Legal and cultural content:** tax display, required consent text, images and colours with local meaning.",
      ] },
      { type: "h", text: "Layout traps" },
      { type: "p", text: "German and Finnish words can be much longer than English; buttons overflow or text gets cut off. Arabic and Hebrew read **right to left (RTL)**, so the whole layout should mirror. A useful trick is **pseudo-localization**: replace text with longer, accented versions (“[Ļöĝĩñ ŵĩţĥ ēmàĩĺ]”) to find hard-coded strings and truncation before real translations exist." },
      { type: "callout", tone: "interview", title: "i18n vs l10n in one line", text: "Internationalization makes localization possible; localization does it for a specific market." },
    ],
    keyPoints: [
      "i18n prepares the product; l10n adapts it per locale; g11n is the whole effort.",
      "Check text, dates, time zones, numbers, currency, input and sorting for each locale.",
      "Long translations and RTL languages break layouts; pseudo-localization finds problems early.",
    ],
    quiz: [
      { q: "Translating the UI into French and showing prices in euros is…", options: ["Internationalization", "Localization", "Compatibility testing", "Accessibility"], answer: 1, why: "Localization adapts the product for one locale." },
      { q: "What is pseudo-localization used for?", options: ["Translating automatically", "Finding hard-coded text and truncation before real translations exist", "Speeding up the app", "Testing payments"], answer: 1, why: "Fake, longer, accented text exposes i18n problems early." },
    ],
  },
  {
    slug: "mobile-app-testing-checklist",
    title: "Mobile app testing checklist",
    minutes: 10,
    objectives: [
      "Know what makes mobile testing different from web testing",
      "Test interruptions, permissions, networks and device states",
      "Use a checklist to plan a mobile test session",
    ],
    blocks: [
      { type: "p", text: "Mobile apps run on devices that ring, lose signal, rotate, run out of battery and ask for permissions. Many mobile bugs come from those conditions rather than from the app's main logic, so a mobile tester deliberately creates them." },
      { type: "h", text: "Native, hybrid and mobile web" },
      { type: "table", head: ["Type", "What it is", "Testing notes"], rows: [
        ["Native", "Built for one platform (Swift/Kotlin), installed from a store", "Full device access; test each platform separately"],
        ["Hybrid", "A web view inside a native shell", "Test both the native parts and the web content"],
        ["Mobile web", "A website opened in the phone's browser", "Responsive layout, browser differences, no install"],
      ] },
      { type: "h", text: "The checklist" },
      { type: "list", items: [
        "**Install, update, uninstall:** fresh install, upgrade from the previous version with data kept, reinstall.",
        "**Interruptions:** incoming call, notification, alarm, switching apps and coming back mid-form, locking the screen.",
        "**Permissions:** allow, deny, \"only this time\", and revoking a permission later in Settings. The app must explain and recover, not crash.",
        "**Network:** Wi-Fi to mobile data, airplane mode, slow 3G, losing signal mid-request. Is the user told? Is work kept?",
        "**Device states:** rotation, low battery and battery saver, low storage, dark mode, large font sizes.",
        "**Gestures and input:** tap, long-press, swipe, pinch, the on-screen keyboard covering fields, the Android back button.",
        "**Platform guidelines:** Android and iOS users expect different navigation patterns.",
        "**Performance:** launch time, memory use over a long session, battery drain, app size.",
      ] },
      { type: "h", text: "Emulators, simulators and real devices" },
      { type: "p", text: "Android **emulators** and iOS **simulators** are fast and free for most functional testing. **Real devices** are still needed for performance, battery, camera, sensors, real networks and manufacturer quirks. Device farms rent real devices in the cloud." },
      { type: "callout", tone: "tip", title: "Try it", text: "The Mobile Testing Lab in the Virtual QA Lab has a simulated phone with planted bugs in exactly these areas: permissions, interruptions, rotation and network loss." },
    ],
    keyPoints: [
      "Mobile bugs often come from interruptions, permissions, network changes and device states.",
      "Test install/upgrade, rotation, background/foreground, offline and permission denial deliberately.",
      "Use emulators for speed and real devices for performance, sensors and real-world conditions.",
    ],
    quiz: [
      { q: "A user denies camera permission, then taps “Scan”. What should a good app do?", options: ["Crash", "Explain why it needs the camera and how to enable it", "Silently do nothing", "Ask again in a loop"], answer: 1, why: "Denied permissions must be handled gracefully with guidance." },
      { q: "Which is best tested on a real device rather than an emulator?", options: ["Form validation text", "Battery drain and real network behaviour", "Button labels", "Navigation order"], answer: 1, why: "Emulators don't reproduce real battery, sensors and networks well." },
    ],
  },
];

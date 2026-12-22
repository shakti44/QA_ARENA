# QA Arena Original Content: Policy and Outline

**Decision (2026-12-22):** categories that the reference PDFs do not cover are filled with content written for
QA Arena.

## Rules
- Stored with `source_type = 'original'`, `question_sources` empty, author = `qa-arena-editorial`.
- Provenance is stored internally and shown only in admin. Learners see no source labels on any content.
- Goes through the same review flow (`in_review → approved → published`) as PDF content.
- Code in originals must be executed in the sandbox (Phase 5) before it is published. Until then it stays `in_review`.
- Facts are checked against official docs (Playwright, Appium, pytest, k6/JMeter, Locust). No invented APIs.

## Outline (target: about 25 questions + 3–5 challenges per category for milestone 1)

| Category | Topics |
|---|---|
| Playwright | locators & auto-waiting, web-first assertions, fixtures, page objects, network interception/mocking, tracing & debugging, parallelism & sharding, API testing with `request`, auth state reuse, visual comparisons |
| Appium | architecture (server, drivers, UiAutomator2/XCUITest), capabilities, locator strategies, gestures (W3C actions), hybrid/webview contexts, real devices vs emulators, device farms, flakiness on mobile |
| Python for QA | data structures for test data, comprehensions, file/JSON/CSV handling, exceptions, OOP for page objects, `requests`, logging, virtualenvs and packaging |
| Pytest | fixtures & scopes, conftest, parametrize, markers, plugins (xdist, rerunfailures, html), assertions & introspection, mocking with monkeypatch |
| Performance testing | load vs stress vs soak vs spike, percentiles & SLOs, throughput/latency, think time, workload modelling, bottleneck analysis, JMeter/k6/Locust basics, CI performance gates |
| AI testing & agentic AI | testing non-deterministic outputs, eval sets & golden datasets, LLM-as-judge pitfalls, hallucination/grounding checks, prompt-injection testing, bias/safety testing, testing tool-using agents, regression on model upgrades |

Authoring starts in Phase 4, alongside the question bank and admin review UI.

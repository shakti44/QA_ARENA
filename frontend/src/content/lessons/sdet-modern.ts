import type { Lesson } from "../types";

const py = String.raw;

/** "Modern SDET topics": containers, distributed systems, security and observability. Written in our own words. */
export const sdetModern: Lesson[] = [
  /* ───────────── Docker ───────────── */
  {
    slug: "docker-for-test-automation",
    title: "Docker for test automation",
    minutes: 16,
    objectives: [
      "Explain images, containers, Dockerfiles, volumes and registries",
      "Run a test suite inside a container so every run gets the same environment",
      "Run browsers with Selenium Grid in Docker Compose",
    ],
    blocks: [
      { type: "p", text: "“Works on my machine” failures come from differences: Python versions, browser versions, missing libraries. **Docker** packages an app or a test suite with everything it needs, so the laptop, the CI runner and a colleague all run the same thing." },
      { type: "table", head: ["Term", "Meaning"], rows: [
        ["Image", "A read-only template: OS files, runtime, dependencies, your code. Built from a Dockerfile."],
        ["Container", "A running instance of an image. Isolated, disposable; many can run from one image."],
        ["Dockerfile", "The recipe: base image, files to copy, commands to run."],
        ["Volume / bind mount", "Storage that outlives the container, or a host folder shared into it (e.g. to collect reports)."],
        ["Registry", "Where images are stored and shared: Docker Hub, GitHub Container Registry, AWS ECR."],
        ["Docker Compose", "A YAML file that starts several containers together (app, database, browsers, tests)."],
      ] },
      { type: "h", text: "A Dockerfile for a pytest suite" },
      { type: "code", lang: "text", caption: "Dockerfile", code: py`FROM python:3.13-slim
WORKDIR /tests
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["pytest", "-q", "--junitxml=reports/junit.xml"]` },
      { type: "code", lang: "bash", needs: "Docker", code: py`docker build -t api-tests .                                  # image from the Dockerfile
docker run --rm -e BASE_URL=https://staging.example.com \
  -v "$PWD/reports:/tests/reports" api-tests                # reports land on the host
docker logs <container-id>                                  # what a container printed
docker exec -it <container-id> sh                           # look inside a running container` },
      { type: "callout", tone: "tip", title: "Order matters for speed", text: "Copy `requirements.txt` and install **before** copying your code. Docker caches each step, so changing a test doesn't reinstall every package." },
      { type: "h", text: "Browsers in containers: Selenium Grid with Compose" },
      { type: "p", text: "Selenium Grid 4 has a **hub** (router and queue) and **nodes** (machines with browsers). The official images make it a few lines of Compose. Tests connect to the hub with a Remote driver, and you scale browsers by adding nodes." },
      { type: "code", lang: "yaml", needs: "Docker", caption: "docker-compose.yml", code: py`services:
  selenium-hub:
    image: selenium/hub:4
    ports: ["4444:4444"]
  chrome:
    image: selenium/node-chrome:4
    shm_size: 2gb
    environment:
      SE_EVENT_BUS_HOST: selenium-hub
    depends_on: [selenium-hub]
  tests:
    build: .
    environment:
      GRID_URL: http://selenium-hub:4444
    depends_on: [chrome]` },
      { type: "code", lang: "python", needs: "Selenium 4 · Docker", code: py`import os
from selenium import webdriver

driver = webdriver.Remote(command_executor=os.environ["GRID_URL"], options=webdriver.ChromeOptions())` },
      { type: "list", items: [
        "**Ephemeral environments:** spin up the app, its database and the tests per pull request, then throw them away.",
        "**Networking:** containers in one Compose file reach each other by service name (`selenium-hub`, `db`), not localhost.",
        "**Debugging a failing container:** read `docker logs`, check exit codes, open a shell with `docker exec`, and confirm environment variables and mounted files.",
        "**Orchestration:** Kubernetes runs containers across many machines; test grids and ephemeral environments often run there at scale.",
      ] },
      { type: "callout", tone: "interview", title: "Image vs container", text: "“An image is the blueprint, a container is a running copy of it. I build one test image and run it identically on my laptop and in CI, passing settings through environment variables and collecting reports through a volume.”" },
    ],
    keyPoints: [
      "Image = template; container = running instance; Dockerfile = recipe.",
      "Install dependencies before copying code to use the build cache.",
      "Pass config with -e and collect reports with -v volumes.",
      "Compose starts app, database, browsers and tests together; services find each other by name.",
      "Selenium Grid: hub + nodes; tests use webdriver.Remote.",
    ],
    quiz: [
      { q: "Image vs container:", options: ["Same thing", "An image is a read-only template; a container is a running instance of it", "A container builds images", "Images only exist on Docker Hub"], answer: 1, why: "Many containers can run from one image." },
      { q: "How do test reports written inside a container reach the host?", options: ["They can't", "Mount a host folder as a volume (-v)", "docker push", "Print them"], answer: 1, why: "Bind mounts and volumes share files between host and container." },
      { q: "In Docker Compose, how does the tests container reach the Selenium hub?", options: ["localhost:4444", "By the service name, e.g. http://selenium-hub:4444", "Only through the internet", "It can't"], answer: 1, why: "Compose puts services on one network with DNS names." },
      { q: "Why copy requirements.txt and install before copying the test code?", options: ["Docker requires it", "So code changes don't invalidate the cached dependency layer", "It makes the image smaller", "So tests run first"], answer: 1, why: "Each step is a cached layer; later changes don't redo earlier steps." },
    ],
  },

  /* ───────────── Microservices and events ───────────── */
  {
    slug: "testing-microservices-and-event-driven-systems",
    title: "Testing microservices and event-driven systems",
    minutes: 18,
    objectives: [
      "Explain why microservices are harder to test than a monolith",
      "Use contract tests and service virtualization to test services in isolation",
      "Test asynchronous, event-driven flows (Kafka, queues) and eventual consistency",
    ],
    blocks: [
      { type: "p", text: "A **microservice** system splits an application into small services (users, orders, payments) that talk over HTTP or messages. Each can be deployed alone, which is great for teams, but a user journey now crosses many network hops, versions and data stores. That's what makes testing harder." },
      { type: "h", text: "Layers of testing" },
      { type: "list", items: [
        "**Unit and component tests** inside each service, with its dependencies mocked.",
        "**Contract tests** between a consumer and a provider (see below): fast, and they catch breaking API changes.",
        "**Integration tests** of a service against real dependencies (its database, a real broker in a container).",
        "**A few end-to-end journeys** across the deployed system. Keep these few: they're slow and fragile.",
      ] },
      { type: "h", text: "Contract testing" },
      { type: "p", text: "The orders service (**consumer**) relies on the users service (**provider**) returning `id` and `email`. A **contract** records that expectation. The consumer's tests generate it, and the provider's pipeline verifies it before deploying. If someone renames `email` to `mail`, the provider's build fails, not production. **Pact** is the common tool. Contracts complement API schema checks: schemas say what a provider offers, contracts say what consumers actually use." },
      { type: "code", lang: "python", code: py`# A tiny consumer-driven contract check, the idea behind Pact
contract = {"fields": {"id": int, "email": str}}          # what the orders service needs

def verify(provider_response, contract):
    problems = []
    for name, kind in contract["fields"].items():
        if name not in provider_response:
            problems.append(f"missing field: {name}")
        elif not isinstance(provider_response[name], kind):
            problems.append(f"{name} should be {kind.__name__}")
    return problems or ["contract satisfied"]

print(verify({"id": 7, "email": "a@x.io", "name": "Ana"}, contract))   # extra fields are fine
print(verify({"id": "7", "mail": "a@x.io"}, contract))` },
      { type: "code", lang: "text", caption: "Output", code: py`['contract satisfied']
['id should be int', 'missing field: email']` },
      { type: "p", text: "**Service virtualization** (WireMock, mock servers) stands in for a dependency that's unavailable, costly or hard to push into error states: a payment gateway that should time out, a partner API that returns 429." },
      { type: "h", text: "Event-driven systems" },
      { type: "p", text: "Instead of calling each other, services publish **events** (“OrderPlaced”) to a **broker** such as Kafka or RabbitMQ. **Producers** write to a **topic**; **consumers** read from it in their own time. In Kafka, topics are split into **partitions**, and order is guaranteed only within a partition. This decoupling means results appear **eventually**, not instantly." },
      { type: "list", items: [
        "**Don't sleep, poll:** after publishing, poll the downstream effect (a DB row, an API state) until it appears or a deadline passes.",
        "**Validate message schemas** (JSON Schema, Avro with a schema registry) so producers can't break consumers.",
        "**Test the hard cases:** duplicate messages (consumers must be idempotent), out-of-order messages, poison messages that always fail, retries and dead-letter queues.",
        "**Use a correlation id** in every event to trace one business flow across services and logs.",
      ] },
      { type: "code", lang: "python", code: py`import time

def eventually(check, timeout=2.0, interval=0.05):
    """Poll until check() is truthy or the deadline passes: the async-system replacement for sleep."""
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        result = check()
        if result:
            return result
        time.sleep(interval)
    raise AssertionError(f"condition not met within {timeout}s")

orders = {}
ready_at = time.monotonic() + 0.3                 # the consumer processes the event a bit later

def order_status():
    if time.monotonic() >= ready_at:
        orders["A-1"] = "CONFIRMED"
    return orders.get("A-1")

print(eventually(order_status))` },
      { type: "code", lang: "text", caption: "Output", code: py`CONFIRMED` },
      { type: "callout", tone: "tip", title: "Resilience testing", text: "**Chaos testing** deliberately kills instances or adds latency to check the system degrades gracefully. **Circuit breakers** should stop calls to a failing dependency and recover later; test both the open state and the recovery. Check that **retries** use backoff and don't duplicate side effects." },
      { type: "callout", tone: "interview", title: "How would you test a Kafka-based flow?", text: "“Publish a test event with a unique correlation id to a real broker in a container, then poll the consumer's side effect with a deadline instead of sleeping. Separately validate the message schema, and test duplicates, ordering, bad messages and the dead-letter path.”" },
    ],
    keyPoints: [
      "Microservices add network hops, versions and data stores: test mostly below the UI.",
      "Contract tests catch breaking API changes between consumer and provider before deploy.",
      "Service virtualization replaces unavailable or hard-to-control dependencies.",
      "Event-driven results are eventually consistent: poll with a deadline, never fixed sleeps.",
      "Test duplicates, ordering, schema changes and dead-letter handling.",
    ],
    quiz: [
      { q: "What does a consumer-driven contract test catch?", options: ["UI layout bugs", "A provider change that breaks what a consumer relies on", "Slow database queries", "Browser incompatibilities"], answer: 1, why: "The provider verifies consumers' expectations before deploying." },
      { q: "After publishing an event, how should a test wait for the result?", options: ["time.sleep(10)", "Poll the expected effect until it appears or a deadline passes", "Don't check the result", "Restart the consumer"], answer: 1, why: "Polling is fast when the system is fast and bounded when it isn't." },
      { q: "In Kafka, ordering is guaranteed…", options: ["Across all topics", "Within a single partition", "Never", "Only for small messages"], answer: 1, why: "Messages are ordered per partition, not across a whole topic." },
      { q: "Why must consumers be idempotent?", options: ["For speed", "Brokers may deliver a message more than once", "Kafka requires it to compile", "To reduce disk usage"], answer: 1, why: "At-least-once delivery means duplicates happen; processing twice must not double-charge." },
      { q: "What is service virtualization used for?", options: ["Running VMs", "Simulating a dependency that's unavailable or hard to put into specific states", "Load balancing", "Encrypting traffic"], answer: 1, why: "Mock servers return timeouts, errors and edge cases on demand." },
    ],
  },

  /* ───────────── Security testing ───────────── */
  {
    slug: "security-testing-basics-for-sdets",
    title: "Security testing basics for SDETs",
    minutes: 16,
    objectives: [
      "Explain authentication vs authorization and test both",
      "Recognise SQL injection and cross-site scripting, and how they're prevented",
      "Know what the OWASP Top 10 is and add basic security checks to automation",
    ],
    blocks: [
      { type: "p", text: "SDETs aren't penetration testers, but many serious bugs are security bugs that ordinary functional tests can catch: a user seeing someone else's order, a missing permission check, a page that echoes input unescaped." },
      { type: "table", head: ["Concept", "Question it answers", "Typical failure"], rows: [
        ["Authentication", "Who are you?", "Expired or forged tokens accepted"],
        ["Authorization", "What may you do?", "A normal user calling an admin endpoint; reading /orders/124 that isn't yours (IDOR)"],
      ] },
      { type: "h", text: "SQL injection" },
      { type: "p", text: "If input is glued into a SQL string, an attacker can change the query. The fix is **parameterized queries**: the database receives the query and the values separately, so input can never become SQL." },
      { type: "code", lang: "python", code: py`import sqlite3

db = sqlite3.connect(":memory:")
db.execute("create table users (name text, secret text)")
db.executemany("insert into users values (?, ?)", [("ana", "a1"), ("ben", "b2")])

attack = "nobody' OR '1'='1"
unsafe = db.execute(f"select name from users where name = '{attack}'").fetchall()
safe = db.execute("select name from users where name = ?", (attack,)).fetchall()
print("string-built query returns:", unsafe)
print("parameterized query returns:", safe)` },
      { type: "code", lang: "text", caption: "Output", code: py`string-built query returns: [('ana',), ('ben',)]
parameterized query returns: []` },
      { type: "h", text: "Cross-site scripting (XSS)" },
      { type: "p", text: "XSS is user input rendered into a page as code, for example a comment containing `<script>`. Defences: **escape output** for its context (frameworks like React do this by default), a **Content Security Policy**, and cookies marked `HttpOnly`. A cheap automated check is to submit a harmless marker such as `<b>xss-probe</b>` and assert it comes back as visible text, not bold." },
      { type: "code", lang: "python", code: py`import html

comment = '<script>alert("hi")</script>'
print(html.escape(comment))` },
      { type: "code", lang: "text", caption: "Output", code: py`&lt;script&gt;alert(&quot;hi&quot;)&lt;/script&gt;` },
      { type: "h", text: "Checks worth automating" },
      { type: "list", items: [
        "Every protected endpoint returns **401** without a token and **403** for the wrong role. Generate this list from the API spec so new endpoints can't be missed.",
        "Users can't read or change other users' resources by changing an id (IDOR).",
        "Tokens: expired, wrong signature, wrong audience and `alg: none` are all rejected. A **JWT** is signed, not encrypted: never put secrets in its payload.",
        "Error responses don't leak stack traces, SQL or internal hostnames.",
        "Security headers are present (CSP, `X-Content-Type-Options: nosniff`, HSTS on HTTPS).",
        "Rate limits respond with 429; file uploads reject wrong types and huge sizes.",
        "Dependency scans (`pip-audit`, `npm audit`) and static analysis run in CI.",
      ] },
      { type: "callout", tone: "tip", title: "The OWASP Top 10", text: "A regularly updated list of the most critical web application risks, such as broken access control, injection, security misconfiguration, vulnerable components and authentication failures. Use it as a checklist when planning tests, and know its first item: broken access control." },
      { type: "callout", tone: "interview", title: "Authentication vs authorization", text: "“Authentication proves who you are, for example login or a valid token, and failing it is a 401. Authorization decides what you're allowed to do, and failing it is a 403. I test both on every endpoint, including trying other users' ids.”" },
    ],
    keyPoints: [
      "Authentication = identity (401); authorization = permissions (403).",
      "SQL injection is prevented by parameterized queries, never string-built SQL.",
      "XSS is prevented by escaping output, CSP and HttpOnly cookies.",
      "JWTs are signed, not encrypted: anyone can read the payload.",
      "Automate access checks for every endpoint, ideally generated from the API spec.",
    ],
    quiz: [
      { q: "A logged-in normal user calls an admin-only endpoint. The correct status is…", options: ["401", "403", "404 always", "200"], answer: 1, why: "They're authenticated but not authorized." },
      { q: "What reliably prevents SQL injection?", options: ["Escaping quotes by hand", "Parameterized queries", "Hiding error messages", "Using POST instead of GET"], answer: 1, why: "Values travel separately from the SQL, so they can't change it." },
      { q: "Is a JWT's payload secret?", options: ["Yes, it's encrypted", "No: it's base64-encoded and signed, so anyone can read it", "Only on HTTPS", "Only if it's short"], answer: 1, why: "The signature prevents tampering, not reading." },
      { q: "Changing /orders/124 to /orders/125 shows another user's order. This is…", options: ["XSS", "An IDOR (broken access control)", "SQL injection", "A CORS error"], answer: 1, why: "The server didn't check that the resource belongs to the caller." },
      { q: "What is the OWASP Top 10?", options: ["A test framework", "A list of the most critical web application security risks", "A list of fastest browsers", "A Selenium plugin"], answer: 1, why: "It's a widely used awareness checklist." },
    ],
  },

  /* ───────────── Observability and triage ───────────── */
  {
    slug: "observability-and-failure-triage",
    title: "Observability and failure triage",
    minutes: 14,
    objectives: [
      "Collect the artifacts that make failures debuggable: screenshots, videos, traces, logs",
      "Triage failures into product bugs, test bugs, environment issues and flakiness",
      "Use metrics, logs and distributed traces to find root causes",
    ],
    blocks: [
      { type: "p", text: "A red build is only useful if someone can quickly tell **why**. Observability means designing your tests and systems so failures explain themselves." },
      { type: "h", text: "Artifacts to capture on failure" },
      { type: "list", items: [
        "**Screenshot and DOM snapshot** at the moment of failure.",
        "**Video or trace** (Playwright's trace viewer shows every step, network call and console message).",
        "**Browser console logs** for JavaScript errors; **network logs (HAR)** for failed or slow requests.",
        "**Test logs** with timestamps, the test data used and the environment and build version.",
        "**Server-side logs and trace ids** for the requests the test made.",
      ] },
      { type: "h", text: "The three signals" },
      { type: "table", head: ["Signal", "Tells you", "Example"], rows: [
        ["Metrics", "How much and how often", "p95 latency, error rate, pass rate over time"],
        ["Logs", "What happened, in detail", "“payment declined: card expired” with a correlation id"],
        ["Traces", "Where time went across services", "checkout → orders → payments: 2.1 s spent in payments"],
      ] },
      { type: "p", text: "**Distributed tracing** (OpenTelemetry, Jaeger) tags a request with a trace id that follows it through every service. If tests send their own correlation id header, a failing test links straight to the server-side story." },
      { type: "h", text: "Triage: sort every failure" },
      { type: "code", lang: "python", code: py`def triage(error: str) -> str:
    e = error.lower()
    if "connection refused" in e or "503" in e or "dns" in e:
        return "environment"
    if "nosuchelement" in e or "stale element" in e or "timeout waiting" in e:
        return "test or timing (check locator and waits, then retry history)"
    if "assert" in e:
        return "possible product bug (compare expected vs actual, reproduce manually)"
    return "needs investigation"

for err in ["ConnectionRefusedError: [Errno 61] Connection refused",
            "NoSuchElementException: #checkout",
            "AssertionError: total 104.99 != 99.99"]:
    print(f"{err[:30]:30} -> {triage(err)}")` },
      { type: "code", lang: "text", caption: "Output", code: py`ConnectionRefusedError: [Errno -> environment
NoSuchElementException: #check -> test or timing (check locator and waits, then retry history)
AssertionError: total 104.99 ! -> possible product bug (compare expected vs actual, reproduce manually)` },
      { type: "list", items: [
        "**Root cause analysis:** reproduce, narrow down (what changed: code, data, environment?), find the first point things went wrong, fix the cause and add a test or check that would catch it earlier.",
        "**Flaky detection:** track each test's pass/fail history; a test that fails and then passes on retry with no code change is flaky. Quarantine it with an owner and a deadline instead of ignoring red builds.",
        "**Test analytics:** trends in duration, failure rate and the slowest or flakiest tests tell you where to invest.",
      ] },
      { type: "callout", tone: "interview", title: "A test failed in CI but passes locally", text: "“I open the CI artifacts first: screenshot, trace, logs. Then I compare environments (browser version, data, timing, parallel runs), check whether it's in the flaky history, and reproduce with the same container or settings. Then I classify it as product, test, environment or flaky, and fix the root cause, not just add a retry.”" },
    ],
    keyPoints: [
      "Capture screenshots, traces, console and network logs automatically on failure.",
      "Metrics show trends, logs show details, traces show where time went across services.",
      "Correlation or trace ids link a test to server-side logs.",
      "Classify each failure: product bug, test bug, environment, flaky.",
      "Track flakiness over time and fix root causes rather than hiding them with retries.",
    ],
    quiz: [
      { q: "What does a distributed trace show that a log line doesn't?", options: ["Screenshots", "How one request moved through several services and where time went", "CPU temperature", "The test code"], answer: 1, why: "Spans across services share one trace id." },
      { q: "A test fails, then passes on rerun with no code change. It's most likely…", options: ["A product bug that fixed itself", "Flaky: investigate timing, data or environment", "Correct behaviour", "A compiler issue"], answer: 1, why: "Inconsistent results without changes are the definition of flaky." },
      { q: "Which artifact best helps debug a failed UI step in Playwright?", options: ["The package.json", "A trace: steps, DOM snapshots, network and console", "The test's file size", "The Git log"], answer: 1, why: "The trace viewer replays exactly what happened." },
      { q: "`ConnectionRefusedError` against staging most likely points to…", options: ["A locator problem", "An environment problem (service down or wrong URL)", "A product logic bug", "A slow test"], answer: 1, why: "Nothing was listening: check the environment first." },
    ],
  },
];

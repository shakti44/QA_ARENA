import type { Lesson } from "../types";
import { applySplits } from "../split";
import { apiSplits } from "../splits/automation";

const js = String.raw;
const java = String.raw;
const POSTMAN = "Postman desktop app";
const RA = "Rest Assured 5 + TestNG (Maven project)";

const apiPostmanRestAssuredRaw: Lesson[] = [
  /* ───────────── Postman ───────────── */
  {
    slug: "requests-environments-and-variables",
    title: "Requests, environments and variables",
    minutes: 12,
    objectives: ["Send and save requests in collections", "Use environments to switch between QA, staging and production", "Understand variable scopes"],
    blocks: [
      { type: "p", text: "**Postman** is the most common tool for exploring and manually testing APIs. You build a request (method, URL, params, headers, body), send it, and inspect the response. Saved requests are organised into **collections**." },
      { type: "h", text: "Your first request" },
      { type: "list", ordered: true, items: [
        "Create a collection called *Shop API*, then **Add request**.",
        "Method `GET`, URL `https://jsonplaceholder.typicode.com/users/1` (a free public test API).",
        "Click **Send**. Look at the status (`200 OK`), time, size, the JSON body and the response headers.",
        "Switch to `POST https://jsonplaceholder.typicode.com/posts`, Body → raw → JSON: `{\"title\": \"hello\", \"userId\": 1}`. Expect `201 Created`.",
      ] },
      { type: "h", text: "Variables and environments" },
      { type: "p", text: "Hard-coding `https://qa.shop.example.com` into 200 requests means 200 edits when you switch to staging. Instead write `{{baseUrl}}/orders` and define `baseUrl` in an **environment**." },
      { type: "table", head: ["Environment", "baseUrl", "token"], rows: [
        ["QA", "https://qa.shop.example.com", "(QA token)"],
        ["Staging", "https://staging.shop.example.com", "(staging token)"],
      ] },
      { type: "p", text: "Pick the environment from the top-right dropdown and every request follows." },
      { type: "table", head: ["Scope", "Lives in", "Use for"], rows: [
        ["Global", "Whole workspace", "Rarely: things truly shared everywhere"],
        ["Collection", "One collection", "Values fixed for that API (API version)"],
        ["Environment", "Selected environment", "baseUrl, credentials, per-environment data"],
        ["Data", "CSV/JSON file in a Collection Runner run", "Data-driven runs"],
        ["Local", "One request run (set by script)", "Temporary values"],
      ] },
      { type: "p", text: "When names clash, the **narrowest** scope wins: local → data → environment → collection → global." },
      { type: "callout", tone: "warn", title: "Secrets", text: "Mark tokens and passwords as **secret** type, keep them in the *current value* (not the shared *initial value*), and never commit exported environments with real credentials." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you run the same Postman requests against QA and staging?” Environments with `{{baseUrl}}` and credentials per environment. Know the five variable scopes and which wins." },
    ],
    keyPoints: ["Collections organise requests; environments hold per-environment values.", "Use {{variable}} instead of hard-coded URLs and tokens.", "Scopes: global, collection, environment, data, local; the narrowest wins.", "Keep secrets in current values, never in shared exports."],
    quiz: [
      { q: "A variable exists in both the environment and the collection. Which is used?", options: ["Collection", "Environment", "Random", "Error"], answer: 1, why: "Environment scope is narrower than collection." },
    ],
  },
  {
    slug: "writing-postman-tests-and-chaining-requests",
    title: "Writing Postman tests and chaining requests",
    minutes: 13,
    objectives: ["Write assertions in the Tests (post-response) tab", "Pass values from one response to the next request", "Use pre-request scripts"],
    blocks: [
      { type: "p", text: "Postman scripts are JavaScript. Code in the **post-response (Tests)** tab runs after the response arrives; code in **pre-request** runs before sending." },
      { type: "code", lang: "javascript", caption: "Tests tab of POST {{baseUrl}}/orders", needs: POSTMAN, code: js`pm.test("status is 201", () => {
    pm.response.to.have.status(201);
});

pm.test("responds within 800 ms", () => {
    pm.expect(pm.response.responseTime).to.be.below(800);
});

pm.test("body has id and PENDING status", () => {
    const body = pm.response.json();
    pm.expect(body.id).to.be.a("number");
    pm.expect(body.status).to.eql("PENDING");
    pm.expect(body.items).to.have.lengthOf(1);
});

pm.test("Location header points to the order", () => {
    pm.expect(pm.response.headers.get("Location")).to.include("/orders/");
});

// Chain: save the new id for the next request
pm.environment.set("orderId", pm.response.json().id);` },
      { type: "p", text: "The next request, `GET {{baseUrl}}/orders/{{orderId}}`, now reads the order just created. That chain (create → read → update → delete) is how you test a whole workflow." },
      { type: "h", text: "Pre-request scripts" },
      { type: "code", lang: "javascript", needs: POSTMAN, code: js`// Unique data for every run, so tests don't collide
pm.variables.set("email", "qa+" + Date.now() + "@example.com");
pm.variables.set("randomQty", Math.floor(Math.random() * 5) + 1);
// Body: {"email": "{{email}}", "qty": {{randomQty}}}` },
      { type: "h", text: "Schema check in Postman" },
      { type: "code", lang: "javascript", needs: POSTMAN, code: js`const schema = {
    type: "object",
    required: ["id", "status"],
    properties: { id: { type: "integer" }, status: { type: "string" } }
};
pm.test("matches schema", () => {
    pm.response.to.have.jsonSchema(schema);
});` },
      { type: "callout", tone: "tip", title: "Collection-level scripts", text: "Scripts on the collection or folder run for **every** request inside it, which is ideal for “status is not 5xx” or “response under 2 s” checks, and for fetching a token once." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you pass data between requests in Postman?” Save it with `pm.environment.set` (or `pm.collectionVariables.set`) in the Tests tab, then use `{{name}}` in the next request. Be ready to write a `pm.test` with status, body and response-time checks." },
    ],
    keyPoints: ["pm.test + pm.expect / pm.response.to.have.status for assertions.", "pm.environment.set saves values to chain requests.", "Pre-request scripts generate unique data or tokens.", "jsonSchema assertion validates structure."],
    quiz: [
      { q: "Where do you write assertions on the response?", options: ["Pre-request script", "Tests / post-response script", "Headers tab", "Body tab"], answer: 1, why: "They run after the response arrives." },
    ],
  },
  {
    slug: "authentication-api-keys-basic-bearer-oauth-2-0",
    title: "Authentication: API keys, Basic, Bearer, OAuth 2.0",
    minutes: 14,
    objectives: ["Recognise the four common API authentication schemes", "Explain OAuth 2.0 flows at a tester's level", "Test authentication and authorisation failures"],
    blocks: [
      { type: "p", text: "**Authentication** answers “who are you?”; **authorisation** answers “what are you allowed to do?”. API tests must check both." },
      { type: "table", head: ["Scheme", "How it's sent", "Notes"], rows: [
        ["API key", "Header `X-API-Key: abc123` (or a query param)", "Simple; identifies an app rather than a user"],
        ["Basic", "`Authorization: Basic base64(user:password)`", "Base64 is **encoding, not encryption**: only safe over HTTPS"],
        ["Bearer token", "`Authorization: Bearer eyJhbGciOi...`", "Usually a JWT obtained by logging in; expires"],
        ["OAuth 2.0", "Bearer token issued by an authorisation server", "A framework for getting tokens, with several flows"],
      ] },
      { type: "h", text: "Basic auth is only encoded" },
      { type: "code", lang: "python", code: String.raw`import base64

encoded = base64.b64encode(b"asha:Secret#1").decode()
print("Authorization: Basic " + encoded)
print(base64.b64decode(encoded).decode())` },
      { type: "code", lang: "text", caption: "Output", code: "Authorization: Basic YXNoYTpTZWNyZXQjMQ==\nasha:Secret#1" },
      { type: "h", text: "JWT in one minute" },
      { type: "p", text: "A **JWT** has three Base64URL parts separated by dots: `header.payload.signature`. The payload holds claims such as `sub` (user), `exp` (expiry time) and `role`. Anyone can **read** it; only the server can **sign** it, so a tampered payload must be rejected." },
      { type: "h", text: "OAuth 2.0 flows" },
      { type: "table", head: ["Flow", "Used by"], rows: [
        ["Client credentials", "Service-to-service calls (no user): your test framework often uses this"],
        ["Authorization code + PKCE", "Web and mobile apps signing in a user (“Sign in with Google”)"],
        ["Refresh token", "Getting a new access token without logging in again"],
      ] },
      { type: "code", lang: "text", caption: "Client-credentials token request", code: "POST https://auth.example.com/oauth/token\nContent-Type: application/x-www-form-urlencoded\n\ngrant_type=client_credentials&client_id=qa-suite&client_secret=***&scope=orders.read\n\n→ 200 {\"access_token\": \"eyJ...\", \"token_type\": \"Bearer\", \"expires_in\": 3600}" },
      { type: "p", text: "In Postman, the **Authorization** tab can fetch OAuth 2.0 tokens for you; set the auth type at the collection level so every request inherits it." },
      { type: "h", text: "Auth test checklist" },
      { type: "list", items: [
        "No token → 401. Malformed token → 401. **Expired** token → 401.",
        "Token with a tampered payload (role changed to admin) → 401.",
        "Valid token, wrong role → 403 (e.g. a customer calling `DELETE /users/9`).",
        "User A reading user B's order by changing the ID → 403/404 (this is **IDOR**, one of the most common API vulnerabilities).",
        "Logout / password change actually invalidates old tokens (if the design says so).",
        "Tokens never appear in URLs, logs or error messages.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Authentication vs authorisation?” Identity vs permissions, 401 vs 403. “How do you handle tokens in automation?” Fetch once (client credentials or login API), cache until expiry, inject into every request via a spec or filter, never hard-code." },
    ],
    keyPoints: ["API key, Basic, Bearer and OAuth 2.0 are the common schemes.", "Basic auth is Base64 encoding, not encryption.", "JWTs are readable; the signature prevents tampering.", "Test missing, expired, tampered tokens, wrong roles and IDOR."],
    quiz: [
      { q: "Is Base64 in Basic auth secure on its own?", options: ["Yes, it's encryption", "No, it's reversible encoding; HTTPS is required", "Only with JSON", "Only for GET"], answer: 1, why: "Anyone can decode Base64." },
      { q: "OAuth flow for a test framework calling an API with no user:", options: ["Authorization code", "Client credentials", "Implicit", "Basic"], answer: 1, why: "Machine-to-machine." },
    ],
  },
  {
    slug: "negative-and-security-checks",
    title: "Negative and security checks",
    minutes: 13,
    objectives: ["Design negative API tests systematically", "Run basic security checks every tester should know", "Recognise the OWASP API Top 10 themes"],
    blocks: [
      { type: "p", text: "Happy-path tests prove the API works when used correctly. **Negative tests** prove it fails **safely and clearly** when used incorrectly: the right 4xx code, a helpful message, no data change, no stack trace." },
      { type: "h", text: "A negative-test checklist per field" },
      { type: "table", head: ["Category", "Examples for `\"quantity\": 2`"], rows: [
        ["Missing", "Field absent, body empty, body `{}`"],
        ["Null / empty", "`null`, `\"\"`"],
        ["Wrong type", "`\"two\"`, `true`, `[2]`, `{}`"],
        ["Boundaries", "`0`, `-1`, `1`, max, max + 1, `2147483648`"],
        ["Format", "`2.5` (decimal for an integer field)"],
        ["Extra fields", "`\"price\": 0.01` (can the client set the price?)"],
        ["Malformed body", "Broken JSON, wrong Content-Type"],
      ] },
      { type: "h", text: "Expected behaviour" },
      { type: "list", items: [
        "**4xx**, never 5xx.",
        "An error body that names the problem field, e.g. `{\"error\": \"quantity must be between 1 and 99\"}`.",
        "**No stack traces**, SQL errors or server versions in the response.",
        "**No side effects**: a GET afterwards shows nothing was created or changed.",
      ] },
      { type: "h", text: "Security checks testers can run" },
      { type: "table", head: ["Risk", "Test"], rows: [
        ["Broken object-level authorisation (IDOR)", "Change `/orders/101` to another user's ID"],
        ["Broken authentication", "Missing / expired / tampered tokens"],
        ["Mass assignment", "Send `\"role\": \"admin\"` or `\"price\": 0` in a body"],
        ["Excessive data exposure", "Does the user response include password hashes, internal flags, other users' emails?"],
        ["Rate limiting", "Rapid repeated logins → 429, account lockout"],
        ["Injection", "`' OR '1'='1`, `<script>` in fields: no 500s, no data leak, stored text is escaped when displayed"],
        ["Transport", "HTTP redirects to HTTPS; cookies have Secure/HttpOnly"],
      ] },
      { type: "callout", tone: "warn", title: "Stay inside your authorisation", text: "Run security probes only against environments you're allowed to test, never against production or third-party APIs without written permission. Destructive or high-volume tests (load, fuzzing) need agreement from the team that owns the system." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What negative tests would you write for a create-user API?” Walk through missing/null/wrong-type/boundary/format/extra fields, duplicate email (409), auth failures, and verifying no side effects. Mentioning IDOR and mass assignment marks you as senior." },
    ],
    keyPoints: ["For each field: missing, null, wrong type, boundaries, format, extras.", "Failures must be 4xx with a clear message, no stack trace, no side effects.", "Check IDOR, auth, mass assignment, data exposure, rate limits, injection.", "Only test systems you're authorised to test."],
    quiz: [
      { q: "Sending `\"role\": \"admin\"` in a sign-up body tests for…", options: ["Rate limiting", "Mass assignment", "Caching", "CORS"], answer: 1, why: "Can the client set fields it shouldn't?" },
      { q: "An invalid quantity returns 500 with a stack trace. How many problems?", options: ["None", "Two: wrong status and information leak", "One: slow response", "It's correct"], answer: 1, why: "Should be 4xx, and stack traces leak internals." },
    ],
  },
  {
    slug: "collections-and-newman-in-ci",
    title: "Collections and Newman in CI",
    minutes: 10,
    objectives: ["Run a collection with the Collection Runner and data files", "Run collections from the command line with Newman", "Add Newman to a CI pipeline"],
    blocks: [
      { type: "h", text: "Collection Runner" },
      { type: "p", text: "The Runner executes every request in a collection, in order, with their tests. Attach a **CSV or JSON data file** to repeat the run once per row; each column becomes a `{{variable}}`." },
      { type: "code", lang: "text", caption: "logins.csv", code: "email,password,expectedStatus\nasha@example.com,Valid#123,200\nasha@example.com,wrong,401\n,Valid#123,400" },
      { type: "code", lang: "javascript", caption: "Tests tab using the data row", needs: POSTMAN, code: js`pm.test("status matches the data row", () => {
    pm.response.to.have.status(Number(pm.iterationData.get("expectedStatus")));
});` },
      { type: "h", text: "Newman: Postman on the command line" },
      { type: "code", lang: "bash", needs: "Node.js + npm install -g newman newman-reporter-htmlextra", code: "newman run shop-api.postman_collection.json \\\n  -e qa.postman_environment.json \\\n  -d logins.csv \\\n  --reporters cli,junit,htmlextra \\\n  --reporter-junit-export results/newman.xml \\\n  --reporter-htmlextra-export results/newman.html" },
      { type: "p", text: "Export the collection and environment from Postman (or fetch them through the Postman API), then commit the collection to Git. Newman exits with a non-zero code if any test fails, which fails the CI build." },
      { type: "code", lang: "yaml", file: ".github/workflows/api-tests.yml", needs: "GitHub Actions", code: `name: API tests
on: [pull_request]
jobs:
  newman:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm install -g newman newman-reporter-htmlextra
      - run: >
          newman run api/shop-api.postman_collection.json
          -e api/qa.postman_environment.json
          --env-var "token=\${{ secrets.QA_API_TOKEN }}"
          --reporters cli,junit,htmlextra
          --reporter-junit-export results/newman.xml
          --reporter-htmlextra-export results/newman.html
      - uses: actions/upload-artifact@v4
        if: always()
        with: { name: newman-report, path: results/ }` },
      { type: "callout", tone: "tip", title: "Postman or code?", text: "Postman + Newman is excellent for exploration, smoke suites and teams with fewer programmers. For large suites with complex logic, shared utilities and code review, a code framework (Rest Assured, pytest + requests, Playwright) scales better. Many teams use both." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you run Postman tests in CI?” Export the collection and environment, run with Newman, pass secrets with `--env-var`, publish JUnit/HTML reports. Data-driven runs use `-d data.csv` and `pm.iterationData`." },
    ],
    keyPoints: ["Collection Runner + CSV/JSON data = data-driven runs (pm.iterationData).", "Newman runs collections from the command line and fails the build on test failures.", "Pass secrets with --env-var; publish JUnit/HTML reports.", "Postman for exploration and smoke; code frameworks for large suites."],
    quiz: [
      { q: "Read the current data-file row in a Postman test:", options: ["pm.environment.get", "pm.iterationData.get", "pm.globals.get", "pm.request.get"], answer: 1, why: "iterationData holds the current row." },
    ],
  },

  /* ───────────── Rest Assured ───────────── */
  {
    slug: "given-when-then-with-rest-assured",
    title: "Given–when–then with Rest Assured",
    minutes: 13,
    objectives: ["Add Rest Assured to a Maven project", "Write requests in given/when/then style", "Assert status, headers and body with Hamcrest matchers"],
    blocks: [
      { type: "p", text: "**Rest Assured** is the most widely used Java library for API test automation. Its fluent **given → when → then** style reads like a test case: given this request setup, when I call this endpoint, then I expect this response." },
      { type: "code", lang: "xml", caption: "pom.xml dependencies", needs: "Maven", code: `<dependency>
  <groupId>io.rest-assured</groupId>
  <artifactId>rest-assured</artifactId>
  <version>5.5.0</version>
  <scope>test</scope>
</dependency>
<dependency>
  <groupId>io.rest-assured</groupId>
  <artifactId>json-schema-validator</artifactId>
  <version>5.5.0</version>
  <scope>test</scope>
</dependency>
<dependency>
  <groupId>org.testng</groupId>
  <artifactId>testng</artifactId>
  <version>7.10.2</version>
  <scope>test</scope>
</dependency>` },
      { type: "code", lang: "java", needs: RA, code: java`import static io.restassured.RestAssured.*;
import static org.hamcrest.Matchers.*;
import io.restassured.http.ContentType;
import org.testng.annotations.Test;

public class UsersTest {

    @Test
    public void getUserById() {
        given()
            .baseUri("https://jsonplaceholder.typicode.com")
            .pathParam("id", 1)
        .when()
            .get("/users/{id}")
        .then()
            .statusCode(200)
            .contentType(ContentType.JSON)
            .body("id", equalTo(1))
            .body("name", not(emptyString()))
            .body("address.city", notNullValue())
            .time(lessThan(2000L));
    }

    @Test
    public void createPost() {
        String body = """
            {"title": "QA Arena", "body": "API testing", "userId": 1}
            """;
        given()
            .baseUri("https://jsonplaceholder.typicode.com")
            .contentType(ContentType.JSON)
            .body(body)
        .when()
            .post("/posts")
        .then()
            .statusCode(201)
            .body("title", equalTo("QA Arena"))
            .body("id", notNullValue());
    }
}` },
      { type: "table", head: ["Part", "Typical calls"], rows: [
        ["`given()`", "`baseUri`, `basePath`, `header`, `queryParam`, `pathParam`, `contentType`, `body`, `auth()`"],
        ["`when()`", "`get`, `post`, `put`, `patch`, `delete`"],
        ["`then()`", "`statusCode`, `header`, `contentType`, `body(path, matcher)`, `time`"],
      ] },
      { type: "h", text: "Useful Hamcrest matchers" },
      { type: "table", head: ["Matcher", "Example"], rows: [
        ["`equalTo`", "`body(\"status\", equalTo(\"PAID\"))`"],
        ["`hasSize`", "`body(\"items\", hasSize(3))`"],
        ["`hasItem` / `hasItems`", "`body(\"items.sku\", hasItem(\"MOUSE-01\"))`"],
        ["`greaterThan` / `lessThan`", "`body(\"total\", greaterThan(0f))`"],
        ["`containsString`", "`body(\"message\", containsString(\"created\"))`"],
        ["`everyItem`", "`body(\"items.qty\", everyItem(greaterThan(0)))`"],
      ] },
      { type: "callout", tone: "tip", title: "Debug with logging", text: "`.log().all()` after `given()` prints the request; `.then().log().ifValidationFails()` prints the response only when an assertion fails, so CI logs stay clean." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "Expect to write a Rest Assured test live: GET with a path param, assert status, a nested field and a list size; or a POST with a JSON body asserting 201. Know `given/when/then`, Hamcrest matchers, and `log().ifValidationFails()`." },
    ],
    keyPoints: ["given() sets up, when() calls, then() asserts.", "body(path, matcher) checks fields using GPath and Hamcrest.", "statusCode, header, contentType and time assertions.", "log().ifValidationFails() for debugging."],
    quiz: [
      { q: "Where does `.statusCode(201)` go?", options: ["given()", "when()", "then()", "pom.xml"], answer: 2, why: "Assertions belong in then()." },
      { q: "Assert a JSON array `items` has 3 entries:", options: ["equalTo(3)", "hasSize(3)", "hasItem(3)", "containsString(\"3\")"], answer: 1, why: "hasSize checks collection length." },
    ],
  },
  {
    slug: "request-and-response-specifications",
    title: "Request and response specifications",
    minutes: 11,
    objectives: ["Remove duplication with RequestSpecBuilder and ResponseSpecBuilder", "Inject authentication once", "Use filters for logging"],
    blocks: [
      { type: "p", text: "After ten tests, every one repeats the base URI, content type, token and “status is not 5xx”. **Specifications** define that once." },
      { type: "code", lang: "java", file: "src/test/java/com/acme/api/Specs.java", needs: RA, code: java`public final class Specs {

    public static RequestSpecification request() {
        return new RequestSpecBuilder()
                .setBaseUri(Config.get("api.baseUrl"))
                .setBasePath("/api/v1")
                .setContentType(ContentType.JSON)
                .setAccept(ContentType.JSON)
                .addHeader("Authorization", "Bearer " + TokenManager.token())
                .addHeader("X-Request-Id", UUID.randomUUID().toString())
                .addFilter(new RequestLoggingFilter(LogDetail.METHOD))
                .addFilter(new ErrorLoggingFilter())
                .build();
    }

    public static ResponseSpecification ok() {
        return new ResponseSpecBuilder()
                .expectStatusCode(200)
                .expectContentType(ContentType.JSON)
                .expectResponseTime(lessThan(3000L))
                .build();
    }

    public static ResponseSpecification created() {
        return new ResponseSpecBuilder()
                .expectStatusCode(201)
                .expectHeader("Location", notNullValue())
                .build();
    }
}` },
      { type: "code", lang: "java", needs: RA, code: java`@Test
public void listShippedOrders() {
    given()
        .spec(Specs.request())
        .queryParam("status", "SHIPPED")
    .when()
        .get("/orders")
    .then()
        .spec(Specs.ok())
        .body("items.status", everyItem(equalTo("SHIPPED")));
}` },
      { type: "h", text: "A token manager" },
      { type: "code", lang: "java", needs: RA, code: java`public final class TokenManager {
    private static String token;
    private static Instant expiresAt = Instant.EPOCH;

    public static synchronized String token() {
        if (Instant.now().isAfter(expiresAt.minusSeconds(60))) {      // refresh a minute early
            Response res = given()
                    .baseUri(Config.get("auth.url"))
                    .formParam("grant_type", "client_credentials")
                    .formParam("client_id", Config.get("client.id"))
                    .formParam("client_secret", System.getenv("CLIENT_SECRET"))
                    .post("/oauth/token");
            token = res.path("access_token");
            expiresAt = Instant.now().plusSeconds(res.<Integer>path("expires_in"));
        }
        return token;
    }
}` },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you avoid repeating setup in Rest Assured?” `RequestSpecBuilder` / `ResponseSpecBuilder`, applied with `.spec(...)`, plus a token manager that caches and refreshes. Filters handle logging and custom behaviour (e.g. attaching requests to Allure)." },
    ],
    keyPoints: ["RequestSpecBuilder: base URI, path, headers, auth, filters.", "ResponseSpecBuilder: common status, content type, response time.", "Apply with given().spec(...) and then().spec(...).", "Cache tokens and refresh them before expiry."],
    quiz: [
      { q: "Share base URI and auth headers across 50 tests:", options: ["Copy-paste", "RequestSpecification", "Static strings in each test", "testng.xml"], answer: 1, why: "Build it once and apply with spec()." },
    ],
  },
  {
    slug: "validating-json-jsonpath-and-schema",
    title: "Validating JSON: JsonPath and schema",
    minutes: 12,
    objectives: ["Extract values with JsonPath and GPath expressions", "Filter arrays inside paths", "Validate a response against a JSON Schema"],
    blocks: [
      { type: "code", lang: "json", caption: "GET /orders/58213", code: `{
  "id": 58213,
  "customer": { "id": 7, "name": "Asha" },
  "items": [
    { "sku": "MOUSE-01", "qty": 2, "price": 19.99 },
    { "sku": "PAD-02", "qty": 1, "price": 4.5 },
    { "sku": "CABLE-03", "qty": 3, "price": 2.0 }
  ]
}` },
      { type: "table", head: ["Rest Assured (GPath) path", "Result"], rows: [
        ["`customer.name`", "`\"Asha\"`"],
        ["`items[0].sku`", "`\"MOUSE-01\"`"],
        ["`items.sku`", "`[\"MOUSE-01\", \"PAD-02\", \"CABLE-03\"]`"],
        ["`items.size()`", "`3`"],
        ["`items.find { it.qty > 2 }.sku`", "`\"CABLE-03\"`"],
        ["`items.findAll { it.price < 5 }.sku`", "`[\"PAD-02\", \"CABLE-03\"]`"],
        ["`items.collect { it.qty * it.price }.sum()`", "`50.48` (floating-point, compare with a tolerance)"],
      ] },
      { type: "code", lang: "java", needs: RA, code: java`Response res = given().spec(Specs.request()).get("/orders/58213");

JsonPath json = res.jsonPath();
String name = json.getString("customer.name");
List<String> skus = json.getList("items.sku");
int count = json.getInt("items.size()");
float firstPrice = json.getFloat("items[0].price");

// Extract and reuse in the next call
int customerId = given().spec(Specs.request()).get("/orders/58213")
        .then().statusCode(200)
        .extract().path("customer.id");

// Assert straight in then()
res.then()
   .body("items.findAll { it.price < 5 }.sku", hasItems("PAD-02", "CABLE-03"))
   .body("items.qty", everyItem(greaterThan(0)));` },
      { type: "h", text: "Schema validation" },
      { type: "code", lang: "java", needs: RA, code: java`import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;

given().spec(Specs.request())
.when().get("/orders/58213")
.then()
    .statusCode(200)
    .body(matchesJsonSchemaInClasspath("schemas/order.schema.json"));   // src/test/resources/schemas/` },
      { type: "callout", tone: "tip", title: "Two syntaxes called “JsonPath”", text: "Rest Assured uses **GPath** (Groovy) syntax: `items.find { it.qty > 2 }`. Other tools (Jayway JsonPath, Postman visualisers, many online testers) use `$.items[?(@.qty > 2)]`. Same idea, different notation; check which your tool expects." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you extract a value from a response?” `extract().path(...)` or `jsonPath().getString(...)`. “Find an item by condition?” GPath `find` / `findAll`. “Validate structure?” `matchesJsonSchemaInClasspath`." },
    ],
    keyPoints: ["GPath: dot paths, [index], .size(), find / findAll / collect.", "extract().path() or jsonPath() to reuse values.", "matchesJsonSchemaInClasspath validates structure.", "Rest Assured's GPath differs from $.-style JsonPath."],
    quiz: [
      { q: "GPath to get all SKUs from `items`:", options: ["items[*]", "items.sku", "$.sku", "sku.items"], answer: 1, why: "A path on a list collects that field from each element." },
    ],
  },
  {
    slug: "serialization-with-pojos",
    title: "Serialization with POJOs",
    minutes: 11,
    objectives: ["Send Java objects as JSON bodies (serialization)", "Read responses into Java objects (deserialization)", "Use builders for readable test data"],
    blocks: [
      { type: "p", text: "Building JSON with strings gets messy and error-prone. Instead, model the body as a **POJO** (Plain Old Java Object). Rest Assured uses Jackson (add `jackson-databind`) to turn objects into JSON (**serialization**) and JSON into objects (**deserialization**)." },
      { type: "code", lang: "java", needs: RA + " + jackson-databind", code: java`@JsonInclude(JsonInclude.Include.NON_NULL)            // skip null fields in the request
@JsonIgnoreProperties(ignoreUnknown = true)           // don't fail if the API adds fields
public class Order {
    private Integer id;
    private int customerId;
    private List<OrderItem> items = new ArrayList<>();
    private String status;

    public Order() {}                                 // Jackson needs a no-args constructor
    public Order(int customerId) { this.customerId = customerId; }

    public Order addItem(String sku, int qty) { items.add(new OrderItem(sku, qty)); return this; }

    // getters and setters omitted for brevity (or use Lombok @Data / Java records)
}

public record OrderItem(String sku, int qty) {}` },
      { type: "code", lang: "java", needs: RA + " + jackson-databind", code: java`@Test
public void createOrderFromPojo() {
    Order request = new Order(7).addItem("MOUSE-01", 2).addItem("PAD-02", 1);

    Order created = given()
            .spec(Specs.request())
            .body(request)                       // serialized to JSON
        .when()
            .post("/orders")
        .then()
            .spec(Specs.created())
            .extract().as(Order.class);          // deserialized from JSON

    Assert.assertNotNull(created.getId());
    Assert.assertEquals(created.getStatus(), "PENDING");
    Assert.assertEquals(created.getItems().size(), 2);
}

// Lists
List<Order> orders = given().spec(Specs.request()).get("/orders")
        .then().extract().jsonPath().getList("items", Order.class);` },
      { type: "list", items: [
        "`@JsonProperty(\"customer_id\")` maps a snake_case JSON name to a camelCase field.",
        "`ignoreUnknown = true` keeps tests from breaking when the API adds a new field (decide deliberately whether that's what you want).",
        "Builders or factory methods (`TestData.validOrder()`) keep test data readable and in one place.",
        "For negative tests (wrong types, missing fields), a `Map` or raw JSON string is easier than a POJO.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What is serialization and deserialization in API testing?” Object → JSON for requests, JSON → object for responses, via Jackson/Gson. Mention annotations (`@JsonProperty`, `@JsonIgnoreProperties`) and when you'd still use a Map." },
    ],
    keyPoints: ["POJOs model request/response bodies.", "body(pojo) serializes; extract().as(Class) deserializes.", "Jackson annotations handle naming and unknown fields.", "Use Maps/raw JSON for invalid-body negative tests."],
    quiz: [
      { q: "Turning a JSON response into a Java object is…", options: ["Serialization", "Deserialization", "Encoding", "Parsing XML"], answer: 1, why: "JSON → object." },
    ],
  },
  {
    slug: "building-an-api-framework",
    title: "Building an API framework",
    minutes: 15,
    objectives: ["Lay out a maintainable Rest Assured framework", "Separate endpoints, models, data and tests", "Plug in reporting and CI"],
    blocks: [
      { type: "code", lang: "text", caption: "Folder structure", code: "api-tests/\n├── pom.xml\n├── testng.xml\n└── src/test/\n    ├── java/com/acme/api/\n    │   ├── config/        Config.java          ← reads env-specific properties\n    │   ├── auth/          TokenManager.java\n    │   ├── specs/         Specs.java           ← request/response specs\n    │   ├── clients/       OrdersClient.java    ← one class per resource (endpoints)\n    │   ├── models/        Order.java, OrderItem.java\n    │   ├── data/          TestData.java        ← builders, random data\n    │   ├── utils/         Retry.java, Json.java\n    │   └── tests/         OrdersTest.java, AuthTest.java\n    └── resources/\n        ├── config/qa.properties, staging.properties\n        └── schemas/order.schema.json" },
      { type: "h", text: "Clients: the API equivalent of page objects" },
      { type: "code", lang: "java", file: "clients/OrdersClient.java", needs: RA, code: java`public class OrdersClient {
    private static final String ORDERS = "/orders";

    public Response create(Order order) {
        return given().spec(Specs.request()).body(order).post(ORDERS);
    }

    public Response get(int id) {
        return given().spec(Specs.request()).pathParam("id", id).get(ORDERS + "/{id}");
    }

    public Response cancel(int id) {
        return given().spec(Specs.request()).pathParam("id", id).post(ORDERS + "/{id}/cancel");
    }
}` },
      { type: "code", lang: "java", file: "tests/OrdersTest.java", needs: RA, code: java`public class OrdersTest {
    private final OrdersClient orders = new OrdersClient();

    @Test(groups = {"smoke"})
    public void createdOrderCanBeCancelled() {
        int id = orders.create(TestData.validOrder())
                .then().spec(Specs.created()).extract().path("id");

        orders.cancel(id).then().statusCode(200);

        orders.get(id).then()
                .spec(Specs.ok())
                .body("status", equalTo("CANCELLED"));
    }

    @Test
    public void cannotCancelSomeoneElsesOrder() {
        int othersOrder = TestData.orderOwnedByAnotherUser();
        orders.cancel(othersOrder).then().statusCode(anyOf(is(403), is(404)));
    }
}` },
      { type: "h", text: "Framework checklist" },
      { type: "list", items: [
        "**Environment** chosen by `-Denv=staging`; secrets from environment variables.",
        "**Clients** own URLs and HTTP details; tests read like business flows.",
        "**Models + builders** for data; unique values per test so parallel runs don't collide.",
        "**Clean-up**: delete what you created (in `@AfterMethod` or via an API), or use disposable test accounts.",
        "**Reporting**: Allure with the `AllureRestAssured` filter attaches every request and response.",
        "**CI**: `mvn test -Denv=qa -Dgroups=smoke` on every PR; full suite nightly.",
        "**Contract**: schema checks on every major response.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Explain your API framework.” Use the layers above: config → auth → specs → clients → models/data → tests → reporting → CI. Then give one concrete improvement you made (token caching, parallel-safe data, Allure filter), because interviewers remember specifics." },
    ],
    keyPoints: ["Layers: config, auth, specs, clients, models, data, tests.", "Clients wrap endpoints the way page objects wrap pages.", "Unique data + clean-up = parallel-safe tests.", "Allure filter for request/response evidence; CI runs smoke on PRs."],
    quiz: [
      { q: "In an API framework, the class holding `/orders` endpoint calls is the…", options: ["Model", "Client (service) class", "Spec", "Test"], answer: 1, why: "Clients wrap HTTP details for a resource." },
    ],
  },
];

export const apiPostmanRestAssured: Lesson[] = applySplits(apiPostmanRestAssuredRaw, apiSplits);

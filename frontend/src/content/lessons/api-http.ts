import type { Lesson } from "../types";
import { applySplits } from "../split";
import { apiSplits } from "../splits/automation";

const py = String.raw;

const apiHttpRaw: Lesson[] = [
  {
    slug: "what-an-api-is-rest-vs-soap",
    title: "What an API is; REST vs SOAP",
    minutes: 12,
    objectives: ["Explain what an API is with a real-world picture", "Describe the request/response cycle", "Compare REST and SOAP", "Explain why testers test APIs directly"],
    blocks: [
      { type: "p", text: "An **API** (Application Programming Interface) is a contract that lets one program ask another for data or actions. When the mobile app shows your orders, it doesn't read the database. It sends a request such as `GET /orders` to the backend's API and displays the response." },
      { type: "p", text: "Think of a restaurant: you (the client) never enter the kitchen (the server). You give an order to the waiter (the API) in an agreed format (the menu), and the waiter brings back the dish (the response) or tells you it's unavailable (an error)." },
      { type: "h", text: "One request, one response" },
      { type: "code", lang: "text", caption: "An HTTP request…", code: "POST /api/orders HTTP/1.1\nHost: shop.example.com\nContent-Type: application/json\nAuthorization: Bearer eyJhbGciOi...\n\n{\"productId\": 42, \"quantity\": 2}" },
      { type: "code", lang: "text", caption: "…and its response", code: "HTTP/1.1 201 Created\nContent-Type: application/json\nLocation: /api/orders/58213\n\n{\"id\": 58213, \"status\": \"PENDING\", \"total\": 39.98}" },
      { type: "list", items: [
        "**Request:** method (`POST`), URL/endpoint (`/api/orders`), headers (metadata), optional body (data).",
        "**Response:** status code (`201`), headers, optional body.",
      ] },
      { type: "h", text: "REST vs SOAP" },
      { type: "table", head: ["", "REST", "SOAP"], rows: [
        ["What it is", "An architectural style using plain HTTP", "A strict protocol with an XML envelope"],
        ["Data format", "Usually JSON (also XML, text…)", "Always XML"],
        ["Contract", "Optional (OpenAPI/Swagger)", "Mandatory WSDL file"],
        ["Operations", "HTTP methods on resources: `GET /users/7`", "Named operations: `<GetUser>` posted to one URL"],
        ["Errors", "HTTP status codes", "`<soap:Fault>` element (usually with HTTP 500)"],
        ["Where you meet it", "Almost all modern web and mobile backends", "Banking, insurance, telecom and older enterprise systems"],
      ] },
      { type: "code", lang: "xml", caption: "A SOAP request body", code: `<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <GetAccountBalance xmlns="http://bank.example.com/">
      <AccountId>100245</AccountId>
    </GetAccountBalance>
  </soap:Body>
</soap:Envelope>` },
      { type: "h", text: "Why testers test APIs directly" },
      { type: "list", items: [
        "**Earlier:** the API is often ready before the UI.",
        "**Faster and more stable:** a request takes milliseconds; no browser, no locators.",
        "**Deeper:** you can send inputs the UI would never allow, such as negative quantities, missing fields or other users' IDs.",
        "**Pinpoints defects:** if the API returns the wrong total, the bug is in the backend, not the UI.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What's the difference between REST and SOAP?” Cover format (JSON vs XML-only), contract (optional OpenAPI vs mandatory WSDL), style (resources and HTTP methods vs operations), and error handling. Then add why API testing matters: earlier, faster, more coverage than UI tests." },
    ],
    keyPoints: ["An API is a contract between programs: request in, response out.", "Requests have a method, URL, headers and body; responses have a status, headers and body.", "REST = HTTP style, usually JSON; SOAP = XML protocol with a WSDL.", "API tests are faster, earlier and reach cases the UI hides."],
    quiz: [
      { q: "Which is mandatory for SOAP services?", options: ["OpenAPI file", "WSDL", "JSON body", "OAuth"], answer: 1, why: "SOAP services are described by a WSDL." },
      { q: "Where does the HTTP status code appear?", options: ["Request headers", "Response's first line", "Request body", "URL"], answer: 1, why: "e.g. HTTP/1.1 201 Created." },
    ],
  },
  {
    slug: "http-methods-and-idempotency",
    title: "HTTP methods and idempotency",
    minutes: 12,
    objectives: ["Use GET, POST, PUT, PATCH and DELETE correctly", "Explain safe and idempotent methods", "Design tests around each method's rules"],
    blocks: [
      { type: "table", head: ["Method", "Purpose", "Body?", "Safe", "Idempotent", "Typical success"], rows: [
        ["`GET`", "Read a resource or list", "No", "Yes", "Yes", "200 OK"],
        ["`POST`", "Create a resource / trigger an action", "Yes", "No", "**No**", "201 Created"],
        ["`PUT`", "Replace a resource completely", "Yes", "No", "Yes", "200 OK / 204 No Content"],
        ["`PATCH`", "Change some fields", "Yes", "No", "Not guaranteed", "200 OK"],
        ["`DELETE`", "Remove a resource", "Usually no", "No", "Yes", "204 No Content"],
        ["`HEAD`", "Like GET but headers only", "No", "Yes", "Yes", "200 OK"],
        ["`OPTIONS`", "Which methods are allowed (CORS)", "No", "Yes", "Yes", "204 / 200"],
      ] },
      { type: "list", items: [
        "**Safe** = doesn't change data on the server. Calling GET 100 times must not change anything.",
        "**Idempotent** = calling it once or many times leaves the server in the **same state**. Deleting order 7 twice: it's gone either way (the second call may return 404, but the state is the same).",
        "POST is **not** idempotent: sending “create order” twice normally creates two orders.",
      ] },
      { type: "h", text: "PUT vs PATCH" },
      { type: "code", lang: "json", caption: "Current user", code: "{ \"id\": 7, \"name\": \"Asha\", \"email\": \"asha@example.com\", \"city\": \"Pune\" }" },
      { type: "code", lang: "text", caption: "PATCH changes one field; PUT replaces everything", code: "PATCH /users/7   {\"city\": \"Mumbai\"}\n→ {\"id\": 7, \"name\": \"Asha\", \"email\": \"asha@example.com\", \"city\": \"Mumbai\"}\n\nPUT /users/7     {\"name\": \"Asha\", \"city\": \"Mumbai\"}\n→ {\"id\": 7, \"name\": \"Asha\", \"email\": null, \"city\": \"Mumbai\"}     ← email lost: PUT sends the full object" },
      { type: "h", text: "Test ideas per method" },
      { type: "table", head: ["Method", "Things to check"], rows: [
        ["GET", "Correct data, pagination, filters, sorting, 404 for unknown IDs, no data from other users"],
        ["POST", "201 + Location header, created data readable by GET, duplicates, missing/invalid fields → 400, double-click / retry behaviour"],
        ["PUT/PATCH", "Only intended fields change, validation, 404 for unknown IDs, concurrent updates"],
        ["DELETE", "204, then GET → 404, deleting twice, deleting someone else's resource → 403/404"],
        ["Any", "Wrong method → 405 Method Not Allowed"],
      ] },
      { type: "callout", tone: "tip", title: "Why idempotency matters", text: "Networks fail and clients retry. If a payment POST is retried after a timeout, the customer could be charged twice. Many payment APIs accept an `Idempotency-Key` header so retries are safe. That's a great thing to test." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Difference between PUT and PATCH?” Full replace vs partial update. “Which methods are idempotent?” GET, PUT, DELETE, HEAD, OPTIONS, but not POST (and PATCH isn't guaranteed). “Can GET have a body?” Technically allowed but ignored by most servers; don't rely on it." },
    ],
    keyPoints: ["GET reads, POST creates, PUT replaces, PATCH updates partially, DELETE removes.", "Safe = no change; idempotent = same end state after repeated calls.", "POST isn't idempotent: test duplicate submissions.", "Unsupported method → 405."],
    quiz: [
      { q: "Which method is NOT idempotent?", options: ["GET", "PUT", "DELETE", "POST"], answer: 3, why: "Each POST may create a new resource." },
      { q: "Update only a user's phone number:", options: ["PUT", "PATCH", "GET", "HEAD"], answer: 1, why: "PATCH sends only the changed fields." },
    ],
  },
  {
    slug: "status-codes-that-matter",
    title: "Status codes that matter",
    minutes: 11,
    objectives: ["Read the five status code families", "Know the 15 codes testers meet most", "Spot wrong status codes as defects"],
    blocks: [
      { type: "table", head: ["Family", "Meaning", "Who's at fault"], rows: [
        ["1xx", "Informational", "–"],
        ["2xx", "Success", "Nobody"],
        ["3xx", "Redirection", "–"],
        ["4xx", "Client error", "The request (caller)"],
        ["5xx", "Server error", "The server"],
      ] },
      { type: "table", head: ["Code", "Name", "When"], rows: [
        ["200", "OK", "Successful GET/PUT/PATCH with a body"],
        ["201", "Created", "POST created something (often with a Location header)"],
        ["204", "No Content", "Success with no body (DELETE)"],
        ["301 / 302", "Moved / Found", "Redirects"],
        ["304", "Not Modified", "Cached copy still valid"],
        ["400", "Bad Request", "Malformed JSON, invalid field values"],
        ["401", "Unauthorized", "Not authenticated: missing or invalid token"],
        ["403", "Forbidden", "Authenticated but not allowed"],
        ["404", "Not Found", "No such resource (or hidden from you)"],
        ["405", "Method Not Allowed", "Wrong HTTP method"],
        ["409", "Conflict", "Duplicate email, version clash"],
        ["415", "Unsupported Media Type", "Wrong Content-Type"],
        ["422", "Unprocessable Entity", "Valid JSON but breaks business rules"],
        ["429", "Too Many Requests", "Rate limit hit"],
        ["500", "Internal Server Error", "Unhandled exception: almost always a bug"],
        ["502 / 503 / 504", "Bad Gateway / Unavailable / Gateway Timeout", "Upstream or infrastructure problems"],
      ] },
      { type: "callout", tone: "warn", title: "401 vs 403", text: "**401**: “who are you?” (no valid credentials). **403**: “I know who you are, and you can't do this” (permissions). Mixing them up is a common interview trap and a common API defect." },
      { type: "h", text: "Wrong status codes are bugs" },
      { type: "list", items: [
        "Validation error returned as **500** → the server crashed on bad input; it should be 400/422.",
        "Error returned as **200** with `{\"success\": false}` → monitoring and clients can't detect failures.",
        "Missing record returned as **200** with an empty body → should usually be 404.",
        "Another user's order returned as **403** instead of **404** can leak that the order exists. Teams decide which they want; test that it's consistent.",
      ] },
      { type: "h", text: "Try it: classify a code" },
      { type: "code", lang: "python", code: py`def family(code):
    if 200 <= code < 300:
        return "success"
    if 400 <= code < 500:
        return "client error"
    if 500 <= code < 600:
        return "server error"
    return "other"

for code in [201, 404, 503, 302]:
    print(code, family(code))` },
      { type: "code", lang: "text", caption: "Output", code: "201 success\n404 client error\n503 server error\n302 other" },
      { type: "callout", tone: "interview", title: "Interview angle", text: "Expect: “401 vs 403”, “400 vs 422”, “When would you expect 201, 204, 409, 429?”, and “An API returns 500 when the email field is missing. Is that a bug?” (Yes: input validation should give 400/422.)" },
    ],
    keyPoints: ["2xx success, 4xx caller's fault, 5xx server's fault.", "201 Created, 204 No Content, 409 Conflict, 422 business-rule failure, 429 rate limit.", "401 = unauthenticated, 403 = not permitted.", "500 on bad input, or errors with 200, are defects."],
    practice: [
      { task: "Write a loop that prints `retry` for 429, 502, 503 and 504, and `no retry` for any other code in `[200, 400, 429, 500, 503]`.", lang: "python", starter: "codes = [200, 400, 429, 500, 503]\n", hint: "Put the retryable codes in a set and use `in`.", solution: "codes = [200, 400, 429, 500, 503]\nretryable = {429, 502, 503, 504}\nfor code in codes:\n    print(code, \"retry\" if code in retryable else \"no retry\")", output: "200 no retry\n400 no retry\n429 retry\n500 no retry\n503 retry" },
    ],
    quiz: [
      { q: "Valid token, but the user lacks permission:", options: ["401", "403", "404", "500"], answer: 1, why: "Authenticated but forbidden." },
      { q: "A DELETE succeeds and returns no body:", options: ["200", "201", "204", "202"], answer: 2, why: "204 No Content." },
    ],
  },
  {
    slug: "headers-query-params-and-path-params",
    title: "Headers, query params and path params",
    minutes: 10,
    objectives: ["Tell path parameters from query parameters", "Use the headers that matter in testing", "Build URLs correctly with encoding"],
    blocks: [
      { type: "code", lang: "text", code: "GET https://shop.example.com/api/users/7/orders?status=SHIPPED&page=2&size=20\n    └─────── base URL ───────┘└──── path ────┘└────────── query string ─────────┘\n                                     ↑\n                         path parameter: userId = 7" },
      { type: "table", head: ["", "Path parameter", "Query parameter"], rows: [
        ["Identifies", "**Which** resource (`/users/7`)", "**How** to filter, sort or page it"],
        ["Required?", "Yes: part of the route", "Usually optional"],
        ["Missing it", "Different route → often 404/405", "Default behaviour"],
        ["Example", "`/orders/58213`", "`?sort=date&order=desc`"],
      ] },
      { type: "h", text: "Headers you'll use constantly" },
      { type: "table", head: ["Header", "Direction", "Purpose"], rows: [
        ["`Content-Type: application/json`", "Request & response", "Format of the body being sent"],
        ["`Accept: application/json`", "Request", "Format the client wants back"],
        ["`Authorization: Bearer <token>`", "Request", "Credentials"],
        ["`X-Request-Id` / `X-Correlation-Id`", "Both", "Trace one request through logs"],
        ["`Location`", "Response", "URL of a newly created resource (201)"],
        ["`Cache-Control`, `ETag`", "Response", "Caching rules"],
        ["`Retry-After`", "Response", "How long to wait after 429/503"],
        ["`Set-Cookie`", "Response", "Session cookies: check Secure, HttpOnly, SameSite flags"],
      ] },
      { type: "h", text: "Encoding query values" },
      { type: "code", lang: "python", code: py`from urllib.parse import urlencode, quote

params = {"q": "red shoes & socks", "size": 20}
print("/search?" + urlencode(params))
print("/files/" + quote("my report.pdf"))` },
      { type: "code", lang: "text", caption: "Output", code: "/search?q=red+shoes+%26+socks&size=20\n/files/my%20report.pdf" },
      { type: "p", text: "Without encoding, the `&` in “shoes & socks” would split the value into a new parameter. Tools like Postman and Rest Assured encode for you; when building URLs by hand, encode." },
      { type: "h", text: "Test ideas" },
      { type: "list", items: [
        "Path: non-existent ID, non-numeric ID (`/users/abc`), negative or huge IDs, another user's ID.",
        "Query: missing, empty, invalid values (`page=-1`, `size=100000`), unknown parameters, special characters.",
        "Headers: missing `Content-Type` (expect 415), wrong `Accept` (406), missing or expired `Authorization` (401).",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Path param vs query param?” Path identifies the resource; query filters, sorts or pages it. “Content-Type vs Accept?” What I'm sending vs what I want back." },
    ],
    keyPoints: ["Path params identify a resource; query params refine the result.", "Content-Type = what you send; Accept = what you want.", "Authorization, Location, Retry-After and correlation IDs matter in tests.", "Encode query values; test odd values for every parameter."],
    quiz: [
      { q: "In `/users/7/orders?status=NEW`, `7` is a…", options: ["Query parameter", "Path parameter", "Header", "Body field"], answer: 1, why: "It's part of the path that identifies the user." },
      { q: "Missing Content-Type on a JSON POST often gives…", options: ["201", "415", "302", "204"], answer: 1, why: "Unsupported Media Type." },
    ],
  },
  {
    slug: "json-and-schema-basics",
    title: "JSON and schema basics",
    minutes: 12,
    objectives: ["Read and write JSON confidently", "Navigate nested JSON to the value you need", "Explain what a JSON Schema validates"],
    blocks: [
      { type: "p", text: "**JSON** (JavaScript Object Notation) is the text format of almost every REST API. It has six value types: **object** `{}`, **array** `[]`, **string**, **number**, **boolean** and **null**." },
      { type: "code", lang: "json", caption: "A typical order response", code: `{
  "id": 58213,
  "status": "SHIPPED",
  "customer": { "id": 7, "name": "Asha", "vip": true },
  "items": [
    { "sku": "MOUSE-01", "qty": 2, "price": 19.99 },
    { "sku": "PAD-02", "qty": 1, "price": 4.5 }
  ],
  "coupon": null
}` },
      { type: "list", items: [
        "Keys are always **double-quoted** strings. No trailing commas, no comments.",
        "`null` is a value (\"known to be empty\"); a **missing key** is different. Check which the contract specifies.",
        "Numbers have no quotes: `\"19.99\"` (a string) vs `19.99` (a number) is a real contract defect.",
      ] },
      { type: "h", text: "Navigating JSON" },
      { type: "code", lang: "python", code: py`import json

body = '''{"id": 58213, "status": "SHIPPED",
 "customer": {"id": 7, "name": "Asha", "vip": true},
 "items": [{"sku": "MOUSE-01", "qty": 2, "price": 19.99},
           {"sku": "PAD-02", "qty": 1, "price": 4.5}],
 "coupon": null}'''

order = json.loads(body)
print(order["customer"]["name"])
print(order["items"][1]["sku"])
print(len(order["items"]))
total = sum(item["qty"] * item["price"] for item in order["items"])
print(round(total, 2))
print(order["coupon"] is None)` },
      { type: "code", lang: "text", caption: "Output", code: "Asha\nPAD-02\n2\n44.48\nTrue" },
      { type: "h", text: "JSON Schema: checking the shape" },
      { type: "p", text: "Asserting a few values doesn't catch a renamed field or a number that became a string. A **JSON Schema** describes the allowed shape (types, required fields, formats, ranges), and tools validate every response against it." },
      { type: "code", lang: "json", caption: "order.schema.json (excerpt)", code: `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["id", "status", "customer", "items"],
  "properties": {
    "id": { "type": "integer" },
    "status": { "enum": ["PENDING", "PAID", "SHIPPED", "CANCELLED"] },
    "customer": {
      "type": "object",
      "required": ["id", "name"],
      "properties": { "id": { "type": "integer" }, "name": { "type": "string", "minLength": 1 } }
    },
    "items": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": ["sku", "qty", "price"],
        "properties": {
          "sku": { "type": "string" },
          "qty": { "type": "integer", "minimum": 1 },
          "price": { "type": "number", "minimum": 0 }
        }
      }
    },
    "coupon": { "type": ["string", "null"] }
  }
}` },
      { type: "callout", tone: "tip", title: "Value checks + schema checks", text: "Use both: the schema catches structural changes on every response; value assertions check business logic (the right status, the right total). You'll apply schemas in Postman and Rest Assured later in this track." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you validate a JSON response?” Status code, headers, key values via JSONPath, and the whole structure via JSON Schema. Bonus: mention null vs missing keys and type changes as contract defects." },
    ],
    keyPoints: ["JSON types: object, array, string, number, boolean, null.", "Navigate with keys and indexes: items[1].sku.", "null ≠ missing key; \"19.99\" ≠ 19.99.", "JSON Schema validates structure; assertions validate values."],
    practice: [
      { task: "Given the JSON string below, print every SKU whose quantity is greater than 1, then the number of items.", lang: "python", starter: "import json\nbody = '{\"items\": [{\"sku\": \"A\", \"qty\": 3}, {\"sku\": \"B\", \"qty\": 1}, {\"sku\": \"C\", \"qty\": 2}]}'\n", hint: "json.loads, then loop over data[\"items\"].", solution: "import json\nbody = '{\"items\": [{\"sku\": \"A\", \"qty\": 3}, {\"sku\": \"B\", \"qty\": 1}, {\"sku\": \"C\", \"qty\": 2}]}'\ndata = json.loads(body)\nfor item in data[\"items\"]:\n    if item[\"qty\"] > 1:\n        print(item[\"sku\"])\nprint(len(data[\"items\"]))", output: "A\nC\n3" },
    ],
    quiz: [
      { q: "Which is NOT a JSON type?", options: ["boolean", "date", "null", "array"], answer: 1, why: "Dates are sent as strings (e.g. ISO 8601)." },
      { q: "A schema check catches…", options: ["A wrong total", "A field changing from number to string", "A slow response", "A wrong user's data"], answer: 1, why: "Schemas validate structure and types." },
    ],
  },
];

export const apiHttp: Lesson[] = applySplits(apiHttpRaw, apiSplits);

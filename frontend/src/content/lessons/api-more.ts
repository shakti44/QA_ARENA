import type { Lesson } from "../types";

const http = String.raw;
const REQ = "Python 3 + requests (pip install requests)";

/** REST principles and versioning (fundamentals module). */
export const apiRest: Lesson[] = [
  {
    slug: "rest-principles-statelessness-and-versioning",
    title: "REST principles, statelessness and versioning",
    minutes: 9,
    objectives: [
      "Name REST's constraints and what each means for a tester",
      "Recognise good resource URLs",
      "Compare API versioning strategies and test version changes",
    ],
    blocks: [
      { type: "p", text: "**REST** (Representational State Transfer) isn't a protocol; it's an architectural style described by a set of **constraints**. An API that follows them is called RESTful. Knowing them helps you spot design bugs, and it's a common interview question." },
      { type: "h", text: "The six constraints" },
      { type: "table", head: ["Constraint", "Means", "What testers check"], rows: [
        ["Client-server", "UI and data storage are separate", "The API works the same from any client: web, mobile, Postman"],
        ["Stateless", "Each request carries everything needed; the server keeps no session between calls", "A request with a valid token works in any order, on any server instance"],
        ["Cacheable", "Responses say whether they can be cached", "Cache-Control / ETag headers are correct; private data isn't cached"],
        ["Uniform interface", "Resources by URL, standard methods and status codes, self-descriptive messages", "Correct methods, codes and Content-Type"],
        ["Layered system", "Clients can't tell if there are proxies, gateways or load balancers in between", "Behaviour is the same through the gateway and direct"],
        ["Code on demand (optional)", "Servers may send executable code", "Rare in APIs"],
      ] },
      { type: "h", text: "Resource naming" },
      { type: "code", lang: "text", code: http`Good                                   Avoid
GET    /orders                         GET  /getAllOrders
GET    /orders/105                     GET  /order?id=105&action=get
POST   /orders                         POST /createOrder
PATCH  /orders/105                     POST /orders/105/update
GET    /customers/2/orders             GET  /ordersForCustomer?c=2` },
      { type: "p", text: "Nouns, plural, nested to show ownership, and the **method** says what to do. Inconsistent naming isn't always a bug, but it's worth raising in reviews." },
      { type: "h", text: "Versioning" },
      { type: "table", head: ["Strategy", "Example", "Notes"], rows: [
        ["URI path", "`/v1/orders`, `/v2/orders`", "Most common and easiest to test and route"],
        ["Header", "`Accept: application/vnd.shop.v2+json` or `Api-Version: 2`", "Clean URLs; easy to forget in tests"],
        ["Query parameter", "`/orders?version=2`", "Simple but mixes versioning with filtering"],
      ] },
      { type: "p", text: "When a new version ships, test that **old clients keep working**: v1 responses unchanged, deprecated fields still present until the announced date, and a clear error (not a crash) for unsupported versions. Removing or renaming a field is a **breaking change**; adding an optional field usually isn't." },
      { type: "callout", tone: "interview", title: "Is REST stateless if I log in?", text: "Yes, as long as each request carries its credentials (a token in the Authorization header) and the server doesn't rely on remembering the previous request. Server-side sessions tied to one machine break statelessness." },
    ],
    keyPoints: [
      "REST constraints: client-server, stateless, cacheable, uniform interface, layered, optional code on demand.",
      "Resources are plural nouns in URLs; methods say what to do.",
      "Version by URI, header or query; test that old versions keep working and breaking changes are flagged.",
    ],
    quiz: [
      { q: "A request only works if you called another endpoint just before it on the same server. Which constraint is broken?", options: ["Cacheable", "Stateless", "Layered system", "Code on demand"], answer: 1, why: "Stateless requests must carry everything they need." },
      { q: "Which change to a v1 response is breaking?", options: ["Adding an optional field", "Renaming an existing field", "Adding a new endpoint", "Improving performance"], answer: 1, why: "Clients reading the old field name will break." },
    ],
  },
];

/** Pagination, caching, contracts, mocks and GraphQL. */
export const apiMore: Lesson[] = [
  {
    slug: "pagination-filtering-sorting-and-caching",
    title: "Pagination, filtering, sorting and caching",
    minutes: 11,
    objectives: [
      "Test offset, page and cursor pagination",
      "Test filter and sort parameters",
      "Check Cache-Control, ETag and 304 responses",
    ],
    blocks: [
      { type: "p", text: "List endpoints rarely return everything at once. They return a **page** of results and accept parameters to filter and sort. These parameters are full of boundaries, which makes them rich ground for bugs." },
      { type: "h", text: "Three pagination styles" },
      { type: "table", head: ["Style", "Request", "Watch out for"], rows: [
        ["Offset / limit", "`/orders?offset=20&limit=10`", "Items shifting when data changes between pages"],
        ["Page / size", "`/orders?page=3&size=10`", "Is the first page 0 or 1?"],
        ["Cursor", "`/orders?after=eyJpZCI6MTA1fQ&limit=10`", "The cursor must be opaque and stable"],
      ] },
      { type: "h", text: "Pagination test ideas" },
      { type: "list", items: [
        "First page, a middle page, the **last** page (partly full) and one **past** the end (empty list, not an error or a 500).",
        "Page size boundaries: 0, 1, the maximum, maximum + 1, negative, non-numeric.",
        "Walk every page and check: no item repeated, none missing, the total count matches.",
        "Metadata: `total`, `next`/`prev` links or cursor, `hasMore`; the last page has no `next`.",
        "Default size when no parameters are given.",
      ] },
      { type: "code", lang: "python", needs: REQ, caption: "Walk every page and check for gaps and repeats", code: http`import requests

seen, page = [], 1
while True:
    r = requests.get("https://api.example.com/orders", params={"page": page, "size": 50}, timeout=10)
    assert r.status_code == 200
    items = r.json()["items"]
    if not items:
        break
    seen += [o["id"] for o in items]
    page += 1

assert len(seen) == len(set(seen)), "an order appeared on two pages"
assert len(seen) == r.json()["total"], "pages don't add up to the total"` },
      { type: "h", text: "Filtering and sorting" },
      { type: "list", items: [
        "Every returned item really matches the filter (`status=SHIPPED` returns only shipped).",
        "Combined filters behave as AND (or as documented).",
        "Sort order is correct for each field, both directions, and **stable** for ties across pages.",
        "Unknown filter or sort fields return 400 with a clear message, not silently ignored or 500.",
        "Case, spaces and special characters in filter values are encoded and handled.",
      ] },
      { type: "h", text: "Caching headers" },
      { type: "code", lang: "text", code: http`GET /products/1                       → 200 OK
                                         Cache-Control: public, max-age=300
                                         ETag: "v7-a1b2"

GET /products/1                       → 304 Not Modified   (no body: use your cached copy)
If-None-Match: "v7-a1b2"

PATCH /products/1  {"price": 799}
GET /products/1  If-None-Match: "v7-a1b2"  → 200 OK, new ETag "v8-c3d4"` },
      { type: "list", items: [
        "After a change, the old ETag must **not** return 304; that's a stale-data bug.",
        "Personal data must not be cached publicly: expect `Cache-Control: private` or `no-store`.",
        "`max-age` matches the agreed freshness for that resource.",
      ] },
    ],
    keyPoints: [
      "Test first, middle, last and past-the-end pages, size boundaries, and walk all pages for gaps and repeats.",
      "Filters must match every item; sorting must be correct and stable; unknown params give 400.",
      "ETag + If-None-Match returns 304 only while the resource is unchanged; private data isn't publicly cached.",
    ],
    quiz: [
      { q: "Requesting a page beyond the last one should usually return…", options: ["500 Internal Server Error", "200 with an empty list", "The first page again", "404 for the whole collection"], answer: 1, why: "An empty page is a normal result; a crash is a bug." },
      { q: "After updating a product, a request with the old ETag returns 304. This means…", options: ["Caching works", "The client keeps showing stale data: a bug", "The update failed", "ETags are optional"], answer: 1, why: "A changed resource must get a new ETag and a 200 response." },
    ],
  },
  {
    slug: "contract-testing-mock-servers-and-openapi",
    title: "Contract testing, mock servers and OpenAPI",
    minutes: 11,
    objectives: [
      "Read an OpenAPI (Swagger) definition and test against it",
      "Explain consumer-driven contract testing",
      "Use mock servers to test without the real dependency",
    ],
    blocks: [
      { type: "p", text: "In a system of many services, the most expensive bugs happen **between** them: one team renames a field and another team's app breaks. Specifications, contract tests and mocks catch those before release." },
      { type: "h", text: "OpenAPI: the API's specification" },
      { type: "p", text: "An **OpenAPI** document (formerly called Swagger) describes every endpoint: paths, methods, parameters, request bodies, response codes and schemas. Swagger UI renders it as interactive documentation." },
      { type: "code", lang: "yaml", code: http`paths:
  /orders/{id}:
    get:
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: integer }
      responses:
        "200":
          content:
            application/json:
              schema:
                type: object
                required: [id, status, total]
                properties:
                  id:     { type: integer }
                  status: { type: string, enum: [PENDING, SHIPPED, DELIVERED, CANCELLED] }
                  total:  { type: number, minimum: 0 }
        "404": { description: Order not found }` },
      { type: "list", items: [
        "**Spec as test oracle:** every real response should validate against its schema. Postman, Rest Assured and Python libraries can validate responses against it automatically.",
        "**Spec vs reality:** documented status codes that the API never returns, or undocumented ones it does, are bugs in one or the other.",
        "**Generate tests:** tools such as Schemathesis generate many requests from the spec and report crashes and schema violations.",
      ] },
      { type: "h", text: "Consumer-driven contract testing" },
      { type: "p", text: "End-to-end tests across many services are slow and flaky. **Contract tests** check each side separately:" },
      { type: "list", ordered: true, items: [
        "The **consumer** (say, the mobile app's backend) writes tests against a mock provider, recording exactly which requests it sends and which fields it relies on. That recording is the **contract** (a “pact”).",
        "The contract is shared, often through a broker.",
        "The **provider** (the orders service) replays every contract against its real code in its own pipeline. If a change would break any consumer, the provider's build fails before release.",
      ] },
      { type: "p", text: "**Pact** is the best-known tool. The key idea: the provider learns which fields consumers actually use, so unused fields can change freely and used ones can't." },
      { type: "h", text: "Mock servers" },
      { type: "p", text: "A **mock server** imitates a dependency with canned responses. Use one when the real service is unavailable, costly (payment providers), slow, or can't easily produce error cases." },
      { type: "table", head: ["Tool", "Typical use"], rows: [
        ["WireMock", "Java/HTTP stubs with request matching, delays and faults"],
        ["Postman mock servers", "Quick mocks from saved examples"],
        ["Prism", "A mock generated straight from an OpenAPI file"],
        ["Playwright route / requests-mock", "Mocking inside a UI or Python test"],
      ] },
      { type: "callout", tone: "warn", title: "Mocks can drift", text: "A mock only proves you work with the mock. Keep mocks honest by generating them from the spec or verifying them with contract tests, and keep a few real end-to-end checks." },
    ],
    keyPoints: [
      "OpenAPI describes endpoints and schemas; validate every response against it.",
      "Consumer-driven contracts record what consumers use; providers verify them in their own pipeline.",
      "Mock servers stand in for unavailable, costly or hard-to-break dependencies, but can drift from reality.",
    ],
    quiz: [
      { q: "In consumer-driven contract testing, who verifies the contract against real code?", options: ["The consumer", "The provider", "A manual tester", "Nobody: it's documentation"], answer: 1, why: "The provider replays consumer contracts in its pipeline." },
      { q: "Swagger is now known as…", options: ["GraphQL", "OpenAPI", "WSDL", "Postman"], answer: 1, why: "The Swagger specification became the OpenAPI Specification." },
    ],
  },
  {
    slug: "graphql-basics-for-testers",
    title: "GraphQL basics for testers",
    minutes: 10,
    objectives: [
      "Explain how GraphQL differs from REST",
      "Write queries and mutations with variables",
      "Know the GraphQL-specific bugs to test for",
    ],
    blocks: [
      { type: "p", text: "**GraphQL** is a query language for APIs. Instead of many endpoints, there is usually **one** (`POST /graphql`), and the client asks for exactly the fields it wants. A typed **schema** defines what can be asked." },
      { type: "h", text: "A query" },
      { type: "code", lang: "text", code: http`POST /graphql
Content-Type: application/json

{
  "query": "query Order($id: ID!) { order(id: $id) { id status customer { name } items { sku qty } } }",
  "variables": { "id": "105" }
}` },
      { type: "code", lang: "json", caption: "Response: exactly the fields requested", code: http`{
  "data": {
    "order": {
      "id": "105",
      "status": "PENDING",
      "customer": { "name": "Sara" },
      "items": [ { "sku": "MOUSE-01", "qty": 2 } ]
    }
  }
}` },
      { type: "p", text: "Reads are **queries**; writes are **mutations** (`mutation { cancelOrder(id: \"105\") { status } }`); live updates are **subscriptions**." },
      { type: "h", text: "REST vs GraphQL" },
      { type: "table", head: ["", "REST", "GraphQL"], rows: [
        ["Endpoints", "Many: /orders, /customers…", "Usually one: /graphql"],
        ["Response shape", "Fixed by the server", "Chosen by the client"],
        ["Over/under-fetching", "Common (too many fields, or several calls)", "Avoided"],
        ["Errors", "HTTP status codes", "Often 200 with an `errors` array"],
        ["Caching", "HTTP caching works naturally", "Needs extra work"],
      ] },
      { type: "h", text: "What to test" },
      { type: "list", items: [
        "**Errors with 200:** a failed query often still returns HTTP 200. Always assert there's no `errors` array, not just the status.",
        "**Field-level authorisation:** can a buyer query `customer { email }` for someone else's order? Each field needs checking, not just the endpoint.",
        "**Nullability:** required (`!`) fields never come back null; optional ones are handled by the client.",
        "**Abuse limits:** deeply nested or huge queries should be rejected (depth/complexity limits, pagination on lists).",
        "**Introspection:** usually disabled in production so attackers can't download the whole schema.",
        "**Variables, not string building:** queries built by concatenating user input can be injected into.",
      ] },
      { type: "code", lang: "python", needs: REQ, code: http`import requests

query = "query Order($id: ID!) { order(id: $id) { id status } }"
r = requests.post("https://api.example.com/graphql",
                  json={"query": query, "variables": {"id": "105"}}, timeout=10)
body = r.json()
assert r.status_code == 200
assert "errors" not in body, body.get("errors")
assert body["data"]["order"]["status"] in {"PENDING", "SHIPPED", "DELIVERED", "CANCELLED"}` },
    ],
    keyPoints: [
      "GraphQL uses one endpoint; clients choose fields; a typed schema defines what's possible.",
      "Queries read, mutations write, subscriptions push updates; pass input as variables.",
      "Check the errors array, not just HTTP 200; test field-level authorisation, nullability and query limits.",
    ],
    quiz: [
      { q: "A GraphQL request returns HTTP 200. Is the request definitely successful?", options: ["Yes", "No: check the errors array in the body", "Only for mutations", "Only if the body is empty"], answer: 1, why: "GraphQL commonly reports errors inside a 200 response." },
      { q: "Which GraphQL operation changes data?", options: ["query", "mutation", "subscription", "fragment"], answer: 1, why: "Mutations are for writes." },
    ],
  },
];

import type { Lesson } from "../types";

const py = String.raw;
const JMETER = "Apache JMeter 5.6 (Java 8+)";

export const performanceLessons: Lesson[] = [
  /* ───────────── Concepts ───────────── */
  {
    slug: "load-stress-spike-and-soak-tests",
    title: "Load, stress, spike and soak tests",
    minutes: 11,
    objectives: ["Explain why performance testing matters", "Distinguish load, stress, spike, soak and capacity tests", "Pick the right test for a question"],
    blocks: [
      { type: "p", text: "Functional tests ask “does it work?”. **Performance tests** ask “does it still work, fast enough, when many people use it at once, and for how long?” Slow pages lose users, and systems that fall over during a sale lose money and trust." },
      { type: "table", head: ["Type", "Load pattern", "Question it answers"], rows: [
        ["**Load**", "Expected peak traffic, held steady", "Do we meet our response-time goals at normal peak?"],
        ["**Stress**", "Increase beyond peak until it breaks", "Where's the breaking point, and how does it fail and recover?"],
        ["**Spike**", "Sudden jump (10× in seconds), then drop", "Do we survive a flash sale or a viral post?"],
        ["**Soak / endurance**", "Normal load for hours", "Memory leaks, connection exhaustion, slow degradation?"],
        ["**Capacity / scalability**", "Step up load and resources", "How many users per server; does adding servers help?"],
        ["**Volume**", "Huge data sets", "Does it slow down with 10 million rows?"],
      ] },
      { type: "code", lang: "text", caption: "Load shapes (users over time)", code: "Load      ┌──────────────┐          Spike         ┌┐\n         /                \\                      ││\n────────/                  \\───      ───────────┘└──────────\n\nStress           ┌──┐               Soak   ┌──────────────────────────┐\n              ┌──┘  └ (breaks)             /                            \\\n           ┌──┘                    ───────/        (hours)               \\──\n──────────┘" },
      { type: "h", text: "Performance testing in the lifecycle" },
      { type: "list", items: [
        "Agree **non-functional requirements** first: “95% of searches under 800 ms at 2,000 concurrent users, error rate < 1%”.",
        "Test in a **production-like** environment (same configuration, scaled data); results from a tiny QA box don't predict production.",
        "Run small performance checks in CI on key APIs to catch regressions early; run full load tests before big releases and events.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Difference between load and stress testing?” Load = expected peak, check goals; stress = beyond peak, find the breaking point and recovery. Also be ready for soak (leaks) and spike (sudden bursts), with an example of when you'd use each." },
    ],
    keyPoints: ["Load = expected peak; stress = beyond it; spike = sudden burst; soak = long duration.", "Start from measurable non-functional requirements.", "Test in a production-like environment.", "Small checks in CI, full tests before major releases."],
    quiz: [
      { q: "Finding a memory leak that appears after 6 hours needs a…", options: ["Spike test", "Soak test", "Smoke test", "Stress test"], answer: 1, why: "Endurance runs reveal slow degradation." },
      { q: "Flash sale: traffic jumps 20× in a minute. Test type?", options: ["Soak", "Spike", "Volume", "Unit"], answer: 1, why: "Sudden bursts." },
    ],
  },
  {
    slug: "response-time-throughput-and-percentiles",
    title: "Response time, throughput and percentiles",
    minutes: 12,
    objectives: ["Define the key performance metrics", "Explain why percentiles beat averages", "Calculate percentiles yourself"],
    blocks: [
      { type: "table", head: ["Metric", "Meaning"], rows: [
        ["Response time (latency)", "Time from sending a request to receiving the full response"],
        ["Throughput", "Requests (or transactions) completed per second"],
        ["Concurrent users", "Virtual users active at the same time"],
        ["Error rate", "Failed requests ÷ total requests"],
        ["Percentile (p90, p95, p99)", "The time under which that % of requests finished"],
        ["Resource utilisation", "CPU, memory, disk, network, DB connections on the servers"],
      ] },
      { type: "h", text: "Why averages lie" },
      { type: "code", lang: "python", code: py`import math

times_ms = [120, 135, 150, 160, 180, 200, 220, 250, 900, 1500]

def percentile(values, p):
    ordered = sorted(values)
    rank = math.ceil(p / 100 * len(ordered))      # nearest-rank method
    return ordered[rank - 1]

print("average:", sum(times_ms) / len(times_ms))
print("p50:", percentile(times_ms, 50))
print("p90:", percentile(times_ms, 90))
print("p95:", percentile(times_ms, 95))` },
      { type: "code", lang: "text", caption: "Output", code: "average: 381.5\np50: 180\np90: 900\np95: 1500" },
      { type: "p", text: "The average (381 ms) describes **nobody**: most users got about 200 ms and a few waited over a second. The p90 says 1 in 10 users waited 900 ms or more. On a busy site, that's thousands of people. Goals are therefore written as percentiles: “p95 < 800 ms”." },
      { type: "h", text: "Little's law" },
      { type: "p", text: "Users, throughput and time are linked: **concurrent users = throughput × (response time + think time)**. Think time is the pause a real user takes between actions." },
      { type: "code", lang: "python", code: py`throughput = 100          # requests per second we need
response_time = 0.5       # seconds
think_time = 4.5          # seconds a user pauses between requests
users = throughput * (response_time + think_time)
print(f"Virtual users needed: {users:.0f}")` },
      { type: "code", lang: "text", caption: "Output", code: "Virtual users needed: 500" },
      { type: "callout", tone: "tip", title: "Throughput plateaus", text: "As you add users, throughput rises, then **flattens** while response times climb. That knee is the system's capacity: something (CPU, DB connections, a thread pool) is saturated. Finding which one is the job of the next lessons." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Why use the 90th/95th percentile instead of the average?” Averages hide slow outliers that real users feel. “Throughput vs response time?” Requests per second vs time per request, connected by Little's law." },
    ],
    keyPoints: ["Response time, throughput, concurrency, error rate, percentiles, utilisation.", "Percentiles show what most users experience; averages hide outliers.", "Little's law: users = throughput × (response time + think time).", "Throughput flattening while latency rises = saturation."],
    practice: [
      { task: "Using the nearest-rank method, print the p75 of `[300, 100, 400, 200, 500, 600, 700, 800]`.", lang: "python", starter: "import math\ntimes = [300, 100, 400, 200, 500, 600, 700, 800]\n", hint: "Sort, then take element ceil(0.75 × 8) − 1.", solution: "import math\ntimes = [300, 100, 400, 200, 500, 600, 700, 800]\nordered = sorted(times)\nrank = math.ceil(75 / 100 * len(ordered))\nprint(ordered[rank - 1])", output: "600" },
    ],
    quiz: [
      { q: "p95 = 1.2 s means…", options: ["Average is 1.2 s", "95% of requests took 1.2 s or less", "5% took under 1.2 s", "Max is 1.2 s"], answer: 1, why: "Percentile definition." },
      { q: "200 req/s, 0.5 s response, 2 s think time. Users needed?", options: ["100", "400", "500", "250"], answer: 2, why: "200 × 2.5 = 500." },
    ],
  },
  {
    slug: "workload-modelling",
    title: "Workload modelling",
    minutes: 11,
    objectives: ["Build a realistic workload from production data", "Define a transaction mix, think times and pacing", "Prepare test data for load tests"],
    blocks: [
      { type: "p", text: "A load test is only as good as its **workload model**: what virtual users do, in what proportions, how fast, and with what data. Hammering one URL with 1,000 identical requests tells you very little about Black Friday." },
      { type: "h", text: "Steps" },
      { type: "list", ordered: true, items: [
        "**Find the peak** from analytics or logs: e.g. 18,000 orders/hour and 9,000 concurrent sessions on last year's sale day.",
        "**List the key journeys**: browse, search, view product, add to cart, checkout, login.",
        "**Set the mix** (percentages) from real traffic.",
        "**Add think time** between steps (real users read pages), usually randomised.",
        "**Define data**: distinct users, products and search terms, so caches don't make results look too good.",
        "**Set the profile**: ramp-up, steady state, ramp-down.",
      ] },
      { type: "table", head: ["Journey", "Share of users", "Steps"], rows: [
        ["Browse only", "50%", "Home → category → product"],
        ["Search", "25%", "Home → search → product"],
        ["Add to cart, abandon", "15%", "Search → product → add to cart"],
        ["Buy", "10%", "Login → search → add → checkout → pay"],
      ] },
      { type: "code", lang: "python", caption: "Users per journey for a 2,000-user test", code: py`mix = {"browse": 50, "search": 25, "abandon": 15, "buy": 10}
total_users = 2000
for journey, pct in mix.items():
    print(f"{journey:<8} {total_users * pct // 100:>5} users")` },
      { type: "code", lang: "text", caption: "Output", code: "browse    1000 users\nsearch     500 users\nabandon    300 users\nbuy        200 users" },
      { type: "callout", tone: "warn", title: "Load-test environment etiquette", text: "Never point a load test at production or a third-party service (payment gateway, SMS provider) without explicit agreement. Use stubs or sandboxes for third parties, and tell the operations team when you run." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you decide how many users and which scenarios?” Production analytics → peak volume and journey mix → think times → data → ramp profile. Mention that unrealistic data (one user, one product) hides real bottlenecks because of caching." },
    ],
    keyPoints: ["Model peak volume and journey mix from real data.", "Add realistic, randomised think time and pacing.", "Use varied test data to avoid misleading cache hits.", "Agree before loading shared or third-party systems."],
    quiz: [
      { q: "Why use many different users and products in a load test?", options: ["Prettier reports", "To avoid unrealistic cache hits", "JMeter requires it", "To reduce load"], answer: 1, why: "Identical data is served from caches." },
    ],
  },

  /* ───────────── JMeter ───────────── */
  {
    slug: "thread-groups-samplers-and-listeners",
    title: "Thread groups, samplers and listeners",
    minutes: 13,
    objectives: ["Build a JMeter test plan from its core elements", "Configure a thread group's users, ramp-up and duration", "Record a script with the HTTP(S) Test Script Recorder"],
    blocks: [
      { type: "p", text: "**Apache JMeter** is a free, Java-based load-testing tool. A test is a **Test Plan**: a tree of elements, saved as a `.jmx` (XML) file." },
      { type: "code", lang: "text", caption: "A typical test plan tree", code: "Test Plan\n├── User Defined Variables          (host, protocol)\n├── HTTP Request Defaults            (server name, port: set once)\n├── HTTP Cookie Manager              (keeps session cookies per user)\n├── HTTP Header Manager              (Content-Type, Accept)\n└── Thread Group  \"Shoppers\"         (500 users, ramp-up 300 s, duration 1800 s)\n    ├── CSV Data Set Config          (users.csv)\n    ├── HTTP Request  GET /\n    ├── HTTP Request  GET /search?q=${term}\n    ├── HTTP Request  POST /cart\n    │   └── Response Assertion\n    ├── Uniform Random Timer         (think time)\n    └── (Listeners: only while debugging)" },
      { type: "table", head: ["Element type", "Purpose", "Examples"], rows: [
        ["Thread Group", "Virtual users and how they start", "Thread Group, Concurrency Thread Group (plugin)"],
        ["Sampler", "Sends a request", "HTTP Request, JDBC Request, JMS"],
        ["Config element", "Shared settings and data", "HTTP Request Defaults, CSV Data Set Config, Cookie Manager"],
        ["Pre/Post-processor", "Modify requests / extract from responses", "JSON Extractor, Regular Expression Extractor"],
        ["Assertion", "Pass/fail checks on responses", "Response Assertion, JSON Assertion, Duration Assertion"],
        ["Timer", "Pauses (think time)", "Constant, Uniform Random, Constant Throughput Timer"],
        ["Logic controller", "Flow: loops, ifs, transactions", "Transaction Controller, If, Loop, Throughput Controller"],
        ["Listener", "View/save results", "View Results Tree, Summary Report, Aggregate Report"],
      ] },
      { type: "h", text: "Thread group settings" },
      { type: "list", items: [
        "**Number of threads**: virtual users (e.g. 500).",
        "**Ramp-up period**: time to start them all (300 s → about 1.7 users/second). Don't start everyone in the same second unless you're spike testing.",
        "**Loop count** or **Duration** (with *Specify thread lifetime*) for a steady-state period.",
      ] },
      { type: "h", text: "Recording a script" },
      { type: "list", ordered: true, items: [
        "Add **Templates → Recording**, which sets up the *HTTP(S) Test Script Recorder* on port 8888.",
        "Install JMeter's generated root CA certificate in the browser (for HTTPS), and point the browser's proxy to localhost:8888.",
        "Click through the journey. JMeter records each request as a sampler.",
        "Clean up: remove static files and analytics calls, group steps in **Transaction Controllers**, then parameterise (next lesson).",
      ] },
      { type: "callout", tone: "tip", title: "Transaction Controllers", text: "Wrap all the requests of one user action (“Checkout” = 4 API calls) in a Transaction Controller. Reports then show a single “Checkout” response time, which is what users and requirements care about." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Name the main JMeter elements.” Thread group, samplers, config elements, pre/post-processors, assertions, timers, logic controllers, listeners. “What is ramp-up?” Time to start all threads. Know the execution order: config → pre-processors → timers → sampler → post-processors → assertions → listeners." },
    ],
    keyPoints: ["Test plan = tree of elements saved as .jmx.", "Thread group: threads, ramp-up, loops/duration.", "Samplers send; config elements share; extractors capture; assertions check; timers pause; listeners report.", "Record with the HTTP(S) Test Script Recorder, then clean up and use Transaction Controllers."],
    quiz: [
      { q: "200 threads with a 100 s ramp-up start at about…", options: ["200 per second", "2 per second", "100 per second", "All at once"], answer: 1, why: "200 ÷ 100 s = 2 threads/second." },
      { q: "Which element sends the HTTP request?", options: ["Listener", "Sampler", "Timer", "Assertion"], answer: 1, why: "Samplers generate requests." },
    ],
  },
  {
    slug: "correlation-and-parameterization",
    title: "Correlation and parameterization",
    minutes: 13,
    objectives: ["Handle dynamic values (tokens, IDs) with extractors", "Feed users and data from CSV files", "Use JMeter functions and variables"],
    blocks: [
      { type: "h", text: "Correlation" },
      { type: "p", text: "A recorded script contains values that were valid only once: session IDs, CSRF tokens, order IDs. Replayed, they fail. **Correlation** means extracting the fresh value from a response and passing it to later requests." },
      { type: "code", lang: "text", caption: "Login response", code: "{\"accessToken\": \"eyJhbGciOiJI...\", \"userId\": 7}" },
      { type: "table", head: ["Extractor", "Setting", "Value"], rows: [
        ["JSON Extractor (on the login request)", "Names of created variables", "`token`"],
        ["", "JSON Path expressions", "`$.accessToken`"],
        ["", "Default value", "`TOKEN_NOT_FOUND` (easy to spot)"],
        ["Regular Expression Extractor (HTML)", "Regex", "`name=\"csrf\" value=\"(.+?)\"`"],
        ["", "Template", "`$1$`"],
      ] },
      { type: "p", text: "Later requests use `${token}`, e.g. in an HTTP Header Manager: `Authorization: Bearer ${token}`." },
      { type: "h", text: "Parameterization" },
      { type: "code", lang: "text", caption: "users.csv", code: "email,password\nload001@example.com,Load#Pass1\nload002@example.com,Load#Pass1\nload003@example.com,Load#Pass1" },
      { type: "list", items: [
        "**CSV Data Set Config**: filename `users.csv`, variable names from the header, *Sharing mode* = All threads, *Recycle on EOF* as needed.",
        "Each thread iteration takes the next row; use `${email}` and `${password}` in the login body.",
        "One test user per virtual user avoids sessions overwriting each other.",
      ] },
      { type: "table", head: ["Function / variable", "Gives"], rows: [
        ["`${__Random(1,100)}`", "Random number"],
        ["`${__UUID()}`", "Unique ID (e.g. for idempotency keys)"],
        ["`${__time(yyyy-MM-dd)}`", "Formatted current date"],
        ["`${__threadNum}`", "The current thread's number"],
        ["`${__P(users,10)}`", "Property from the command line (`-Jusers=500`), default 10"],
        ["`${__RandomString(8,abcdef)}`", "Random string"],
      ] },
      { type: "callout", tone: "tip", title: "Debug before you load", text: "Run with **1 thread and 1 loop** with a *View Results Tree* and a *Debug Sampler* to confirm every extracted variable is populated. Then disable those listeners before the real run." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“What is correlation in JMeter?” Capturing dynamic server values (tokens, session/CSRF IDs) with JSON/Regex/Boundary extractors and reusing them as variables. “Parameterization?” Different data per user via CSV Data Set Config or functions." },
    ],
    keyPoints: ["Correlation: extract dynamic values (JSON/Regex extractors) and reuse ${vars}.", "Parameterization: CSV Data Set Config gives each iteration new data.", "Functions: __Random, __UUID, __time, __threadNum, __P.", "Debug with 1 user and View Results Tree first."],
    quiz: [
      { q: "A recorded script fails because the CSRF token is stale. Fix?", options: ["Increase timeout", "Correlate: extract the token and reuse it", "Add more threads", "Use a Constant Timer"], answer: 1, why: "Dynamic values must be captured per session." },
    ],
  },
  {
    slug: "assertions-and-timers",
    title: "Assertions and timers",
    minutes: 10,
    objectives: ["Add response, JSON and duration assertions", "Choose timers for think time and throughput control", "Keep assertions lightweight under load"],
    blocks: [
      { type: "p", text: "A server returning a fast error page isn't a success. JMeter treats only connection failures and 4xx/5xx statuses as errors by default, so **assertions** are needed to check content." },
      { type: "table", head: ["Assertion", "Example"], rows: [
        ["Response Assertion", "Body contains `\"status\":\"PAID\"`; response code equals 201"],
        ["JSON Assertion", "`$.items.length()` exists / equals a value"],
        ["Duration Assertion", "Fail if the sample takes over 2000 ms"],
        ["Size Assertion", "Response larger than 1 KB (not an empty error page)"],
      ] },
      { type: "callout", tone: "warn", title: "Assertions cost CPU", text: "Heavy assertions (XPath on large documents, big regexes) slow down the **load generator** and skew results. Keep them simple and only where they add value." },
      { type: "table", head: ["Timer", "Behaviour", "Use for"], rows: [
        ["Constant Timer", "Fixed delay", "Simple think time"],
        ["Uniform / Gaussian Random Timer", "Randomised delay", "Realistic think time"],
        ["Constant Throughput Timer", "Paces to N samples per minute", "Hitting a target throughput"],
        ["Precise Throughput Timer", "More accurate throughput shaping", "Target RPS tests"],
        ["Synchronizing Timer", "Releases N threads at once", "Spike/concurrency bursts"],
      ] },
      { type: "p", text: "Timers apply to every sampler in their **scope**: a timer at thread-group level delays **each** request in that group. Put think time where a real user would pause." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Why add timers?” Without think time, a few threads generate unrealistic, machine-gun traffic. “How do you achieve a fixed requests-per-second?” Constant/Precise Throughput Timer (or the Throughput Shaping Timer plugin)." },
    ],
    keyPoints: ["Assertions turn wrong-but-fast responses into failures.", "Keep assertions light to protect the load generator.", "Random timers model think time; throughput timers pace RPS.", "Timer scope applies to every sampler beneath it."],
    quiz: [
      { q: "Release 100 threads at exactly the same moment:", options: ["Constant Timer", "Synchronizing Timer", "Gaussian Timer", "Duration Assertion"], answer: 1, why: "It holds threads until N are waiting." },
    ],
  },
  {
    slug: "reading-results-and-finding-bottlenecks",
    title: "Reading results and finding bottlenecks",
    minutes: 13,
    objectives: ["Read the JMeter HTML dashboard and aggregate report", "Correlate client metrics with server metrics", "Recognise common bottleneck patterns"],
    blocks: [
      { type: "code", lang: "text", caption: "Aggregate report (excerpt)", code: "Label        Samples  Average  Median  90% Line  95% Line  99% Line  Error %  Throughput\nHome           60000      210     180       320       410       900    0.00%    33.3/sec\nSearch         30000      640     520      1100      1500      2900    0.20%    16.7/sec\nCheckout        6000     2300    1900      4100      5200      9800    3.10%     3.3/sec" },
      { type: "list", items: [
        "**Checkout** misses a “p95 < 2 s” goal by far, and its 3.1% error rate needs investigating.",
        "A large gap between median and p99 means some requests queue or hit a slow path.",
        "Read errors by type in the dashboard: 503s (overload), timeouts, or assertion failures.",
      ] },
      { type: "h", text: "Client metrics + server metrics" },
      { type: "p", text: "JMeter only shows the **symptoms**. To find the **cause**, watch the servers during the run with APM tools (Dynatrace, New Relic, Datadog, AppDynamics) or Grafana/Prometheus: CPU, memory, GC pauses, thread pools, DB connections, slow queries." },
      { type: "table", head: ["Pattern", "Likely bottleneck"], rows: [
        ["CPU at 100% on app servers, latency rising", "Inefficient code, or under-provisioned servers"],
        ["CPU low, latency high, threads waiting", "Waiting on DB, external API, locks or a small connection/thread pool"],
        ["DB slow-query log full of one query", "Missing index, N+1 queries"],
        ["Memory climbs steadily during soak, then crash", "Memory leak"],
        ["Sawtooth latency spikes", "Garbage collection pauses"],
        ["Errors start exactly at N users", "A hard limit: pool size, file handles, rate limit"],
        ["Load generator CPU at 100%", "**JMeter** is the bottleneck: results are invalid"],
      ] },
      { type: "callout", tone: "warn", title: "Check the load generator first", text: "If the JMeter machine is saturated, it sends requests late and measures time wrongly. Monitor it too, and distribute the load across several generators when needed." },
      { type: "h", text: "Reporting results" },
      { type: "list", items: [
        "Goals vs actuals per transaction (p90/p95, throughput, errors), with pass/fail.",
        "The load profile and environment used.",
        "Bottlenecks found, with evidence (graphs, slow queries), and recommendations.",
        "Comparison with the previous release's baseline.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you identify a bottleneck?” Start from the transaction that misses its goal, line up its latency curve with server metrics (CPU, memory, GC, threads, DB), drill into APM traces and slow queries, verify the load generator wasn't saturated, then retest after the fix." },
    ],
    keyPoints: ["Judge transactions by percentiles, throughput and errors against goals.", "JMeter shows symptoms; server/APM metrics show causes.", "Learn the common patterns: CPU, waits, slow queries, leaks, GC, hard limits.", "Make sure the load generator isn't the bottleneck."],
    quiz: [
      { q: "App CPU is 20% but response time is high and threads are waiting. Likely cause?", options: ["Not enough CPU", "Waiting on DB/external calls or a small pool", "JMeter bug", "Too few users"], answer: 1, why: "Idle CPU + waiting threads = blocked on something else." },
    ],
  },
  {
    slug: "running-jmeter-in-non-gui-mode-and-ci",
    title: "Running JMeter in non-GUI mode and CI",
    minutes: 11,
    objectives: ["Run tests from the command line", "Generate the HTML dashboard", "Add performance checks to a pipeline"],
    blocks: [
      { type: "p", text: "The JMeter GUI is for **building and debugging** scripts. Real load runs use **non-GUI (CLI) mode**: the GUI and listeners consume memory and CPU that should go into generating load." },
      { type: "code", lang: "bash", needs: JMETER, code: "jmeter -n -t shop.jmx \\\n       -l results/results.jtl \\\n       -e -o results/dashboard \\\n       -Jusers=500 -Jrampup=300 -Jduration=1800 -Jhost=staging.shop.example.com" },
      { type: "table", head: ["Flag", "Meaning"], rows: [
        ["`-n`", "Non-GUI mode"],
        ["`-t`", "Test plan (.jmx)"],
        ["`-l`", "Results file (.jtl)"],
        ["`-e -o <dir>`", "Generate the HTML dashboard into an empty folder"],
        ["`-J name=value`", "Set a property, read in the plan as `${__P(name,default)}`"],
        ["`-R host1,host2`", "Distributed run on remote load generators"],
        ["`-g results.jtl -o dir`", "Build a dashboard from an existing results file"],
      ] },
      { type: "h", text: "In a pipeline" },
      { type: "code", lang: "groovy", file: "Jenkinsfile (stage)", needs: "Jenkins with JMeter installed on the agent, plus the Performance plugin", code: `stage('Performance smoke') {
    steps {
        sh '''
          jmeter -n -t perf/api-smoke.jmx -l perf/results.jtl \\
                 -e -o perf/dashboard -Jusers=20 -Jduration=120 -Jhost=qa.shop.example.com
        '''
    }
    post {
        always {
            perfReport sourceDataFiles: 'perf/results.jtl',
                       errorFailedThreshold: 1,                   // fail if error % > 1
                       relativeFailedThresholdPositive: 20        // fail if 20% slower than baseline
            publishHTML target: [reportDir: 'perf/dashboard', reportFiles: 'index.html', reportName: 'JMeter dashboard']
        }
    }
}` },
      { type: "list", items: [
        "In CI run a **short, small** smoke load on key APIs to catch regressions against a baseline; keep full-scale tests for a dedicated environment and schedule.",
        "Store `.jmx` files in Git; parameterise everything with `-J` properties.",
        "Alternatives with code-first scripts: **k6** (JavaScript), **Gatling** (Scala/Java/Kotlin), **Locust** (Python). Same concepts, scripts reviewed like code.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Why non-GUI mode?” The GUI and listeners eat resources and distort results. Show the command with `-n -t -l -e -o` and `-J` properties, and explain how you'd gate a pipeline on error rate and percentile regression." },
    ],
    keyPoints: ["Build in the GUI; run with jmeter -n -t … -l … -e -o ….", "-J properties + __P() parameterise users, duration, host.", "Short perf smoke in CI against a baseline; full tests on schedule.", "k6, Gatling and Locust are code-first alternatives."],
    quiz: [
      { q: "Flag that generates the HTML dashboard after a run:", options: ["-n", "-e -o <dir>", "-t", "-R"], answer: 1, why: "-e with an output folder -o." },
    ],
  },
];

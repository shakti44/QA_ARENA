import type { Lesson } from "../types";
import { applySplits } from "../split";
import { sqlSplits } from "../splits/sql";
import { SHOP_DB_SQL } from "../sql-shop";

const sqlLessonsRaw: Lesson[] = [
  /* ───────────── SELECT / WHERE / ORDER BY ───────────── */
  {
    slug: "select-where-and-order-by",
    title: "SELECT, WHERE and ORDER BY",
    minutes: 15,
    objectives: [
      "Read rows and columns with SELECT",
      "Filter with WHERE, AND/OR, IN, BETWEEN, LIKE and IS NULL",
      "Sort, limit and remove duplicates",
    ],
    blocks: [
      { type: "p", text: "Testers use SQL to answer one question over and over: *is the data right?* Did the order save? Did the status change? Did the refund post? This track uses one small **sample shop database** for every example. Every query here has been run against it, and the results shown are the real output." },
      { type: "h", text: "The sample database" },
      { type: "table", head: ["Table", "Columns", "Rows"], rows: [
        ["`customers`", "id, name, city, email, joined", "6"],
        ["`products`", "id, name, category, price, stock", "6"],
        ["`orders`", "id, customer_id, order_date, status, total", "7"],
        ["`order_items`", "order_id, product_id, qty, unit_price", "9"],
        ["`test_runs`", "id, test_name, suite, status, duration_ms, run_date", "8"],
        ["`employees`", "id, name, dept, salary, manager_id", "8"],
      ] },
      { type: "code", lang: "sql", caption: "Setup script: paste into any SQLite tool (e.g. sqliteonline.com or the sqlite3 command) to follow along", code: SHOP_DB_SQL },
      { type: "h", text: "SELECT" },
      { type: "code", lang: "sql", code: "SELECT * FROM customers;" },
      { type: "code", lang: "text", caption: "Result", code: `id | name | city | email | joined
1 | Asha | Pune | asha@example.com | 2026-01-15
2 | Ravi | Bengaluru | ravi@example.com | 2026-02-03
3 | Meera | Pune | meera@example.com | 2026-03-22
4 | John | London | NULL | 2026-04-10
5 | Sara | Bengaluru | sara@example.com | 2026-05-05
6 | Kiran | NULL | kiran@example.com | 2026-06-18` },
      { type: "p", text: "`*` means every column. In real tests, name the columns you need: it's clearer, and the query keeps working when someone adds a column." },
      { type: "h", text: "WHERE: filtering rows" },
      { type: "code", lang: "sql", code: "SELECT name, city FROM customers WHERE city = 'Pune';" },
      { type: "code", lang: "text", caption: "Result", code: `name | city
Asha | Pune
Meera | Pune` },
      { type: "code", lang: "sql", code: "SELECT name, price\nFROM products\nWHERE price BETWEEN 20 AND 300      -- inclusive on both ends\nORDER BY price DESC;" },
      { type: "code", lang: "text", caption: "Result", code: `name | price
Desk | 249.50
Chair | 129.00
Headphones | 59.90` },
      { type: "table", head: ["Operator", "Example"], rows: [
        ["`=`, `<>` (or `!=`), `<`, `>`, `<=`, `>=`", "`status <> 'CANCELLED'`"],
        ["`AND`, `OR`, `NOT`", "`city = 'Pune' AND joined >= '2026-03-01'`"],
        ["`IN (...)`", "`status IN ('PENDING', 'SHIPPED')`"],
        ["`BETWEEN a AND b`", "`price BETWEEN 20 AND 300`"],
        ["`LIKE` with `%` (any text) and `_` (one character)", "`email LIKE '%@example.com'`"],
        ["`IS NULL` / `IS NOT NULL`", "`email IS NULL`"],
      ] },
      { type: "h", text: "NULL is not a value" },
      { type: "p", text: "`NULL` means *unknown or missing*. `email = NULL` is never true, not even for missing emails. You must write `IS NULL`. This catches out beginners and developers alike, and it hides real bugs." },
      { type: "code", lang: "sql", code: "SELECT name, city, email\nFROM customers\nWHERE email IS NULL OR city IS NULL;" },
      { type: "code", lang: "text", caption: "Result", code: `name | city | email
John | London | NULL
Kiran | NULL | kiran@example.com` },
      { type: "h", text: "Sorting, limiting and DISTINCT" },
      { type: "code", lang: "sql", code: "SELECT id, status, total\nFROM orders\nWHERE status IN ('PENDING', 'SHIPPED')\nORDER BY total DESC\nLIMIT 2;" },
      { type: "code", lang: "text", caption: "Result", code: `id | status | total
102 | SHIPPED | 129.00
105 | PENDING | 39.98` },
      { type: "code", lang: "sql", code: "SELECT DISTINCT city FROM customers WHERE city IS NOT NULL ORDER BY city;" },
      { type: "code", lang: "text", caption: "Result", code: `city
Bengaluru
London
Pune` },
      { type: "callout", tone: "tip", title: "Logical order of a query", text: "You write `SELECT … FROM … WHERE … ORDER BY … LIMIT`, but the database evaluates **FROM → WHERE → SELECT → ORDER BY → LIMIT**. That's why a column alias defined in SELECT can be used in ORDER BY but not in WHERE." },
      { type: "callout", tone: "warn", title: "Read-only habits", text: "On shared QA databases, run `SELECT`s freely, but be careful with `UPDATE` and `DELETE`: always write the `WHERE` first, and run it as a `SELECT` to see which rows it would touch." },
    ],
    keyPoints: [
      "SELECT columns FROM table WHERE condition ORDER BY column LIMIT n.",
      "Use IN, BETWEEN, LIKE for concise filters.",
      "NULL needs IS NULL / IS NOT NULL; = NULL never matches.",
      "DISTINCT removes duplicate rows from the result.",
    ],
    practice: [
      { task: "List the name and stock of every product that is **out of stock**.", lang: "sql",
        solution: "SELECT name, stock FROM products WHERE stock = 0;",
        output: `name | stock
Desk | 0` },
      { task: "List customers (name, joined) who joined on or after **1 March 2026**, newest first.", lang: "sql",
        solution: "SELECT name, joined\nFROM customers\nWHERE joined >= '2026-03-01'\nORDER BY joined DESC;",
        output: `name | joined
Kiran | 2026-06-18
Sara | 2026-05-05
John | 2026-04-10
Meera | 2026-03-22` },
      { task: "Find customers whose email ends in `a@example.com` (their name ends in “a”). Show name and email, sorted by name.", lang: "sql",
        solution: "SELECT name, email\nFROM customers\nWHERE email LIKE '%a@%'\nORDER BY name;",
        output: `name | email
Asha | asha@example.com
Meera | meera@example.com
Sara | sara@example.com` },
    ],
    quiz: [
      { q: "Which finds customers with no email?", options: ["WHERE email = NULL", "WHERE email IS NULL", "WHERE email = ''", "WHERE NOT email"], answer: 1, why: "Comparisons with NULL are never true; use IS NULL." },
      { q: "`price BETWEEN 20 AND 300` includes 300?", options: ["Yes", "No"], answer: 0, why: "BETWEEN is inclusive on both ends." },
      { q: "In LIKE, `_` matches…", options: ["Any text", "Exactly one character", "An underscore only", "Nothing"], answer: 1, why: "% is any sequence; _ is one character." },
    ],
  },

  /* ───────────── Aggregates ───────────── */
  {
    slug: "aggregates-and-group-by",
    title: "Aggregates and GROUP BY",
    minutes: 14,
    objectives: [
      "Summarise data with COUNT, SUM, AVG, MIN and MAX",
      "Group rows with GROUP BY and filter groups with HAVING",
      "Know how NULLs affect aggregates",
    ],
    blocks: [
      { type: "code", lang: "sql", code: "SELECT COUNT(*)             AS customers,\n       COUNT(email)         AS with_email,\n       COUNT(DISTINCT city) AS cities\nFROM customers;" },
      { type: "code", lang: "text", caption: "Result", code: `customers | with_email | cities
6 | 5 | 3` },
      { type: "p", text: "`COUNT(*)` counts rows; `COUNT(column)` counts **non-NULL** values. That difference is itself a data check: one customer has no email." },
      { type: "h", text: "GROUP BY" },
      { type: "p", text: "`GROUP BY` collapses rows that share a value into one row per group, and the aggregates are calculated per group." },
      { type: "code", lang: "sql", code: "SELECT category,\n       COUNT(*)            AS products,\n       ROUND(AVG(price), 2) AS avg_price,\n       MAX(price)          AS max_price\nFROM products\nGROUP BY category\nORDER BY products DESC, category;" },
      { type: "code", lang: "text", caption: "Result", code: `category | products | avg_price | max_price
Electronics | 3 | 326.30 | 899.00
Furniture | 2 | 189.25 | 249.50
Stationery | 1 | 2.50 | 2.50` },
      { type: "callout", tone: "warn", title: "The GROUP BY rule", text: "Every column in SELECT must either be in the GROUP BY or inside an aggregate. Most databases reject `SELECT category, name, COUNT(*) … GROUP BY category`, because which `name` would they show?" },
      { type: "h", text: "HAVING filters groups" },
      { type: "p", text: "`WHERE` filters rows **before** grouping; `HAVING` filters **groups** after aggregation." },
      { type: "code", lang: "sql", code: "SELECT status, COUNT(*) AS orders, SUM(total) AS revenue\nFROM orders\nGROUP BY status\nHAVING COUNT(*) > 1\nORDER BY orders DESC;" },
      { type: "code", lang: "text", caption: "Result", code: `status | orders | revenue
DELIVERED | 3 | 2069.99
PENDING | 2 | 49.98` },
      { type: "h", text: "QA example: test-run analytics" },
      { type: "code", lang: "sql", code: "SELECT test_name,\n       COUNT(*) AS runs,\n       SUM(CASE WHEN status = 'FAIL' THEN 1 ELSE 0 END) AS failures\nFROM test_runs\nGROUP BY test_name\nHAVING failures > 0\nORDER BY test_name;" },
      { type: "code", lang: "text", caption: "Result", code: `test_name | runs | failures
checkout_card | 2 | 1
login_valid | 2 | 1` },
      { type: "p", text: "Tests that both pass and fail across runs are **flaky candidates**. `CASE WHEN … THEN 1 ELSE 0 END` inside `SUM` is the standard way to count rows matching a condition." },
      { type: "code", lang: "sql", code: "SELECT suite,\n       ROUND(100.0 * SUM(status = 'PASS') / COUNT(*), 2) AS pass_pct,\n       AVG(duration_ms) AS avg_ms\nFROM test_runs\nGROUP BY suite\nORDER BY suite;" },
      { type: "code", lang: "text", caption: "Result", code: `suite | pass_pct | avg_ms
regression | 60.00 | 2825.00
smoke | 66.67 | 1216.67` },
      { type: "callout", tone: "tip", title: "Aggregates ignore NULL", text: "The skipped `refund_partial` run has `duration_ms = NULL`, so `AVG` averaged only 4 of the 5 regression runs. Usually that's what you want, but know it's happening. And note `100.0`: with `100`, integer division would round the percentage down." },
    ],
    keyPoints: [
      "COUNT(*) counts rows; COUNT(col) counts non-NULL values.",
      "GROUP BY makes one row per group; SELECT only grouped columns and aggregates.",
      "WHERE filters rows before grouping; HAVING filters groups after.",
      "SUM(CASE WHEN … THEN 1 ELSE 0 END) counts matching rows.",
    ],
    practice: [
      { task: "Show how many test runs **passed** on each run date, oldest first.", lang: "sql",
        solution: "SELECT run_date, COUNT(*) AS runs\nFROM test_runs\nWHERE status = 'PASS'\nGROUP BY run_date\nORDER BY run_date;",
        output: `run_date | runs
2026-06-20 | 3
2026-06-21 | 2` },
      { task: "Find customers (by customer_id) whose **non-cancelled** orders total more than 500. Show customer_id, number of orders and amount spent, highest spender first.", lang: "sql",
        solution: "SELECT customer_id, COUNT(*) AS orders, SUM(total) AS spent\nFROM orders\nWHERE status <> 'CANCELLED'\nGROUP BY customer_id\nHAVING SUM(total) > 500\nORDER BY spent DESC;",
        output: `customer_id | orders | spent
2 | 2 | 1028.00
1 | 1 | 918.99` },
    ],
    quiz: [
      { q: "To keep only groups with more than 5 rows, use…", options: ["WHERE COUNT(*) > 5", "HAVING COUNT(*) > 5", "GROUP BY > 5", "LIMIT 5"], answer: 1, why: "Aggregates can't be used in WHERE." },
      { q: "A column has 10 rows, 2 of them NULL. COUNT(column) returns…", options: ["10", "8", "2", "NULL"], answer: 1, why: "COUNT(column) skips NULLs." },
    ],
  },

  /* ───────────── Joins ───────────── */
  {
    slug: "joins-explained-with-test-data",
    title: "Joins explained with test data",
    minutes: 16,
    objectives: [
      "Combine tables with INNER and LEFT JOIN",
      "Find rows with no match (anti-joins), a key data-quality check",
      "Join three or more tables, and a table to itself",
    ],
    blocks: [
      { type: "p", text: "Data is split across tables and linked by keys: `orders.customer_id` points to `customers.id`. A **join** puts the pieces back together. Which join you choose decides what happens to rows **without** a match, and that's exactly where bugs hide." },
      { type: "table", head: ["Join", "Returns"], rows: [
        ["`INNER JOIN` (or `JOIN`)", "Only rows that match in **both** tables"],
        ["`LEFT JOIN`", "**All** rows from the left table; NULLs where the right side has no match"],
        ["`RIGHT JOIN`", "All rows from the right table (a LEFT JOIN with the tables swapped)"],
        ["`FULL OUTER JOIN`", "All rows from both, matched where possible"],
        ["`CROSS JOIN`", "Every combination (rarely what you want)"],
      ] },
      { type: "h", text: "INNER JOIN" },
      { type: "code", lang: "sql", code: "SELECT o.id, c.name, o.total\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nORDER BY o.id;" },
      { type: "code", lang: "text", caption: "Result", code: `id | name | total
101 | Asha | 918.99
102 | Ravi | 129.00
103 | Asha | 59.90
104 | Meera | 252.00
105 | Sara | 39.98
106 | Ravi | 899.00` },
      { type: "p", text: "There are 7 orders, but only 6 rows. Order 107 silently disappeared, because its `customer_id` (9) doesn't exist. An INNER JOIN hides broken references." },
      { type: "h", text: "LEFT JOIN finds what's missing" },
      { type: "code", lang: "sql", caption: "Orders pointing to a customer that doesn't exist (orphans)", code: "SELECT o.id, o.customer_id\nFROM orders o\nLEFT JOIN customers c ON c.id = o.customer_id\nWHERE c.id IS NULL;" },
      { type: "code", lang: "text", caption: "Result", code: `id | customer_id
107 | 9` },
      { type: "p", text: "That's a real **data-integrity defect** in our sample database: the foreign key wasn't enforced when order 107 was inserted. This anti-join pattern (`LEFT JOIN … WHERE right.id IS NULL`) is one of the most useful queries a tester knows." },
      { type: "code", lang: "sql", code: "SELECT c.name, COUNT(o.id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id, c.name\nORDER BY orders DESC, c.name;" },
      { type: "code", lang: "text", caption: "Result", code: `name | orders
Asha | 2
Ravi | 2
Meera | 1
Sara | 1
John | 0
Kiran | 0` },
      { type: "callout", tone: "tip", title: "COUNT(o.id), not COUNT(*)", text: "With a LEFT JOIN, customers without orders still produce one row (with NULLs). `COUNT(*)` would count it as 1; `COUNT(o.id)` correctly gives 0." },
      { type: "h", text: "Joining several tables" },
      { type: "code", lang: "sql", code: "SELECT o.id AS order_id, c.name AS customer, p.name AS product, oi.qty, oi.unit_price\nFROM order_items oi\nJOIN orders o    ON o.id = oi.order_id\nJOIN customers c ON c.id = o.customer_id\nJOIN products p  ON p.id = oi.product_id\nWHERE o.id IN (101, 104)\nORDER BY o.id, p.name;" },
      { type: "code", lang: "text", caption: "Result", code: `order_id | customer | product | qty | unit_price
101 | Asha | Laptop | 1 | 899.00
101 | Asha | Mouse | 1 | 19.99
104 | Meera | Desk | 1 | 249.50
104 | Meera | Notebook | 1 | 2.50` },
      { type: "h", text: "Self join" },
      { type: "code", lang: "sql", code: "SELECT e.name AS employee, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON m.id = e.manager_id\nORDER BY e.id;" },
      { type: "code", lang: "text", caption: "Result", code: `employee | manager
Anita | NULL
Bala | Anita
Chen | NULL
Divya | Chen
Eric | Chen
Farah | Anita
Gopal | NULL
Bala | Anita` },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Difference between INNER and LEFT JOIN?” Explain with an example of a row that has no match, and say when you'd use a LEFT JOIN as a test: finding orders without customers, users without profiles, or payments without orders." },
    ],
    keyPoints: [
      "INNER JOIN drops unmatched rows, which can hide broken references.",
      "LEFT JOIN keeps every left row; LEFT JOIN … WHERE right.key IS NULL finds orphans.",
      "Use COUNT(right.id) with LEFT JOIN so missing matches count as 0.",
      "Join a table to itself with two aliases (employee → manager).",
    ],
    practice: [
      { task: "List the names of customers who have **never placed an order**, sorted by name.", lang: "sql",
        solution: "SELECT c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.id IS NULL\nORDER BY c.name;",
        output: `name
John
Kiran` },
      { task: "For each manager, show how many people report to them (manager name and count), most reports first.", lang: "sql",
        solution: "SELECT m.name AS manager, COUNT(*) AS reports\nFROM employees e\nJOIN employees m ON m.id = e.manager_id\nGROUP BY m.id, m.name\nORDER BY reports DESC;",
        output: `manager | reports
Anita | 3
Chen | 2` },
    ],
    quiz: [
      { q: "Which join returns every customer, even those without orders?", options: ["INNER JOIN orders", "customers LEFT JOIN orders", "customers RIGHT JOIN orders", "CROSS JOIN"], answer: 1, why: "LEFT JOIN keeps all rows from the left table." },
      { q: "Why did order 107 vanish from the INNER JOIN?", options: ["It was cancelled", "Its customer_id has no matching customer", "It has no items", "LIMIT"], answer: 1, why: "INNER JOIN keeps only matching rows." },
    ],
  },

  /* ───────────── Subqueries ───────────── */
  {
    slug: "subqueries",
    title: "Subqueries",
    minutes: 13,
    objectives: [
      "Use a subquery as a value, a list and a table",
      "Use EXISTS / NOT EXISTS",
      "Write correlated subqueries",
    ],
    blocks: [
      { type: "p", text: "A **subquery** is a query inside another query, in brackets. It lets you ask one question using the answer to another." },
      { type: "h", text: "As a single value" },
      { type: "code", lang: "sql", code: "SELECT name, price\nFROM products\nWHERE price > (SELECT AVG(price) FROM products)\nORDER BY price DESC;" },
      { type: "code", lang: "text", caption: "Result", code: `name | price
Laptop | 899.00
Desk | 249.50` },
      { type: "h", text: "As a list, with IN" },
      { type: "code", lang: "sql", code: "SELECT name\nFROM customers\nWHERE id IN (SELECT customer_id FROM orders WHERE status = 'DELIVERED')\nORDER BY name;" },
      { type: "code", lang: "text", caption: "Result", code: `name
Asha
Meera
Ravi` },
      { type: "h", text: "EXISTS and NOT EXISTS" },
      { type: "code", lang: "sql", code: "SELECT name\nFROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)\nORDER BY name;" },
      { type: "code", lang: "text", caption: "Result", code: `name
John
Kiran` },
      { type: "callout", tone: "warn", title: "NOT IN and NULL", text: "`WHERE id NOT IN (subquery)` returns **no rows at all** if the subquery contains a single NULL. `NOT EXISTS` (or a LEFT JOIN anti-join) doesn't have this trap, so prefer it." },
      { type: "h", text: "Correlated subqueries" },
      { type: "p", text: "A **correlated** subquery refers to the outer row, so it runs once per row. Here: each customer's largest order." },
      { type: "code", lang: "sql", code: "SELECT o.customer_id, o.id, o.total\nFROM orders o\nWHERE o.total = (SELECT MAX(o2.total)\n                 FROM orders o2\n                 WHERE o2.customer_id = o.customer_id)\nORDER BY o.customer_id;" },
      { type: "code", lang: "text", caption: "Result", code: `customer_id | id | total
1 | 101 | 918.99
2 | 106 | 899.00
3 | 104 | 252.00
5 | 105 | 39.98
9 | 107 | 10.00` },
      { type: "h", text: "As a table (derived table)" },
      { type: "code", lang: "sql", code: "SELECT city, customers\nFROM (SELECT city, COUNT(*) AS customers\n      FROM customers\n      WHERE city IS NOT NULL\n      GROUP BY city)\nWHERE customers > 1\nORDER BY city;" },
      { type: "code", lang: "text", caption: "Result", code: `city | customers
Bengaluru | 2
Pune | 2` },
      { type: "callout", tone: "tip", title: "Subquery or join?", text: "Many subqueries can be rewritten as joins, and both are correct. Choose the one that reads most clearly. For “rows without a match”, `NOT EXISTS` and LEFT JOIN anti-joins are both standard." },
    ],
    keyPoints: [
      "A subquery can return a value, a list (IN) or a table (FROM).",
      "EXISTS / NOT EXISTS test for matching rows.",
      "Avoid NOT IN with subqueries that may contain NULL.",
      "Correlated subqueries reference the outer row.",
    ],
    practice: [
      { task: "List employees who earn more than the **average QA salary**, highest first (name, salary).", lang: "sql",
        solution: "SELECT name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees WHERE dept = 'QA')\nORDER BY salary DESC;",
        output: `name | salary
Chen | 120000
Divya | 95000
Eric | 95000
Anita | 90000` },
      { task: "Using a subquery in the SELECT list, show each customer's name and their order count. Show the top 3 by count, then name.", lang: "sql",
        solution: "SELECT name,\n       (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS order_count\nFROM customers c\nORDER BY order_count DESC, name\nLIMIT 3;",
        output: `name | order_count
Asha | 2
Ravi | 2
Meera | 1` },
    ],
    quiz: [
      { q: "A correlated subquery…", options: ["Runs once in total", "References columns of the outer query", "Can't use WHERE", "Only works with IN"], answer: 1, why: "It depends on the current outer row." },
      { q: "Why prefer NOT EXISTS over NOT IN?", options: ["Shorter", "NOT IN returns nothing if the list contains NULL", "NOT EXISTS is ANSI only", "No difference"], answer: 1, why: "NULL makes NOT IN comparisons unknown." },
    ],
  },

  /* ───────────── Validating in DB ───────────── */
  {
    slug: "validating-ui-and-api-results-in-the-database",
    title: "Validating UI and API results in the database",
    minutes: 14,
    objectives: [
      "Verify that a UI or API action wrote the right data",
      "Write reconciliation queries that find inconsistent records",
      "Use the database safely in automated tests",
    ],
    blocks: [
      { type: "p", text: "The UI says “Order placed!”, but that's only the UI's opinion. A thorough tester checks the **source of truth**: was the order row written with the right status and total? Are the line items correct? Was stock reduced? This is grey-box testing, and it finds bugs the screen hides." },
      { type: "h", text: "Example: verifying a new order" },
      { type: "p", text: "A test places an order through the API for Meera: 1 Laptop + 1 Chair. Below, the `INSERT`/`UPDATE` statements stand in for what the application does; the `SELECT`s are the checks your test runs afterwards." },
      { type: "code", lang: "sql", code: "-- What the application does when the order is placed\nINSERT INTO orders VALUES (108, 3, '2026-06-20', 'PENDING', 1028.00);\nINSERT INTO order_items VALUES (108, 1, 1, 899.00), (108, 4, 1, 129.00);\nUPDATE products SET stock = stock - 1 WHERE id IN (1, 4);\n\n-- What the test verifies\nSELECT o.id, c.name, o.status, o.total\nFROM orders o JOIN customers c ON c.id = o.customer_id\nWHERE o.id = 108;\n\nSELECT COUNT(*) AS lines, SUM(qty * unit_price) AS items_total\nFROM order_items WHERE order_id = 108;\n\nSELECT name, stock FROM products WHERE id IN (1, 4) ORDER BY id;" },
      { type: "code", lang: "text", caption: "Result", code: `1 row(s) affected

2 row(s) affected

2 row(s) affected

id | name | status | total
108 | Meera | PENDING | 1028.00

lines | items_total
2 | 1028.00

name | stock
Laptop | 4
Chair | 13` },
      { type: "list", items: [
        "The order exists, belongs to the right customer and has the expected status.",
        "The header total equals the sum of its lines.",
        "Stock went down by exactly the quantity ordered (5 → 4, 14 → 13).",
      ] },
      { type: "h", text: "Reconciliation queries" },
      { type: "p", text: "Instead of checking one record, ask the database for **every** record that breaks a rule. An empty result means the rule holds." },
      { type: "code", lang: "sql", caption: "Orders whose total doesn't match their items", code: "SELECT o.id, o.total, ROUND(SUM(oi.qty * oi.unit_price), 2) AS items_total\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.id\nGROUP BY o.id, o.total\nHAVING ABS(o.total - SUM(oi.qty * oi.unit_price)) > 0.005;" },
      { type: "code", lang: "text", caption: "Result (empty: every order is consistent)", code: "id | total | items_total" },
      { type: "callout", tone: "tip", title: "Comparing money", text: "Prices stored as floating-point numbers may differ by tiny fractions, so compare with a tolerance (`ABS(a - b) > 0.005`). Better still, store money as integer paise/cents or a DECIMAL type, and raise it as a design concern if you see FLOAT money columns." },
      { type: "h", text: "Habits for DB checks in automation" },
      { type: "list", items: [
        "Use a **read-only** database user for verification queries.",
        "Look records up by the **ID returned by the API/UI**, never by “the latest row” (parallel tests break that).",
        "Use **parameterised queries** in code (`?` placeholders), never string concatenation, which allows SQL injection, even in test code.",
        "Account for **asynchronous** processing: poll briefly for the expected status instead of asserting immediately.",
        "Never point automated tests at production data.",
      ] },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“How do you validate data after a UI action?” Describe capturing the ID from the response or UI, querying the tables involved (header, lines, side effects such as stock or audit log), and comparing field by field, including status, timestamps and totals." },
    ],
    keyPoints: [
      "Check the database, not just the UI message.",
      "Verify the main record, child records and side effects.",
      "Reconciliation queries list every row breaking a rule; empty means pass.",
      "Use read-only users, IDs from the response, parameterised queries, and polling for async work.",
    ],
    practice: [
      { task: "Write a reconciliation query: count orders in each status, sorted by status. (A dashboard showing “3 pending orders” can be checked against this.)", lang: "sql",
        solution: "SELECT status, COUNT(*) AS n\nFROM orders\nGROUP BY status\nORDER BY status;",
        output: `status | n
CANCELLED | 1
DELIVERED | 3
PENDING | 2
SHIPPED | 1` },
    ],
    quiz: [
      { q: "Best way to find the order your test just created?", options: ["ORDER BY id DESC LIMIT 1", "By the order ID returned in the API response", "By customer name", "By today's date"], answer: 1, why: "Other tests may create orders at the same time." },
      { q: "An empty result from a reconciliation query means…", options: ["The query failed", "No records break the rule", "The table is empty", "Permission denied"], answer: 1, why: "It lists only violations." },
    ],
  },

  /* ───────────── Interview queries ───────────── */
  {
    slug: "classic-interview-queries-nth-highest-salary-duplicates",
    title: "Classic interview queries: nth highest salary, duplicates",
    minutes: 16,
    objectives: [
      "Find the 2nd and nth highest values in three ways",
      "Use window functions RANK and DENSE_RANK",
      "Find and delete duplicate rows",
    ],
    blocks: [
      { type: "p", text: "These questions appear in almost every QA/SDET database round. All use the `employees` table, where Divya and Eric share a salary of 95,000 and Bala appears twice. Ties and duplicates are exactly what interviewers probe." },
      { type: "h", text: "Second highest salary" },
      { type: "code", lang: "sql", caption: "Method 1: MAX below the MAX", code: "SELECT MAX(salary) AS second_highest\nFROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);" },
      { type: "code", lang: "text", caption: "Result", code: `second_highest
95000` },
      { type: "h", text: "Nth highest salary" },
      { type: "code", lang: "sql", caption: "Method 2: DISTINCT + LIMIT/OFFSET (3rd highest = skip 2)", code: "SELECT DISTINCT salary\nFROM employees\nORDER BY salary DESC\nLIMIT 1 OFFSET 2;" },
      { type: "code", lang: "text", caption: "Result", code: `salary
90000` },
      { type: "p", text: "`DISTINCT` matters: without it, the two 95,000 rows would push 90,000 down, and you'd get the wrong answer. MySQL and PostgreSQL use the same syntax; SQL Server uses `OFFSET 2 ROWS FETCH NEXT 1 ROWS ONLY`." },
      { type: "h", text: "Method 3: window functions" },
      { type: "code", lang: "sql", code: "SELECT name, dept, salary,\n       DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\nFROM employees\nORDER BY rnk, name;" },
      { type: "code", lang: "text", caption: "Result", code: `name | dept | salary | rnk
Chen | Dev | 120000 | 1
Divya | Dev | 95000 | 2
Eric | Dev | 95000 | 2
Anita | QA | 90000 | 3
Bala | QA | 75000 | 4
Bala | QA | 75000 | 4
Gopal | Ops | 70000 | 5
Farah | QA | 60000 | 6` },
      { type: "table", head: ["Function", "Ties", "Values for 120k, 95k, 95k, 90k"], rows: [
        ["`ROW_NUMBER()`", "Unique numbers, ties broken arbitrarily", "1, 2, 3, 4"],
        ["`RANK()`", "Same rank, then a gap", "1, 2, 2, 4"],
        ["`DENSE_RANK()`", "Same rank, no gap", "1, 2, 2, 3"],
      ] },
      { type: "code", lang: "sql", caption: "Everyone with the 2nd highest salary", code: "SELECT name, salary\nFROM (SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\n      FROM employees)\nWHERE rnk = 2;" },
      { type: "code", lang: "text", caption: "Result", code: `name | salary
Divya | 95000
Eric | 95000` },
      { type: "code", lang: "sql", caption: "Highest paid per department (PARTITION BY)", code: "SELECT dept, name, salary\nFROM (SELECT dept, name, salary,\n             RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS r\n      FROM employees)\nWHERE r = 1\nORDER BY dept;" },
      { type: "code", lang: "text", caption: "Result", code: `dept | name | salary
Dev | Chen | 120000
Ops | Gopal | 70000
QA | Anita | 90000` },
      { type: "h", text: "Finding duplicates" },
      { type: "code", lang: "sql", code: "SELECT name, dept, salary, COUNT(*) AS copies\nFROM employees\nGROUP BY name, dept, salary\nHAVING COUNT(*) > 1;" },
      { type: "code", lang: "text", caption: "Result", code: `name | dept | salary | copies
Bala | QA | 75000 | 2` },
      { type: "h", text: "Deleting duplicates (keep one)" },
      { type: "code", lang: "sql", code: "DELETE FROM employees\nWHERE id NOT IN (SELECT MIN(id) FROM employees GROUP BY name, dept, salary);\n\nSELECT COUNT(*) AS employees FROM employees;" },
      { type: "code", lang: "text", caption: "Result", code: `1 row(s) affected

employees
7` },
      { type: "callout", tone: "interview", title: "Talk about ties", text: "When asked for the “nth highest salary”, ask: *distinct salaries or rows? What if two people share it?* Then choose DENSE_RANK (distinct values) or ROW_NUMBER (rows). Asking this is what separates a good answer from a memorised one." },
    ],
    keyPoints: [
      "2nd highest: MAX(salary) WHERE salary < MAX(salary).",
      "Nth highest: DISTINCT … ORDER BY … LIMIT 1 OFFSET n-1, or DENSE_RANK.",
      "ROW_NUMBER / RANK / DENSE_RANK differ only in how they treat ties.",
      "Duplicates: GROUP BY all identifying columns HAVING COUNT(*) > 1.",
    ],
    practice: [
      { task: "Show each department's headcount, highest and lowest salary, largest department first (then by name).", lang: "sql",
        solution: "SELECT dept, COUNT(*) AS headcount, MAX(salary) AS top, MIN(salary) AS lowest\nFROM employees\nGROUP BY dept\nORDER BY headcount DESC, dept;",
        output: `dept | headcount | top | lowest
QA | 4 | 90000 | 60000
Dev | 3 | 120000 | 95000
Ops | 1 | 70000 | 70000` },
      { task: "Find employees whose name starts with “A” or ends with “a”, sorted by name.", lang: "sql",
        solution: "SELECT name FROM employees\nWHERE name LIKE 'A%' OR name LIKE '%a'\nORDER BY name;",
        output: `name
Anita
Bala
Bala
Divya` },
    ],
    quiz: [
      { q: "For salaries 100, 90, 90, 80, DENSE_RANK of 80 is…", options: ["3", "4", "2", "1"], answer: 0, why: "No gaps after ties: 1, 2, 2, 3." },
      { q: "Why DISTINCT in `ORDER BY salary DESC LIMIT 1 OFFSET 1`?", options: ["Speed", "So tied salaries don't count as separate positions", "Required syntax", "To remove NULLs"], answer: 1, why: "Without it, duplicate values shift the offset." },
    ],
  },

  /* ───────────── Constraints ───────────── */
  {
    slug: "constraints-keys-and-data-integrity-checks",
    title: "Constraints, keys and data integrity checks",
    minutes: 14,
    objectives: [
      "Explain primary keys, foreign keys, UNIQUE, NOT NULL, CHECK and DEFAULT",
      "Test that constraints really reject bad data",
      "Write an integrity-check suite for a database",
    ],
    blocks: [
      { type: "p", text: "**Constraints** are rules the database enforces itself. They are the last line of defence when application validation has a bug. Testers check two things: that the constraints **exist**, and that the data already in the database **obeys** the business rules." },
      { type: "table", head: ["Constraint", "Guarantees", "Example"], rows: [
        ["PRIMARY KEY", "Each row uniquely identifiable; never NULL", "`customers.id`"],
        ["FOREIGN KEY", "A reference points to an existing row", "`orders.customer_id → customers.id`"],
        ["UNIQUE", "No two rows share the value", "`customers.email`"],
        ["NOT NULL", "Value always present", "`products.name`"],
        ["CHECK", "Value satisfies a rule", "`price >= 0`"],
        ["DEFAULT", "Value used when none is given", "`stock DEFAULT 0`"],
      ] },
      { type: "h", text: "Constraints rejecting bad data" },
      { type: "code", lang: "sql", caption: "Error: CHECK constraint failed: price >= 0", code: "INSERT INTO products VALUES (7, 'Cable', 'Electronics', -5.00, 10);" },
      { type: "code", lang: "sql", caption: "Error: UNIQUE constraint failed: customers.email", code: "INSERT INTO customers VALUES (7, 'Asha K', 'Pune', 'asha@example.com', '2026-07-01');" },
      { type: "code", lang: "sql", caption: "Error: FOREIGN KEY constraint failed (no customer 42)", code: "INSERT INTO orders VALUES (109, 42, '2026-06-22', 'PENDING', 15.00);" },
      { type: "code", lang: "sql", caption: "DEFAULT fills the missing column", code: "INSERT INTO products (id, name, category, price) VALUES (7, 'Cable', 'Electronics', 4.99);\nSELECT id, name, stock FROM products WHERE id = 7;" },
      { type: "code", lang: "text", caption: "Result", code: `1 row(s) affected

id | name | stock
7 | Cable | 0` },
      { type: "callout", tone: "tip", title: "Negative tests at the DB level", text: "Each of those failing inserts is a test case. If the application lets a user save a negative price or a duplicate email, check whether the database would have stopped it. If not, both layers are missing validation." },
      { type: "h", text: "Designing a table with constraints" },
      { type: "code", lang: "sql", code: "CREATE TABLE bugs (\n  id        INTEGER PRIMARY KEY,\n  title     TEXT NOT NULL,\n  severity  TEXT NOT NULL CHECK (severity IN ('Critical', 'Major', 'Minor', 'Trivial')),\n  status    TEXT NOT NULL DEFAULT 'New',\n  reporter  INTEGER NOT NULL REFERENCES employees(id)\n);\nINSERT INTO bugs (id, title, severity, reporter) VALUES (1, 'Coupon applied twice', 'Major', 2);\nSELECT b.id, b.title, b.severity, b.status, e.name AS reporter\nFROM bugs b JOIN employees e ON e.id = b.reporter;" },
      { type: "code", lang: "text", caption: "Result", code: `1 row(s) affected

id | title | severity | status | reporter
1 | Coupon applied twice | Major | New | Bala` },
      { type: "h", text: "An integrity-check suite" },
      { type: "p", text: "Constraints can't express every business rule, and legacy data may predate them. Write one query per rule that returns the number of violations, and run them all after a migration or in a nightly job." },
      { type: "code", lang: "sql", code: "SELECT 'orders without customer' AS check_name, COUNT(*) AS problems\nFROM orders o LEFT JOIN customers c ON c.id = o.customer_id WHERE c.id IS NULL\nUNION ALL\nSELECT 'customers without email', COUNT(*) FROM customers WHERE email IS NULL\nUNION ALL\nSELECT 'negative stock', COUNT(*) FROM products WHERE stock < 0\nUNION ALL\nSELECT 'pending orders for out-of-stock items', COUNT(*)\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.id\nJOIN products p ON p.id = oi.product_id\nWHERE o.status = 'PENDING' AND p.stock = 0;" },
      { type: "code", lang: "text", caption: "Result", code: `check_name | problems
orders without customer | 1
customers without email | 1
negative stock | 0
pending orders for out-of-stock items | 0` },
      { type: "p", text: "Two rules are violated: the orphaned order 107, and John has no email. Whether a missing email is a bug depends on the requirements, so you'd raise it as a question rather than a defect." },
      { type: "callout", tone: "interview", title: "Interview angle", text: "“Primary key vs unique key?” A table has one primary key, which can't be NULL; it can have many unique keys, and most databases allow NULLs in a unique column. Also expect “What is a foreign key and what happens when you delete a referenced row?” (it's rejected, or cascades, or sets NULL, depending on `ON DELETE`)." },
    ],
    keyPoints: [
      "PK = unique + not null; FK = must reference an existing row.",
      "UNIQUE, NOT NULL, CHECK and DEFAULT enforce rules in the database itself.",
      "Insert bad data on purpose to prove constraints exist.",
      "UNION ALL of rule-violation counts makes a quick integrity suite.",
    ],
    practice: [
      { task: "Write a query that lists any email address used by more than one customer, ignoring letter case (show email and count). An empty result means none.", lang: "sql",
        solution: "SELECT LOWER(email) AS email, COUNT(*)\nFROM customers\nWHERE email IS NOT NULL\nGROUP BY LOWER(email)\nHAVING COUNT(*) > 1;",
        output: "email | COUNT(*)" },
    ],
    quiz: [
      { q: "How many primary keys can a table have?", options: ["One (possibly multi-column)", "Unlimited", "Two", "None"], answer: 0, why: "One primary key, which may be composite." },
      { q: "Inserting an order for customer 42 (who doesn't exist) fails because of…", options: ["CHECK", "UNIQUE", "FOREIGN KEY", "DEFAULT"], answer: 2, why: "The reference must exist." },
    ],
  },
];

export const sqlLessons: Lesson[] = applySplits(sqlLessonsRaw, sqlSplits);

import type { Lesson } from "../types";

/** SQL basics the original course skipped: what a database is, changing data, functions, set operations and transactions. */
export const sqlIntro: Lesson[] = [
  {
    slug: "what-is-a-database-and-sql",
    title: "What is a database and SQL",
    minutes: 7,
    objectives: [
      "Explain tables, rows, columns and keys",
      "Know what SQL is and its command families (DDL, DML, DQL, TCL, DCL)",
      "Understand why testers query databases",
    ],
    blocks: [
      { type: "p", text: "A **database** stores an application's data so it survives restarts and can be searched quickly. Most business applications use a **relational database** (MySQL, PostgreSQL, Oracle, SQL Server, SQLite), which keeps data in **tables** that relate to each other." },
      { type: "h", text: "Tables, rows and columns" },
      { type: "table", head: ["Term", "Means", "Shop example"], rows: [
        ["Table", "One kind of thing", "`customers`, `orders`, `products`"],
        ["Row (record)", "One item of that kind", "the customer Asha"],
        ["Column (field)", "One property, with a data type", "`email TEXT`, `price REAL`"],
        ["Primary key", "A column that uniquely identifies each row", "`customers.id`"],
        ["Foreign key", "A column pointing at another table's primary key", "`orders.customer_id → customers.id`"],
      ] },
      { type: "p", text: "Keys are what make the data *relational*: an order doesn't copy the customer's name, it stores the customer's `id`. When those links break (an order pointing at a customer who doesn't exist) you have a data bug, and finding those is part of a tester's job." },
      { type: "h", text: "SQL: the language of relational databases" },
      { type: "p", text: "**SQL** (Structured Query Language) is how you read and change that data. Every relational database speaks it, with small dialect differences. The commands fall into families:" },
      { type: "table", head: ["Family", "Purpose", "Commands"], rows: [
        ["DQL: query", "Read data", "`SELECT`"],
        ["DML: manipulation", "Change rows", "`INSERT`, `UPDATE`, `DELETE`"],
        ["DDL: definition", "Change structure", "`CREATE`, `ALTER`, `DROP`, `TRUNCATE`"],
        ["TCL: transaction control", "Group changes", "`COMMIT`, `ROLLBACK`, `SAVEPOINT`"],
        ["DCL: control", "Permissions", "`GRANT`, `REVOKE`"],
      ] },
      { type: "code", lang: "sql", code: "SELECT id, name, city FROM customers LIMIT 3;" },
      { type: "code", lang: "text", caption: "Result", code: `id | name | city
1 | Asha | Pune
2 | Ravi | Bengaluru
3 | Meera | Pune` },
      { type: "h", text: "Why testers need SQL" },
      { type: "list", items: [
        "**Verify the back end:** after placing an order in the UI, check the row really saved with the right status and total.",
        "**Prepare test data:** insert users or reset state before a test.",
        "**Find data bugs:** duplicates, orphans, missing values, wrong totals.",
        "**Investigate failures:** see what the application actually stored when a test failed.",
      ] },
      { type: "callout", tone: "tip", title: "Every example runs here", text: "SQL blocks in this course run in your browser against a small shop database, which resets for every run, so experiment freely. The next lesson shows the tables." },
    ],
    keyPoints: [
      "Relational databases store data in tables of rows and columns.",
      "Primary keys identify rows; foreign keys link tables.",
      "SQL families: DQL reads, DML changes rows, DDL changes structure, TCL groups changes, DCL grants access.",
    ],
    quiz: [
      { q: "`orders.customer_id` pointing at `customers.id` is a…", options: ["Primary key", "Foreign key", "Index", "View"], answer: 1, why: "A foreign key refers to another table's primary key." },
      { q: "Which command family does UPDATE belong to?", options: ["DDL", "DML", "DCL", "TCL"], answer: 1, why: "DML commands change rows: INSERT, UPDATE, DELETE." },
    ],
  },
];

export const sqlChanging: Lesson[] = [
  {
    slug: "insert-update-and-delete",
    title: "INSERT, UPDATE and DELETE",
    minutes: 10,
    objectives: [
      "Add rows with INSERT",
      "Change rows with UPDATE and remove them with DELETE",
      "Explain DELETE vs TRUNCATE vs DROP",
    ],
    blocks: [
      { type: "p", text: "Reading data is half the job. Testers also **create** test data, **set up** a state (an order that's already shipped) and **clean up** afterwards. These three statements change rows." },
      { type: "h", text: "INSERT: add a row" },
      { type: "code", lang: "sql", code: `INSERT INTO customers (id, name, city, email, joined)
VALUES (7, 'Tara', 'Mumbai', 'tara@example.com', '2026-07-01');
SELECT id, name, city FROM customers WHERE id = 7;` },
      { type: "code", lang: "text", caption: "Result", code: `1 row(s) affected

id | name | city
7 | Tara | Mumbai` },
      { type: "p", text: "Always list the columns. `INSERT INTO customers VALUES (...)` works too, but breaks as soon as someone adds a column to the table." },
      { type: "h", text: "UPDATE: change rows" },
      { type: "code", lang: "sql", code: `UPDATE orders SET status = 'DELIVERED' WHERE id = 105;
SELECT id, status FROM orders WHERE id = 105;` },
      { type: "code", lang: "text", caption: "Result", code: `1 row(s) affected

id | status
105 | DELIVERED` },
      { type: "p", text: "The new value can use the old one, which is how stock goes down when an order is placed:" },
      { type: "code", lang: "sql", code: `UPDATE products SET stock = stock - 1 WHERE id = 1;
SELECT name, stock FROM products WHERE id = 1;` },
      { type: "code", lang: "text", caption: "Result", code: `1 row(s) affected

name | stock
Laptop | 4` },
      { type: "callout", tone: "warn", title: "Never forget the WHERE", text: "`UPDATE orders SET status = 'DELIVERED'` with no WHERE changes **every** order. Before running an UPDATE or DELETE, run the same WHERE as a SELECT and check the rows are the ones you mean." },
      { type: "h", text: "DELETE: remove rows" },
      { type: "code", lang: "sql", code: `DELETE FROM test_runs WHERE status = 'SKIP';
SELECT COUNT(*) AS runs_left FROM test_runs;` },
      { type: "code", lang: "text", caption: "Result", code: `1 row(s) affected

runs_left
7` },
      { type: "h", text: "DELETE vs TRUNCATE vs DROP" },
      { type: "table", head: ["", "DELETE", "TRUNCATE", "DROP"], rows: [
        ["Removes", "Chosen rows (WHERE)", "All rows", "The whole table: rows and structure"],
        ["Family", "DML", "DDL", "DDL"],
        ["Can be rolled back", "Yes, inside a transaction", "Depends on the database (not in MySQL or Oracle)", "Depends on the database"],
        ["Speed on big tables", "Slower: row by row, logged", "Fast", "Fast"],
        ["Fires row triggers", "Yes", "No", "No"],
      ] },
      { type: "callout", tone: "interview", title: "A favourite question", text: "“Difference between DELETE, TRUNCATE and DROP?” Answer with the table above, then add a tester's angle: use DELETE with a WHERE to clean up your own test data, never TRUNCATE a shared environment's table." },
    ],
    keyPoints: [
      "INSERT INTO table (columns) VALUES (…) adds rows; list the columns.",
      "UPDATE table SET col = value WHERE … changes rows; DELETE FROM table WHERE … removes them.",
      "Without WHERE, UPDATE and DELETE affect every row: SELECT first.",
      "DELETE removes chosen rows; TRUNCATE empties a table; DROP removes the table.",
    ],
    practice: [
      { task: "Mark order **102** as `DELIVERED`, then show the id and status of every order for customer 2, by id.", lang: "sql",
        solution: "UPDATE orders SET status = 'DELIVERED' WHERE id = 102;\nSELECT id, status FROM orders WHERE customer_id = 2 ORDER BY id;",
        output: `1 row(s) affected

id | status
102 | DELIVERED
106 | DELIVERED` },
    ],
    quiz: [
      { q: "What does `DELETE FROM orders;` do?", options: ["Deletes the orders table", "Deletes every row in orders", "Nothing without WHERE", "An error"], answer: 1, why: "With no WHERE, DELETE removes every row but keeps the table." },
      { q: "Which removes the table itself, structure included?", options: ["DELETE", "TRUNCATE", "DROP", "UPDATE"], answer: 2, why: "DROP TABLE removes the table definition and its data." },
      { q: "The safest habit before running an UPDATE is to…", options: ["Add LIMIT 1", "Run the same WHERE as a SELECT first", "Use TRUNCATE instead", "Drop the indexes"], answer: 1, why: "It shows exactly which rows will change." },
    ],
  },
];

export const sqlMore: Lesson[] = [
  {
    slug: "case-string-and-date-functions",
    title: "CASE, string and date functions",
    minutes: 10,
    objectives: [
      "Label rows with CASE expressions",
      "Clean and inspect text with string functions",
      "Replace NULLs with COALESCE and calculate with dates",
    ],
    blocks: [
      { type: "p", text: "Functions transform values inside a query: label a price band, pull the user part out of an email, show a default where data is missing. Function names vary slightly between databases; the ideas don't. These examples use SQLite's names and note the common alternatives." },
      { type: "h", text: "CASE: if/else inside a query" },
      { type: "code", lang: "sql", code: `SELECT name, price,
       CASE
         WHEN price >= 500 THEN 'premium'
         WHEN price >= 50  THEN 'standard'
         ELSE 'budget'
       END AS price_band
FROM products
ORDER BY price DESC;` },
      { type: "code", lang: "text", caption: "Result", code: `name | price | price_band
Laptop | 899.00 | premium
Desk | 249.50 | standard
Chair | 129.00 | standard
Headphones | 59.90 | standard
Mouse | 19.99 | budget
Notebook | 2.50 | budget` },
      { type: "p", text: "The first matching WHEN wins, just like `if / else if`." },
      { type: "h", text: "String functions" },
      { type: "code", lang: "sql", code: `SELECT UPPER(name) AS upper_name,
       LENGTH(name) AS len,
       SUBSTR(email, 1, INSTR(email, '@') - 1) AS user_part
FROM customers
WHERE email IS NOT NULL
ORDER BY id
LIMIT 3;` },
      { type: "code", lang: "text", caption: "Result", code: `upper_name | len | user_part
ASHA | 4 | asha
RAVI | 4 | ravi
MEERA | 5 | meera` },
      { type: "table", head: ["Job", "SQLite / PostgreSQL", "MySQL", "SQL Server"], rows: [
        ["Upper / lower case", "`UPPER`, `LOWER`", "same", "same"],
        ["Length", "`LENGTH`", "`LENGTH` / `CHAR_LENGTH`", "`LEN`"],
        ["Part of a string", "`SUBSTR`", "`SUBSTRING`", "`SUBSTRING`"],
        ["Trim spaces", "`TRIM`", "`TRIM`", "`TRIM`"],
        ["Join strings", "`a || b`", "`CONCAT(a, b)`", "`a + b` / `CONCAT`"],
      ] },
      { type: "h", text: "COALESCE: a default for NULL" },
      { type: "code", lang: "sql", code: `SELECT name,
       COALESCE(city, 'Unknown') AS city,
       COALESCE(email, 'no email') AS email
FROM customers
WHERE city IS NULL OR email IS NULL;` },
      { type: "code", lang: "text", caption: "Result", code: `name | city | email
John | London | no email
Kiran | Unknown | kiran@example.com` },
      { type: "h", text: "Dates" },
      { type: "p", text: "Testers check date logic constantly: delivery promises, expiry, “joined in the last 30 days”. SQLite stores dates as text and calculates with `DATE` and `JULIANDAY`; other databases use `DATEADD`, `INTERVAL` or `DATEDIFF`." },
      { type: "code", lang: "sql", code: `SELECT id, order_date,
       DATE(order_date, '+7 days') AS expected_by,
       JULIANDAY('2026-06-20') - JULIANDAY(order_date) AS days_ago
FROM orders
WHERE status = 'PENDING'
ORDER BY id;` },
      { type: "code", lang: "text", caption: "Result", code: `id | order_date | expected_by | days_ago
105 | 2026-06-12 | 2026-06-19 | 8.00
107 | 2026-06-16 | 2026-06-23 | 4.00` },
    ],
    keyPoints: [
      "CASE WHEN … THEN … ELSE … END labels rows; the first match wins.",
      "UPPER, LOWER, LENGTH, SUBSTR, TRIM and || clean and inspect text (names vary by database).",
      "COALESCE(a, b) returns the first non-NULL value.",
      "Date functions add intervals and measure gaps: check date rules in the data.",
    ],
    practice: [
      { task: "For the runs on **2026-06-21**, show each test_name with an `action`: `ok` for PASS, `investigate` for FAIL and `not run` for anything else. Order by id.", lang: "sql",
        solution: "SELECT test_name,\n       CASE WHEN status = 'PASS' THEN 'ok' WHEN status = 'FAIL' THEN 'investigate' ELSE 'not run' END AS action\nFROM test_runs\nWHERE run_date = '2026-06-21'\nORDER BY id;",
        output: `test_name | action
checkout_card | ok
refund_partial | not run
login_valid | investigate
profile_update | ok` },
    ],
    quiz: [
      { q: "`COALESCE(NULL, NULL, 'x', 'y')` returns…", options: ["NULL", "'x'", "'y'", "An error"], answer: 1, why: "COALESCE returns the first non-NULL argument." },
      { q: "In a CASE with several matching WHEN branches, which result is used?", options: ["The last match", "The first match", "All of them", "ELSE"], answer: 1, why: "CASE stops at the first WHEN that is true." },
    ],
  },
  {
    slug: "union-union-all-and-except",
    title: "UNION, UNION ALL and EXCEPT",
    minutes: 7,
    objectives: [
      "Stack two result sets with UNION and UNION ALL",
      "Find rows in one result but not another with EXCEPT",
    ],
    blocks: [
      { type: "p", text: "Joins put tables **side by side**. Set operations put results **on top of each other**, or subtract one from another. Both queries must return the same number of columns with compatible types." },
      { type: "h", text: "UNION removes duplicates; UNION ALL keeps them" },
      { type: "code", lang: "sql", code: `SELECT name FROM customers WHERE city = 'Pune'
UNION ALL
SELECT name FROM customers WHERE name LIKE '%a'
ORDER BY name;` },
      { type: "code", lang: "text", caption: "Result", code: `name
Asha
Asha
Meera
Meera
Sara` },
      { type: "code", lang: "sql", code: `SELECT name FROM customers WHERE city = 'Pune'
UNION
SELECT name FROM customers WHERE name LIKE '%a'
ORDER BY name;` },
      { type: "code", lang: "text", caption: "Result", code: `name
Asha
Meera
Sara` },
      { type: "p", text: "`UNION ALL` is faster because it skips the duplicate check. Use it when you know there are no duplicates, or when you want to count them." },
      { type: "h", text: "EXCEPT: in the first, not the second" },
      { type: "code", lang: "sql", code: `SELECT id FROM customers
EXCEPT
SELECT customer_id FROM orders;` },
      { type: "code", lang: "text", caption: "Result", code: `id
4
6` },
      { type: "p", text: "Customers 4 and 6 have never ordered. Reconciliation checks use the same idea: *IDs in the source system EXCEPT IDs in the target* should return nothing. Oracle calls it `MINUS`; `INTERSECT` returns rows found in both." },
    ],
    keyPoints: [
      "UNION stacks results and removes duplicates; UNION ALL keeps them and is faster.",
      "Both sides need the same number of columns with compatible types; ORDER BY goes at the end.",
      "EXCEPT (MINUS in Oracle) finds rows missing from the second result; INTERSECT finds rows in both.",
    ],
    practice: [
      { task: "List the names of employees who are in **Dev** or earn more than **85000**, with no duplicates, sorted by name.", lang: "sql",
        solution: "SELECT name FROM employees WHERE dept = 'Dev'\nUNION\nSELECT name FROM employees WHERE salary > 85000\nORDER BY name;",
        output: `name
Anita
Chen
Divya
Eric` },
    ],
    quiz: [
      { q: "UNION vs UNION ALL?", options: ["UNION ALL removes duplicates", "UNION removes duplicates; UNION ALL keeps them", "They're identical", "UNION only works on one table"], answer: 1, why: "UNION de-duplicates the combined result." },
      { q: "Which finds IDs present in table A's result but not B's?", options: ["UNION", "INTERSECT", "EXCEPT", "JOIN"], answer: 2, why: "EXCEPT subtracts the second result from the first." },
    ],
  },
  {
    slug: "views-indexes-and-transactions",
    title: "Views, indexes and transactions",
    minutes: 10,
    objectives: [
      "Save a query as a view",
      "Explain what an index does and its trade-offs",
      "Group changes with BEGIN, COMMIT and ROLLBACK, and know ACID",
    ],
    blocks: [
      { type: "h", text: "Views: a saved query" },
      { type: "p", text: "A **view** is a named SELECT you can query like a table. Teams create views for reports, and testers often check them as part of a feature." },
      { type: "code", lang: "sql", code: `CREATE VIEW failed_runs AS
SELECT test_name, suite, run_date FROM test_runs WHERE status = 'FAIL';

SELECT * FROM failed_runs ORDER BY run_date;` },
      { type: "code", lang: "text", caption: "Result", code: `test_name | suite | run_date
checkout_card | regression | 2026-06-20
login_valid | smoke | 2026-06-21` },
      { type: "h", text: "Indexes: faster lookups" },
      { type: "p", text: "An **index** is like a book's index: the database can jump straight to matching rows instead of reading the whole table. Primary keys get one automatically." },
      { type: "code", lang: "sql", code: `CREATE INDEX idx_orders_customer ON orders (customer_id);
SELECT id, total FROM orders WHERE customer_id = 2 ORDER BY id;` },
      { type: "code", lang: "text", caption: "Result", code: `id | total
102 | 129.00
106 | 899.00` },
      { type: "p", text: "The result is the same with or without the index; only the speed changes. The trade-off: every INSERT, UPDATE and DELETE must also update the index, and it takes space. Performance testers look for slow queries on large tables that are missing an index." },
      { type: "h", text: "Transactions: all or nothing" },
      { type: "p", text: "A **transaction** groups several changes so they all succeed or all fail. A payment that debits one account must credit the other; half a transfer is a serious bug." },
      { type: "code", lang: "sql", code: `BEGIN;
UPDATE products SET stock = 0;
SELECT COUNT(*) AS in_stock FROM products WHERE stock > 0;
ROLLBACK;
SELECT COUNT(*) AS in_stock FROM products WHERE stock > 0;` },
      { type: "code", lang: "text", caption: "Result", code: `6 row(s) affected

in_stock
0

in_stock
5` },
      { type: "p", text: "`ROLLBACK` undid the update; `COMMIT` would have made it permanent. Some test frameworks wrap each test in a transaction and roll back at the end, so tests leave no data behind." },
      { type: "table", head: ["ACID property", "Promise"], rows: [
        ["Atomicity", "All changes in a transaction happen, or none do"],
        ["Consistency", "Constraints hold before and after"],
        ["Isolation", "Concurrent transactions don't see each other's half-done work"],
        ["Durability", "Once committed, changes survive a crash"],
      ] },
    ],
    keyPoints: [
      "A view is a saved SELECT you can query like a table.",
      "Indexes speed up reads and slow down writes.",
      "BEGIN … COMMIT makes changes permanent; ROLLBACK undoes them.",
      "ACID: atomicity, consistency, isolation, durability.",
    ],
    practice: [
      { task: "Inside a transaction, delete every row from `order_items`, roll it back, then show how many items remain as `items`.", lang: "sql",
        solution: "BEGIN;\nDELETE FROM order_items;\nROLLBACK;\nSELECT COUNT(*) AS items FROM order_items;",
        output: `9 row(s) affected

items
9` },
    ],
    quiz: [
      { q: "What does an index change about a SELECT's result?", options: ["The rows returned", "Only how fast they're found", "The column order", "It sorts the result"], answer: 1, why: "Indexes affect performance, not results." },
      { q: "Which ACID property guarantees a half-finished transfer never happens?", options: ["Atomicity", "Consistency", "Isolation", "Durability"], answer: 0, why: "Atomicity: all or nothing." },
    ],
  },
];

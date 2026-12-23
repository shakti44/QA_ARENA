import type { Part } from "../split";

const p = (text: string) => ({ type: "p" as const, text });

/** How bundled SQL lessons divide into one-concept lessons. Keys are the original lesson slugs. */
export const sqlSplits: Record<string, Part[]> = {
  "select-where-and-order-by": [
    {
      title: "The sample database and SELECT", minutes: 7,
      objectives: ["Know the tables used throughout this course", "Read columns and rows with SELECT", "Rename result columns with AS"],
      sections: ["", "The sample database", "SELECT"],
      keyPoints: ["SELECT columns FROM table returns rows; * means every column.", "AS gives a column a readable name in the result.", "Every example in this course runs against the same small shop database."],
      quiz: [{ q: "What does `SELECT * FROM products` return?", options: ["Only the product names", "Every column of every product row", "The number of products", "The table's structure"], answer: 1, why: "* selects every column, and with no WHERE every row is returned." }],
    },
    {
      title: "Filtering rows with WHERE", minutes: 8,
      objectives: ["Filter with comparison operators, AND, OR and NOT", "Use IN, BETWEEN and LIKE for concise filters"],
      lead: [p("Real tables hold thousands of rows; a test usually cares about a few. `WHERE` keeps only the rows that match a condition.")],
      sections: ["WHERE: filtering rows"],
      keyPoints: ["WHERE condition keeps matching rows; combine with AND, OR, NOT.", "IN lists values, BETWEEN is inclusive at both ends.", "LIKE matches patterns: % any run of characters, _ exactly one."],
      quiz: [1, 2], practice: [0, 2],
    },
    {
      title: "NULL values", minutes: 5,
      objectives: ["Explain what NULL means", "Find missing values with IS NULL and IS NOT NULL"],
      sections: ["NULL is not a value"],
      lead: [p("Missing data is one of the most common data bugs a tester finds. In SQL, missing is represented by `NULL`, and it behaves differently from every other value.")],
      keyPoints: ["NULL means unknown or missing.", "NULL needs IS NULL / IS NOT NULL; = NULL never matches.", "Any comparison with NULL is neither true nor false, so the row is dropped."],
      quiz: [0, { q: "How many rows does `WHERE city = NULL` return?", options: ["Every row with no city", "None, ever", "Every row", "An error"], answer: 1, why: "Comparing with = NULL is never true; use IS NULL." }],
    },
    {
      title: "Sorting, limiting and DISTINCT", minutes: 6,
      objectives: ["Sort results with ORDER BY", "Return the top N rows with LIMIT", "Remove duplicate rows with DISTINCT"],
      sections: ["Sorting, limiting and DISTINCT"],
      lead: [p("Rows come back in no guaranteed order. When order matters (newest first, the five slowest tests) you must ask for it.")],
      keyPoints: ["ORDER BY column [ASC|DESC]; add a second column to break ties.", "LIMIT n returns the first n rows; OFFSET skips rows.", "DISTINCT removes duplicate rows from the result."],
      quiz: [{ q: "Without ORDER BY, the order of rows returned is…", options: ["Always by primary key", "Not guaranteed", "Alphabetical", "Newest first"], answer: 1, why: "Only ORDER BY guarantees an order; tests must not rely on any other." }],
      practice: [1],
    },
  ],

  "aggregates-and-group-by": [
    {
      title: "Aggregate functions: COUNT, SUM, AVG, MIN and MAX", minutes: 6,
      objectives: ["Summarise data with COUNT, SUM, AVG, MIN and MAX", "Know how NULLs affect aggregates"],
      sections: [""],
      keyPoints: ["Aggregates turn many rows into one value.", "COUNT(*) counts rows; COUNT(col) counts non-NULL values.", "SUM, AVG, MIN and MAX skip NULLs."],
      quiz: [1, { q: "Which returns the most expensive product's price?", options: ["SELECT TOP(price) FROM products", "SELECT MAX(price) FROM products", "SELECT price FROM products LIMIT MAX", "SELECT COUNT(price) FROM products"], answer: 1, why: "MAX returns the largest value in the column." }],
    },
    {
      title: "GROUP BY and HAVING", minutes: 9,
      objectives: ["Group rows with GROUP BY", "Filter groups with HAVING", "Build test-run analytics with grouping"],
      lead: [p("A single total is rarely enough. *How many tests failed per suite? Which customers spent the most?* Grouping calculates an aggregate for each group of rows.")],
      sections: ["GROUP BY", "HAVING filters groups", "QA example: test-run analytics"],
      keyPoints: ["GROUP BY makes one row per group; SELECT only grouped columns and aggregates.", "WHERE filters rows before grouping; HAVING filters groups after.", "SUM(CASE WHEN … THEN 1 ELSE 0 END) counts matching rows."],
      quiz: [0], practice: [0, 1],
    },
  ],

  "joins-explained-with-test-data": [
    {
      title: "INNER JOIN", minutes: 7,
      objectives: ["Combine two tables with INNER JOIN", "Use table aliases", "Know why unmatched rows disappear"],
      sections: ["", "INNER JOIN"],
      keyPoints: ["A join links rows through keys: orders.customer_id = customers.id.", "INNER JOIN keeps only rows with a match on both sides.", "That can hide broken references, so it's not enough for data checks."],
      quiz: [1, { q: "Which part of a join says how rows match?", options: ["WHERE", "ON", "GROUP BY", "AS"], answer: 1, why: "The ON clause gives the matching condition between the tables." }],
    },
    {
      title: "LEFT JOIN and finding missing rows", minutes: 7,
      objectives: ["Keep every row of one table with LEFT JOIN", "Find rows with no match: orphans and gaps"],
      sections: ["LEFT JOIN finds what's missing"],
      lead: [p("A tester often needs the rows that **don't** match: customers who never ordered, orders that point at nobody. A LEFT JOIN keeps every row from the left table and fills the gaps with NULL.")],
      keyPoints: ["LEFT JOIN keeps every left row; unmatched right columns are NULL.", "LEFT JOIN … WHERE right.key IS NULL finds orphans.", "Use COUNT(right.id) with LEFT JOIN so missing matches count as 0."],
      quiz: [0], practice: [0],
    },
    {
      title: "Joining several tables and self joins", minutes: 7,
      objectives: ["Join three or more tables", "Join a table to itself"],
      lead: [p("Real questions span several tables, and some tables point at themselves (an employee's manager is also an employee).")],
      sections: ["Joining several tables", "Self join"],
      keyPoints: ["Chain joins one ON at a time: orders → order_items → products.", "Join a table to itself with two aliases (employee → manager)."],
      quiz: [{ q: "To list each employee next to their manager's name from one employees table, you use…", options: ["A self join with two aliases", "UNION", "A GROUP BY", "It needs two tables"], answer: 0, why: "Alias the table twice (e and m) and join e.manager_id = m.id." }],
      practice: [1],
    },
  ],

  subqueries: [
    {
      title: "Subqueries: single values and IN lists", minutes: 7,
      objectives: ["Use a subquery as a single value", "Use a subquery as a list with IN"],
      sections: ["", "As a single value", "As a list, with IN"],
      keyPoints: ["A subquery is a query in brackets inside another query.", "A single-value subquery can stand wherever a value can.", "IN (subquery) matches against a list of values."],
      quiz: [{ q: "`WHERE salary > (SELECT AVG(salary) FROM employees)` finds…", options: ["The average salary", "Employees paid above the average", "Every employee", "An error: subqueries can't go in WHERE"], answer: 1, why: "The inner query returns one value that the outer WHERE compares against." }],
      practice: [0],
    },
    {
      title: "EXISTS, correlated subqueries and derived tables", minutes: 8,
      objectives: ["Use EXISTS / NOT EXISTS", "Write correlated subqueries", "Query a derived table"],
      lead: [p("Subqueries can also test whether matching rows exist, refer to the row the outer query is looking at, or act as a temporary table.")],
      sections: ["EXISTS and NOT EXISTS", "Correlated subqueries", "As a table (derived table)"],
      keyPoints: ["EXISTS / NOT EXISTS test for matching rows.", "Avoid NOT IN with subqueries that may contain NULL.", "Correlated subqueries reference the outer row and run once per row.", "A subquery in FROM acts as a table and needs an alias."],
      quiz: [0, 1], practice: [1],
    },
  ],

  "classic-interview-queries-nth-highest-salary-duplicates": [
    {
      title: "Second and nth highest salary", minutes: 9,
      objectives: ["Find the 2nd and nth highest values in three ways", "Use window functions RANK and DENSE_RANK"],
      sections: ["", "Second highest salary", "Nth highest salary", "Method 3: window functions"],
      keyPoints: ["2nd highest: MAX(salary) WHERE salary < MAX(salary).", "Nth highest: DISTINCT … ORDER BY … LIMIT 1 OFFSET n-1, or DENSE_RANK.", "ROW_NUMBER / RANK / DENSE_RANK differ only in how they treat ties."],
      quiz: [0, 1], practice: [0],
    },
    {
      title: "Finding and deleting duplicates", minutes: 6,
      objectives: ["Find duplicate rows", "Delete duplicates while keeping one copy"],
      lead: [p("Duplicate records (two accounts for one email, the same order saved twice) are classic bugs, and finding them is a classic interview question.")],
      sections: ["Finding duplicates", "Deleting duplicates (keep one)"],
      keyPoints: ["Duplicates: GROUP BY all identifying columns HAVING COUNT(*) > 1.", "Keep one copy by deleting every row except the MIN(id) of each group."],
      quiz: [{ q: "Which clause finds values that appear more than once?", options: ["WHERE COUNT(*) > 1", "GROUP BY … HAVING COUNT(*) > 1", "DISTINCT … > 1", "ORDER BY COUNT(*)"], answer: 1, why: "Group by the identifying columns and keep groups with more than one row." }],
      practice: [1],
    },
  ],
};

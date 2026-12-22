// Sample shop database used by every SQL lesson. The lesson checker runs each SQL example against a fresh copy of it.
// (Order 107 deliberately references customer 9, who doesn't exist: a data-integrity bug for learners to find.)
export const SHOP_DB_SQL = `CREATE TABLE customers (
  id      INTEGER PRIMARY KEY,
  name    TEXT NOT NULL,
  city    TEXT,
  email   TEXT UNIQUE,
  joined  TEXT NOT NULL
);
INSERT INTO customers VALUES
 (1, 'Asha',  'Pune',      'asha@example.com',  '2026-01-15'),
 (2, 'Ravi',  'Bengaluru', 'ravi@example.com',  '2026-02-03'),
 (3, 'Meera', 'Pune',      'meera@example.com', '2026-03-22'),
 (4, 'John',  'London',    NULL,                '2026-04-10'),
 (5, 'Sara',  'Bengaluru', 'sara@example.com',  '2026-05-05'),
 (6, 'Kiran', NULL,        'kiran@example.com', '2026-06-18');

CREATE TABLE products (
  id        INTEGER PRIMARY KEY,
  name      TEXT NOT NULL,
  category  TEXT NOT NULL,
  price     REAL NOT NULL CHECK (price >= 0),
  stock     INTEGER NOT NULL DEFAULT 0
);
INSERT INTO products VALUES
 (1, 'Laptop',     'Electronics', 899.00, 5),
 (2, 'Mouse',      'Electronics',  19.99, 120),
 (3, 'Desk',       'Furniture',   249.50, 0),
 (4, 'Chair',      'Furniture',   129.00, 14),
 (5, 'Headphones', 'Electronics',  59.90, 30),
 (6, 'Notebook',   'Stationery',    2.50, 500);

CREATE TABLE orders (
  id           INTEGER PRIMARY KEY,
  customer_id  INTEGER REFERENCES customers(id),
  order_date   TEXT NOT NULL,
  status       TEXT NOT NULL,
  total        REAL NOT NULL
);
INSERT INTO orders VALUES
 (101, 1, '2026-06-01', 'DELIVERED', 918.99),
 (102, 2, '2026-06-03', 'SHIPPED',   129.00),
 (103, 1, '2026-06-07', 'CANCELLED',  59.90),
 (104, 3, '2026-06-10', 'DELIVERED', 252.00),
 (105, 5, '2026-06-12', 'PENDING',    39.98),
 (106, 2, '2026-06-15', 'DELIVERED', 899.00),
 (107, 9, '2026-06-16', 'PENDING',    10.00);

CREATE TABLE order_items (
  order_id    INTEGER REFERENCES orders(id),
  product_id  INTEGER REFERENCES products(id),
  qty         INTEGER NOT NULL,
  unit_price  REAL NOT NULL
);
INSERT INTO order_items VALUES
 (101, 1, 1, 899.00), (101, 2, 1, 19.99),
 (102, 4, 1, 129.00),
 (103, 5, 1, 59.90),
 (104, 3, 1, 249.50), (104, 6, 1, 2.50),
 (105, 2, 2, 19.99),
 (106, 1, 1, 899.00),
 (107, 6, 4, 2.50);

CREATE TABLE test_runs (
  id           INTEGER PRIMARY KEY,
  test_name    TEXT NOT NULL,
  suite        TEXT NOT NULL,
  status       TEXT NOT NULL,
  duration_ms  INTEGER,
  run_date     TEXT NOT NULL
);
INSERT INTO test_runs VALUES
 (1, 'login_valid',      'smoke',      'PASS',  1200, '2026-06-20'),
 (2, 'login_invalid',    'smoke',      'PASS',   950, '2026-06-20'),
 (3, 'checkout_card',    'regression', 'FAIL',  4300, '2026-06-20'),
 (4, 'search_empty',     'regression', 'PASS',   800, '2026-06-20'),
 (5, 'checkout_card',    'regression', 'PASS',  4100, '2026-06-21'),
 (6, 'refund_partial',   'regression', 'SKIP',  NULL, '2026-06-21'),
 (7, 'login_valid',      'smoke',      'FAIL',  1500, '2026-06-21'),
 (8, 'profile_update',   'regression', 'PASS',  2100, '2026-06-21');

CREATE TABLE employees (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  dept        TEXT NOT NULL,
  salary      INTEGER NOT NULL,
  manager_id  INTEGER REFERENCES employees(id)
);
INSERT INTO employees VALUES
 (1, 'Anita', 'QA',  90000, NULL),
 (2, 'Bala',  'QA',  75000, 1),
 (3, 'Chen',  'Dev', 120000, NULL),
 (4, 'Divya', 'Dev', 95000, 3),
 (5, 'Eric',  'Dev', 95000, 3),
 (6, 'Farah', 'QA',  60000, 1),
 (7, 'Gopal', 'Ops', 70000, NULL),
 (8, 'Bala',  'QA',  75000, 1);
`;

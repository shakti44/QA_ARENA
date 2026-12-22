"""SQL lab tasks. `reference` is our own answer; it runs in the API process on our own data only (never learner
SQL). A query task passes when the learner's rows match the reference rows on the practice copy *and* the hidden
copy. A change task runs the learner's statements on a fresh copy, then compares the `checks` queries' results."""
from dataclasses import dataclass, field


@dataclass(frozen=True)
class SqlTask:
    slug: str
    title: str
    level: str  # Beginner | Intermediate | Advanced
    xp: int
    brief: str  # what to find, in plain words
    columns: list[str]  # the columns to return, in order (query tasks) or the tables checked (change tasks)
    reference: str
    mode: str = "query"  # query | change
    checks: list[str] = field(default_factory=list)
    hint: str = ""
    why: str = ""  # why a tester cares, shown after it's solved


TASKS = [
    SqlTask(
        "missing-emails", "Customers you can't email", "Beginner", 20,
        "Find every customer with no usable email address: the email is NULL or an empty string.",
        ["id", "name"],
        "SELECT id, name FROM customers WHERE email IS NULL OR email = ''",
        hint="NULL is not equal to anything, not even ''. You need two conditions.",
        why="Order confirmations and password resets silently fail for these customers."),
    SqlTask(
        "bad-quantities", "Impossible quantities", "Beginner", 20,
        "Find order lines whose quantity is zero or negative.",
        ["id", "order_id", "quantity"],
        "SELECT id, order_id, quantity FROM order_items WHERE quantity <= 0",
        hint="Filter order_items on quantity.",
        why="A negative quantity can turn a sale into a refund and corrupt stock counts."),
    SqlTask(
        "unsellable-products", "Products that break the shop", "Beginner", 20,
        "Find products that are free (price of zero or less) or have negative stock.",
        ["id", "name", "price", "stock"],
        "SELECT id, name, price, stock FROM products WHERE price <= 0 OR stock < 0",
        hint="Two conditions joined with OR.",
        why="A zero price lets anyone check out for free; negative stock means the shop oversold."),
    SqlTask(
        "orders-by-status", "How many orders in each status?", "Beginner", 20,
        "Count the orders in each status. Return one row per status.",
        ["status", "orders"],
        "SELECT status, COUNT(*) AS orders FROM orders GROUP BY status",
        hint="GROUP BY status with COUNT(*).",
        why="A quick profile of the data is the first thing to run before testing a report built on it."),
    SqlTask(
        "orphan-orders", "Orders with no customer", "Intermediate", 30,
        "Find orders whose customer_id doesn't match any customer.",
        ["id", "customer_id"],
        "SELECT o.id, o.customer_id FROM orders o LEFT JOIN customers c ON c.id = o.customer_id WHERE c.id IS NULL",
        hint="LEFT JOIN customers and keep the rows where nothing matched, or use NOT EXISTS.",
        why="Orphans appear when a foreign key isn't enforced. Reports that INNER JOIN will quietly drop these orders."),
    SqlTask(
        "orders-without-items", "Orders with no items", "Intermediate", 30,
        "Find orders that have no rows in order_items.",
        ["id", "total"],
        "SELECT o.id, o.total FROM orders o WHERE NOT EXISTS (SELECT 1 FROM order_items i WHERE i.order_id = o.id)",
        hint="NOT EXISTS, or a LEFT JOIN on order_items where the item id IS NULL.",
        why="An order with a total but nothing in it usually means a half-finished checkout was saved."),
    SqlTask(
        "duplicate-customers", "Duplicate customers", "Intermediate", 30,
        "Some customers signed up twice with the same email written differently (upper case, extra spaces). "
        "Normalise each email with LOWER and TRIM, and return each normalised email used by more than one customer, "
        "with how many customers use it. Ignore customers with no email.",
        ["email", "customers"],
        "SELECT LOWER(TRIM(email)) AS email, COUNT(*) AS customers FROM customers "
        "WHERE email IS NOT NULL AND TRIM(email) <> '' GROUP BY LOWER(TRIM(email)) HAVING COUNT(*) > 1",
        hint="GROUP BY the normalised email, then HAVING COUNT(*) > 1.",
        why="Duplicates split a customer's order history and break 'one account per email' rules."),
    SqlTask(
        "bad-ship-dates", "Shipping dates that don't make sense", "Intermediate", 30,
        "Find shipped orders where shipped_at is missing or earlier than created_at.",
        ["id", "created_at", "shipped_at"],
        "SELECT id, created_at, shipped_at FROM orders WHERE status = 'shipped' AND (shipped_at IS NULL OR shipped_at < created_at)",
        hint="The dates are text in 'YYYY-MM-DD HH:MM' form, so comparing them as text works.",
        why="Delivery-time reports and 'where is my order?' pages both depend on these dates."),
    SqlTask(
        "wrong-totals", "Totals that don't add up", "Advanced", 40,
        "For orders that have items, the total should equal the sum of quantity × unit_price over its items. "
        "Return the orders where it doesn't (a difference of more than 0.005), with both numbers. "
        "Round the computed total to 2 decimals.",
        ["id", "total", "computed"],
        "SELECT o.id, o.total, ROUND(SUM(i.quantity * i.unit_price), 2) AS computed FROM orders o "
        "JOIN order_items i ON i.order_id = o.id GROUP BY o.id, o.total "
        "HAVING ABS(o.total - SUM(i.quantity * i.unit_price)) > 0.005",
        hint="JOIN orders to order_items, GROUP BY the order, and compare in HAVING. Use ABS for the difference.",
        why="This is the classic reconciliation check: the stored total and the line items must agree."),
    SqlTask(
        "overpaid-orders", "Customers charged too much", "Advanced", 40,
        "Find orders where the payments add up to more than the order total. Return the total and the amount paid "
        "(rounded to 2 decimals).",
        ["id", "total", "paid"],
        "SELECT o.id, o.total, ROUND(SUM(p.amount), 2) AS paid FROM orders o JOIN payments p ON p.order_id = o.id "
        "GROUP BY o.id, o.total HAVING SUM(p.amount) > o.total + 0.005",
        hint="Sum payments per order and compare with the order total in HAVING.",
        why="Double charges are among the most serious bugs a shop can ship: they cost trust and refunds."),
    SqlTask(
        "merge-duplicates", "Clean up the duplicate customers", "Advanced", 50,
        "Write statements that fix the duplicates: for each normalised email (LOWER and TRIM) used by more than one "
        "customer, keep the customer with the lowest id, move the others' orders to that customer, then delete the "
        "extra customer rows. Leave everything else unchanged.",
        ["customers", "orders"],
        """UPDATE orders SET customer_id = (
  SELECT MIN(k.id) FROM customers k, customers d
  WHERE d.id = orders.customer_id AND LOWER(TRIM(k.email)) = LOWER(TRIM(d.email)))
WHERE customer_id IN (
  SELECT d.id FROM customers d WHERE d.email IS NOT NULL AND TRIM(d.email) <> '' AND EXISTS (
    SELECT 1 FROM customers k WHERE LOWER(TRIM(k.email)) = LOWER(TRIM(d.email)) AND k.id < d.id));
DELETE FROM customers WHERE email IS NOT NULL AND TRIM(email) <> '' AND EXISTS (
  SELECT 1 FROM customers k WHERE LOWER(TRIM(k.email)) = LOWER(TRIM(customers.email)) AND k.id < customers.id);""",
        mode="change",
        checks=["SELECT * FROM customers ORDER BY id", "SELECT id, customer_id FROM orders ORDER BY id"],
        hint="Do it in two statements: an UPDATE on orders first, then a DELETE on customers. Order matters.",
        why="Data fixes are code too: test them on a copy and check every table they touch."),
    SqlTask(
        "fix-totals", "Recalculate the order totals", "Advanced", 50,
        "Write an UPDATE that sets each order's total to the sum of quantity × unit_price of its items, rounded to "
        "2 decimals. Orders with no items must keep their current total.",
        ["orders"],
        "UPDATE orders SET total = (SELECT ROUND(SUM(quantity * unit_price), 2) FROM order_items WHERE order_id = orders.id) "
        "WHERE EXISTS (SELECT 1 FROM order_items WHERE order_id = orders.id);",
        mode="change",
        checks=["SELECT id, total FROM orders ORDER BY id"],
        hint="A correlated subquery in SET, and a WHERE EXISTS so orders without items are left alone.",
        why="Without the WHERE EXISTS, orders with no items would get a NULL total: a classic data-fix bug."),
]
BY_SLUG = {t.slug: t for t in TASKS}


def public(t: SqlTask, solved: bool = False) -> dict:
    out = {"slug": t.slug, "title": t.title, "level": t.level, "xp": t.xp, "brief": t.brief, "columns": t.columns,
           "mode": t.mode, "hint": t.hint}
    if solved:
        out["why"] = t.why
    return out

"""PayEasy online banking: login, accounts, transfers and history, with planted bugs."""
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation
from urllib.parse import quote

from .core import Page, e, layout, money, redirect

APP = "bank"
BRAND, COLOR = "PayEasy Bank", "#1d4ed8"
AREAS = ["Login", "Accounts", "Transfer", "History"]
USERS = {"sam": "Pass-1234"}
DAILY_LIMIT = Decimal("1000.00")
NAMES = {"checking": "Everyday Checking", "savings": "Savings", "landlord": "Landlord (payee)"}


@dataclass
class State:
    logged_in: bool = False
    logged_out: bool = False
    balances: dict = field(default_factory=lambda: {"checking": Decimal("1200.00"), "savings": Decimal("5000.00")})
    transfers: list = field(default_factory=list)  # newest last
    sent_today: Decimal = Decimal("0")


def handle(ws, state: State, method: str, path: str, form: dict, query: dict, base: str) -> Page:
    msg = (query.get("msg") or [None])[0]
    kind = (query.get("kind") or ["info"])[0]

    def page(title, body, p, **kw):
        nav = [("/accounts", "Accounts"), ("/transfer", "Transfer"), ("/history", "History")] if state.logged_in else []
        right = f'<form method="post" action="{base}/logout" style="margin:0"><button class="secondary" type="submit">Log out</button></form>' if state.logged_in else ""
        return Page(body=layout(app=APP, brand=BRAND, color=COLOR, title=title, path=p, base=base, body=body, nav=nav,
                                right=right, flash=kw.pop("flash", msg), flash_kind=kw.pop("flash_kind", kind), **kw))

    if path == "/":
        return redirect("/accounts" if state.logged_in else "/login")

    if path == "/login":
        error = None
        if method == "POST":
            user, pw = (form.get("username") or "").strip(), form.get("password") or ""
            if user not in USERS:
                error = "No account found with that username."
            elif USERS[user] != pw:  # BUG: different messages reveal which usernames exist
                error = f"Incorrect password for {user}."
                ws.trip(APP, "user_enum")
            else:
                state.logged_in, state.logged_out = True, False
                return redirect("/accounts")
        body = f"""<div class="card" style="max-width:420px"><h1>Sign in to online banking</h1>
<form method="post" action="{base}/login" novalidate><label for="username">Username</label><input id="username" name="username" autocomplete="off">
<label for="password">Password</label><input id="password" name="password" type="password">
<p><button type="submit">Sign in</button></p></form><p class="muted">Practice account: sam / Pass-1234</p></div>"""
        return page("Sign in", body, "/login", flash=error or msg, flash_kind="error" if error else kind)

    if path == "/logout" and method == "POST":
        state.logged_in, state.logged_out = False, True
        return redirect("/login?msg=" + quote("You have been logged out."))

    if path == "/accounts" and method == "GET":
        if not state.logged_in:
            if not state.logged_out:
                return redirect("/login")
            ws.trip(APP, "logout_session")  # BUG: the accounts page stays readable after logging out
        rows = "".join(f'<tr><td>{NAMES[a]}</td><td class="num" data-testid="balance-{a}">{money(b)}</td></tr>' for a, b in state.balances.items())
        body = f"""<h1>Your accounts</h1><div class="card"><table><tr><th>Account</th><th class="num">Balance</th></tr>{rows}</table></div>
<p class="muted">Daily transfer limit: {money(DAILY_LIMIT)}. Sent today: {money(state.sent_today)}.</p>"""
        return page("Accounts", body, "/accounts")

    if path in ("/transfer", "/history") and not state.logged_in:
        return redirect("/login?msg=" + quote("Please sign in first.") + "&kind=error")

    if path == "/transfer":
        v = {k: (form.get(k) or "").strip() for k in ("from", "to", "amount")}
        error = None
        if method == "POST":
            src, dst = v["from"], v["to"]
            try:
                amount = Decimal(v["amount"])
                if not amount.is_finite():
                    raise InvalidOperation
            except InvalidOperation:
                amount = None
            if src not in state.balances or dst not in NAMES:
                error = "Choose both accounts."
            elif amount is None or amount <= 0:
                error = "Enter an amount greater than 0."
            elif amount.as_tuple().exponent < -3:  # BUG: allows 3 decimal places
                error = "Amounts can have at most 2 decimal places."
            elif amount >= state.balances[src]:  # BUG: sending the whole balance is refused
                error = "Insufficient funds."
                if amount == state.balances[src]:
                    ws.trip(APP, "full_balance")
            elif amount > DAILY_LIMIT:  # BUG: limit is checked per transfer, not per day
                error = f"Transfers are limited to {money(DAILY_LIMIT)} a day."
            if error is None:
                if amount.as_tuple().exponent == -3:
                    ws.trip(APP, "three_decimals")
                if src == dst:  # BUG: same source and destination is allowed
                    ws.trip(APP, "same_account")
                if state.sent_today + amount > DAILY_LIMIT:
                    ws.trip(APP, "daily_limit")
                state.balances[src] -= amount
                if dst in state.balances:
                    state.balances[dst] += amount
                state.sent_today += amount
                state.transfers.append({"from": src, "to": dst, "amount": amount, "after": state.balances[src]})
                return redirect("/accounts?msg=" + quote(f"Sent {money(amount)} to {NAMES[dst]}.") + "&kind=success")
        opts = lambda keys, chosen: "".join(f'<option value="{k}"{" selected" if k == chosen else ""}>{NAMES[k]}</option>' for k in keys)  # noqa: E731
        body = f"""<h1>Make a transfer</h1><div class="card"><form method="post" action="{base}/transfer" novalidate>
<label for="from">From</label><select id="from" name="from">{opts(state.balances, v["from"])}</select>
<label for="to">To</label><select id="to" name="to">{opts(NAMES, v["to"] or "savings")}</select>
<label for="amount">Amount</label><input id="amount" name="amount" value="{e(v["amount"])}" inputmode="decimal">
<p class="muted">Up to 2 decimal places. You can send up to your full balance, and at most {money(DAILY_LIMIT)} in total per day. The two accounts must be different.</p>
<p><button type="submit">Send money</button></p></form></div>"""
        return page("Transfer", body, "/transfer", flash=error or msg, flash_kind="error" if error else kind)

    if path == "/history" and method == "GET":
        items = list(state.transfers)  # BUG: oldest first; the spec says newest first
        if len(items) >= 2:
            ws.trip(APP, "history_order")
        rows = "".join(f'<tr><td>{n}</td><td>{NAMES[t["from"]]} → {NAMES[t["to"]]}</td><td class="num">{money(t["amount"])}</td><td class="num">{money(t["after"])}</td></tr>'
                       for n, t in enumerate(items, start=1))
        table = f'<table><tr><th>#</th><th>Transfer</th><th class="num">Amount</th><th class="num">Balance after</th></tr>{rows}</table>' if items else '<p class="muted">No transfers yet.</p>'
        return page("History", f'<h1>Transfer history</h1><div class="card">{table}<p class="muted">Newest first.</p></div>', "/history")

    return page("Not found", '<div class="card"><h1>Page not found</h1></div>', path)

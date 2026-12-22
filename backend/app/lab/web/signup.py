"""CodeCamp sign-up: a registration form with planted validation bugs."""
import re
from dataclasses import dataclass, field
from urllib.parse import quote

from .core import Page, e, layout, redirect

APP = "signup"
BRAND, COLOR = "CodeCamp", "#4f46e5"
AREAS = ["Registration form", "Welcome page"]
COUNTRIES = ["India", "United Kingdom", "United States", "Germany", "Brazil", "Other"]
NAME_OK = re.compile(r"^[A-Za-z0-9_]{3,15}$")
EMAIL_BUGGY = re.compile(r"^[^@\s]+@[^@\s]+$")
EMAIL_SPEC = re.compile(r"^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$")


@dataclass
class State:
    users: dict = field(default_factory=lambda: {"ada_l": "Ada Lovelace", "tester1": "Test User"})


def _form(base: str, values: dict, errors: dict) -> str:
    def field_(name, label, kind="text", hint=""):
        err = f'<div class="error">{e(errors[name])}</div>' if name in errors else ""
        tip = f'<div class="muted">{e(hint)}</div>' if hint else ""
        return f'<label for="{name}">{label}</label><input id="{name}" name="{name}" type="{kind}" value="{e(values.get(name, "")) if kind != "password" else ""}">{tip}{err}'
    country = "".join(f'<option{" selected" if values.get("country") == c else ""}>{e(c)}</option>' for c in COUNTRIES)
    return f"""<h1>Create your account</h1>
<form class="card" method="post" action="{base}/" novalidate>
{field_("name", "Full name")}
{field_("username", "Username", hint="3 to 15 letters, numbers or underscores")}
{field_("email", "Email")}
{field_("age", "Age", hint="You must be 18 to 65")}
<label for="country">Country</label><select id="country" name="country">{country}</select>
{field_("password", "Password", "password", "8 to 20 characters, including at least one number")}
{field_("confirm", "Confirm password", "password")}
<label class="row" style="font-weight:400"><input type="checkbox" name="terms" value="yes"{" checked" if values.get("terms") else ""}> I accept the terms of service</label>
{f'<div class="error">{e(errors["terms"])}</div>' if "terms" in errors else ""}
<p><button type="submit">Create account</button></p>
</form>"""


def handle(ws, state: State, method: str, path: str, form: dict, query: dict, base: str) -> Page:
    def page(title, body, p, **kw):
        return Page(body=layout(app=APP, brand=BRAND, color=COLOR, title=title, path=p, base=base, body=body,
                                nav=[("/", "Sign up")], **kw))

    if path == "/" and method == "GET":
        return page("Sign up", _form(base, {}, {}), "/")
    if path == "/" and method == "POST":
        v = {k: (form.get(k) or "") for k in ("name", "username", "email", "age", "country", "password", "confirm", "terms")}
        errors = {}
        name = v["name"].strip()
        if not 2 <= len(name) <= 50:
            errors["name"] = "Enter your full name (2 to 50 characters)."
        username = v["username"].strip()
        if not NAME_OK.match(username):
            errors["username"] = "Use 3 to 15 letters, numbers or underscores."
        elif username in state.users:  # BUG: uniqueness check is case-sensitive
            errors["username"] = "That username is taken."
        elif username.lower() in {u.lower() for u in state.users}:
            ws.trip(APP, "username_case")
        email = v["email"].strip()
        if not EMAIL_BUGGY.match(email):  # BUG: no check for a domain extension
            errors["email"] = "Enter a valid email address."
        elif not EMAIL_SPEC.match(email):
            ws.trip(APP, "email_tld")
        try:
            age = int(v["age"].strip())
        except ValueError:
            errors["age"] = "Enter your age as a whole number."
        else:
            if age < 17 or age > 65:  # BUG: lower bound is 17, not 18
                errors["age"] = "You must be between 18 and 65."
            elif age == 17:
                ws.trip(APP, "age_lower")
        pw = v["password"]
        has_digit = any(c.isdigit() for c in pw)
        if len(pw) <= 8 or len(pw) > 20 or not has_digit:  # BUG: exactly 8 characters is rejected
            errors["password"] = "Password must be 8 to 20 characters and include a number."
            if len(pw) == 8 and has_digit:
                ws.trip(APP, "password_min")
        if v["confirm"] != pw:
            errors["confirm"] = "Passwords don't match."
        if not v["terms"]:  # BUG: the terms box is never enforced
            ws.trip(APP, "terms")
        if errors:
            return page("Sign up", _form(base, v, errors), "/", flash="Please fix the highlighted fields.", flash_kind="error")
        state.users[username] = name
        return redirect(f"/welcome?u={quote(username)}")

    if path == "/welcome" and method == "GET":
        username = (query.get("u") or [""])[0]
        if username not in state.users:
            return redirect("/")
        words = state.users[username].split()
        shown = words[-1]  # BUG: greets by the last name instead of the first
        if len(words) > 1:
            ws.trip(APP, "welcome_name")
        body = f"""<div class="card"><h1>Welcome, {e(shown)}!</h1>
<p>Your account <b>@{e(username)}</b> is ready. Check your inbox to confirm your email address.</p>
<p><a class="btn" href="{base}/">Register someone else</a></p></div>"""
        return page("Welcome", body, "/welcome", flash="Account created.", flash_kind="success")
    return page("Not found", '<div class="card"><h1>Page not found</h1></div>', path)

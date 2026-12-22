"""Pytest challenges: the learner writes tests. They must pass against the correct module and fail against
each hidden buggy version (a mutant). Score = share of mutants caught."""
from .catalog import PytestChallenge

PRICING_REF = '''"""Checkout pricing rules."""

COUPONS = {"SAVE10", "FLAT5"}


def final_price(subtotal: float, coupon: str | None = None, member: bool = False) -> float:
    """Price after discounts, rounded to 2 decimal places.

    - SAVE10: 10% off.
    - FLAT5: 5.00 off, only when the subtotal is 20.00 or more (otherwise no discount).
    - Members get a further 5% off, applied after any coupon.
    - Coupon codes are case-sensitive; an unknown code raises ValueError.
    - A negative subtotal raises ValueError.
    """
    if subtotal < 0:
        raise ValueError("subtotal must not be negative")
    if coupon is not None and coupon not in COUPONS:
        raise ValueError(f"unknown coupon {coupon!r}")
    price = subtotal
    if coupon == "SAVE10":
        price *= 0.9
    elif coupon == "FLAT5" and subtotal >= 20:
        price -= 5
    if member:
        price *= 0.95
    return round(price, 2)
'''


def _mut(old: str, new: str) -> str:
    assert PRICING_REF.count(old) == 1, old
    return PRICING_REF.replace(old, new)


PRICING = PytestChallenge(
    slug="test-checkout-pricing", title="Test the checkout pricing rules", difficulty="Intermediate", xp=50,
    summary="Write pytest tests that would catch real pricing bugs before they reach customers.",
    module="pricing",
    statement="""The `pricing` module has one function, `final_price(subtotal, coupon=None, member=False)`.
Its rules:

* `SAVE10` takes 10% off.
* `FLAT5` takes 5.00 off, but only when the subtotal is **20.00 or more**; below that it does nothing.
* Members get a **further 5% off, applied after** any coupon.
* Coupon codes are **case-sensitive**. An unknown code raises `ValueError`.
* A negative subtotal raises `ValueError`.
* The result is rounded to 2 decimal places.

Write tests in `test_pricing.py`. **Submit** runs them against the correct module (they must all pass) and
then against several versions with a planted bug. You score for every bug your tests catch.

Import with `from pricing import final_price`. Tests can use `pytest` and the standard maths modules;
they can't read files or inspect the module's source.""",
    reference=PRICING_REF,
    mutants=[
        ("FLAT5 boundary moved from 20.00 to just above it", _mut("subtotal >= 20", "subtotal > 20")),
        ("Member discount applied before the coupon", _mut(
            """    price = subtotal
    if coupon == "SAVE10":""", """    price = subtotal * (0.95 if member else 1)
    member = False
    if coupon == "SAVE10":""")),
        ("Unknown coupons silently ignored", _mut(
            """        raise ValueError(f"unknown coupon {coupon!r}")""", """        coupon = None""")),
        ("Coupon codes accepted in any case", _mut(
            "    if coupon is not None and coupon not in COUPONS:",
            "    coupon = coupon.upper() if coupon else coupon\n    if coupon is not None and coupon not in COUPONS:")),
        ("Member discount is 10% instead of 5%", _mut("price *= 0.95", "price *= 0.90")),
        ("Result not rounded", _mut("return round(price, 2)", "return price")),
        ("Negative subtotals accepted", _mut(
            """        raise ValueError("subtotal must not be negative")""", """        pass""")),
    ],
    starter='''import pytest
from pricing import final_price


def test_save10_takes_ten_percent_off():
    assert final_price(50.00, "SAVE10") == 45.00


# Add more tests: think about boundaries, order of discounts, invalid input and rounding.
''',
    model_tests='''import pytest
from pricing import final_price


@pytest.mark.parametrize("subtotal, expected", [(19.99, 19.99), (20.00, 15.00), (20.01, 15.01)])
def test_flat5_boundary(subtotal, expected):
    assert final_price(subtotal, "FLAT5") == expected


def test_member_discount_after_coupon():
    assert final_price(100.00, "FLAT5", member=True) == 90.25


def test_member_only():
    assert final_price(100.00, member=True) == 95.00


def test_unknown_coupon_rejected():
    with pytest.raises(ValueError):
        final_price(50.00, "BOGUS")


def test_coupon_is_case_sensitive():
    with pytest.raises(ValueError):
        final_price(50.00, "save10")


def test_rounding():
    assert final_price(10.01, "SAVE10") == 9.01


def test_negative_subtotal():
    with pytest.raises(ValueError):
        final_price(-1.00)
''',
)

PASSWORD_REF = '''"""Password policy for the sign-up form."""


def check_password(password: str) -> list[str]:
    """Return the codes of the rules the password breaks, in this order (empty list = valid):

    - "length": must be 8 to 64 characters long (inclusive)
    - "upper": must contain an upper-case letter (A-Z)
    - "lower": must contain a lower-case letter (a-z)
    - "digit": must contain a digit (0-9)
    - "space": must not contain any whitespace
    """
    problems = []
    if not 8 <= len(password) <= 64:
        problems.append("length")
    if not any("A" <= c <= "Z" for c in password):
        problems.append("upper")
    if not any("a" <= c <= "z" for c in password):
        problems.append("lower")
    if not any("0" <= c <= "9" for c in password):
        problems.append("digit")
    if any(c.isspace() for c in password):
        problems.append("space")
    return problems
'''


def _pmut(old: str, new: str) -> str:
    assert PASSWORD_REF.count(old) == 1, old
    return PASSWORD_REF.replace(old, new)


PASSWORD = PytestChallenge(
    slug="test-password-policy", title="Test a password policy", difficulty="Beginner", xp=40,
    summary="Use boundary values and equivalence classes to pin down a password rule.",
    module="password",
    statement="""The `password` module has `check_password(password)`, which returns the list of rules a password
breaks, **in this order**, or an empty list if it's valid:

| Code | Rule |
|---|---|
| `length` | 8 to 64 characters long, inclusive |
| `upper` | at least one upper-case letter A–Z |
| `lower` | at least one lower-case letter a–z |
| `digit` | at least one digit 0–9 |
| `space` | no whitespace anywhere (spaces, tabs, newlines) |

Write tests in `test_password.py` that would catch mistakes in this rule. **Submit** runs them against the
correct module and against several buggy versions; you score for each bug caught.

Import with `from password import check_password`.""",
    reference=PASSWORD_REF,
    mutants=[
        ("Minimum length off by one (9 instead of 8)", _pmut("8 <= len(password)", "9 <= len(password)")),
        ("Maximum length off by one (65 allowed)", _pmut("len(password) <= 64", "len(password) <= 65")),
        ("Digit rule missing", _pmut("""    if not any("0" <= c <= "9" for c in password):
        problems.append("digit")
""", "")),
        ("Only spaces checked, not tabs or newlines", _pmut('any(c.isspace() for c in password)', 'any(c == " " for c in password)')),
        ("Upper-case check accepts any letter", _pmut('any("A" <= c <= "Z" for c in password)', 'any(c.isalpha() for c in password)')),
        ("Problems reported in the wrong order", _pmut("    return problems", "    return sorted(problems)")),
    ],
    starter='''from password import check_password


def test_a_valid_password_has_no_problems():
    assert check_password("Secure123") == []


# Add more tests: lengths at and around 8 and 64, each rule on its own, the order of the codes.
''',
    model_tests='''import pytest
from password import check_password


@pytest.mark.parametrize("pw, ok", [("Abcdef1", False), ("Abcdef12", True), ("Ab1" + "x" * 61, True), ("Ab1" + "x" * 62, False)])
def test_length_boundaries(pw, ok):
    assert ("length" not in check_password(pw)) == ok


def test_missing_digit():
    assert check_password("Abcdefgh") == ["digit"]


@pytest.mark.parametrize("pw", ["Abc def12", "Abc\\tdef12", "Abc\\ndef12"])
def test_whitespace(pw):
    assert check_password(pw) == ["space"]


def test_missing_upper():
    assert check_password("abcdefg1") == ["upper"]


def test_order():
    assert check_password("a b") == ["length", "upper", "digit", "space"]
''',
)

RETRY_REF = '''"""A retry helper used by flaky UI steps."""


def retry(action, attempts: int = 3):
    """Call `action()` until it returns without raising, at most `attempts` times.

    Returns the action's result. If every attempt raises, re-raise the last exception.
    `attempts` must be at least 1, otherwise raise ValueError (before calling the action).
    """
    if attempts < 1:
        raise ValueError("attempts must be at least 1")
    last_error = None
    for _ in range(attempts):
        try:
            return action()
        except Exception as error:
            last_error = error
    raise last_error
'''


def _rmut(old: str, new: str) -> str:
    assert RETRY_REF.count(old) == 1, old
    return RETRY_REF.replace(old, new)


RETRY = PytestChallenge(
    slug="test-retry-helper", title="Test a retry helper", difficulty="Advanced", xp=60,
    summary="Use fakes that count calls to prove a retry helper retries exactly as promised.",
    module="retry",
    statement="""Many UI suites wrap flaky steps in a retry helper. The `retry` module has `retry(action, attempts=3)`:

* It calls `action()` until a call returns without raising, **at most `attempts` times**, and returns that
  call's result.
* If every attempt raises, it re-raises **the last** exception.
* `attempts` must be at least 1; otherwise it raises `ValueError` **without calling** the action.

Write tests in `test_retry.py`. You'll need fake actions that count their calls and fail a set number of
times. **Submit** runs your tests against the correct helper and against several broken ones.

Import with `from retry import retry`.""",
    reference=RETRY_REF,
    mutants=[
        ("One attempt too many", _rmut("for _ in range(attempts):", "for _ in range(attempts + 1):")),
        ("Final failure swallowed (returns None)", _rmut("    raise last_error\n", "    return None\n")),
        ("Zero attempts allowed", _rmut("if attempts < 1:", "if attempts < 0:")),
        ("Re-raises the first error instead of the last", _rmut("            last_error = error", "            last_error = last_error or error")),
        ("Calls the action again after it succeeds", _rmut("            return action()", "            result = action()\n            action()\n            return result")),
        ("Default changed to 2 attempts", _rmut("attempts: int = 3", "attempts: int = 2")),
    ],
    starter='''import pytest
from retry import retry


def test_returns_the_result_when_the_first_call_works():
    assert retry(lambda: 42) == 42


# Tip: write a small fake that fails N times, then succeeds, and counts its calls.
''',
    model_tests='''import pytest
from retry import retry


class Flaky:
    def __init__(self, failures):
        self.failures, self.calls = failures, 0

    def __call__(self):
        self.calls += 1
        if self.calls <= self.failures:
            raise RuntimeError(f"fail {self.calls}")
        return "ok"


def test_succeeds_after_failures():
    f = Flaky(2)
    assert retry(f) == "ok" and f.calls == 3


def test_gives_up_with_last_error():
    f = Flaky(10)
    with pytest.raises(RuntimeError, match="fail 3"):
        retry(f)
    assert f.calls == 3


def test_custom_attempts():
    f = Flaky(10)
    with pytest.raises(RuntimeError):
        retry(f, attempts=1)
    assert f.calls == 1


def test_zero_attempts_rejected_without_calling():
    f = Flaky(0)
    with pytest.raises(ValueError):
        retry(f, attempts=0)
    assert f.calls == 0


def test_stops_after_success():
    f = Flaky(0)
    retry(f)
    assert f.calls == 1
''',
)

ALL = [PASSWORD, PRICING, RETRY]

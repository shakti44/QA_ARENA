import os

import pytest

BASE_URL = os.environ.get("BASE_URL", "http://localhost:3000").rstrip("/")


@pytest.fixture(scope="session")
def base_url():
    return BASE_URL


@pytest.fixture
def watched(page):
    """A page that records uncaught errors and Content Security Policy violations."""
    problems: list[str] = []
    page.on("pageerror", lambda e: problems.append(f"page error: {e}"))
    page.on("console", lambda m: m.type == "error" and ("Content Security Policy" in m.text or "Refused to" in m.text)
            and problems.append(f"CSP: {m.text}"))
    page.problems = problems
    return page

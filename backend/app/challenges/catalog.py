"""Challenge definitions. Expected outputs are computed from `solution_py` at seed time, never typed by hand;
tests also run `solution_py` and `solution_java` through the real sandbox so the harness and data agree."""
from dataclasses import dataclass, field


@dataclass
class Case:
    args: list
    note: str = ""
    hidden: bool = True


@dataclass
class FunctionChallenge:
    slug: str
    title: str
    difficulty: str
    summary: str
    statement: str
    function: str
    java_method: str
    params: list[dict]
    returns: str
    cases: list[Case]
    solution_py: str
    solution_java: str
    xp: int
    category: str = "coding"
    unordered: bool = False


@dataclass
class PytestChallenge:
    slug: str
    title: str
    difficulty: str
    summary: str
    statement: str
    module: str
    reference: str
    mutants: list[tuple[str, str]]  # (what changed, code)
    starter: str
    model_tests: str  # our own suite: passes the reference, catches every mutant (checked by tests)
    xp: int
    min_tests: int = 3
    category: str = "pytest"
    lab: str | None = None  # "shoplite": runs with the practice API and its requests adapter
    allow: list[str] = field(default_factory=list)  # extra modules test files may import


@dataclass
class ReferenceChallenge:
    """Needs a browser, device or network we can't sandbox yet: shown with editor and a model answer."""
    slug: str
    title: str
    category: str
    difficulty: str
    summary: str
    statement: str
    languages: list[str]
    starter: dict[str, str]
    solution: dict[str, str]
    reason: str
    xp: int = 0
    extras: dict = field(default_factory=dict)


CATEGORIES = {
    "coding": "Coding for testers",
    "classic": "Classic interview problems",
    "pytest": "Pytest",
    "selenium": "Selenium",
    "playwright": "Playwright",
    "api": "API automation",
    "appium": "Appium",
}

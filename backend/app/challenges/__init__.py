from . import api_challenges, browser_challenges, classic, coding, pytest_challenges, reference
from .catalog import CATEGORIES, FunctionChallenge, PytestChallenge, ReferenceChallenge

ALL = [*coding.ALL, *classic.ALL, *pytest_challenges.ALL, *api_challenges.ALL, *browser_challenges.ALL, *reference.ALL]
BY_SLUG = {c.slug: c for c in ALL}

__all__ = ["ALL", "BY_SLUG", "CATEGORIES", "FunctionChallenge", "PytestChallenge", "ReferenceChallenge"]

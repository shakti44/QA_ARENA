from . import api_challenges, browser_challenges, classic, coding, interview_advanced, interview_beginner, interview_intermediate, pytest_challenges, reference
from .catalog import CATEGORIES, FunctionChallenge, PytestChallenge, ReferenceChallenge

ALL = [*coding.ALL, *classic.ALL, *interview_beginner.ALL, *interview_intermediate.ALL, *interview_advanced.ALL, *pytest_challenges.ALL, *api_challenges.ALL, *browser_challenges.ALL, *reference.ALL]
BY_SLUG = {c.slug: c for c in ALL}

__all__ = ["ALL", "BY_SLUG", "CATEGORIES", "FunctionChallenge", "PytestChallenge", "ReferenceChallenge"]

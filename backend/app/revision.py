"""Smart revision: Leitner-style spaced repetition over interview questions.

A card moves up a box each time the learner answers it right in a review, and back to box 0 when they get it wrong.
Each box waits longer before the question comes back. The same intervals live in frontend/src/lib/revision.ts
(for signed-out learners); tests/test_revision.py checks they match.
"""
from datetime import datetime, timedelta

# days to wait after a review leaves the card in this box (box 0 = got it wrong: back today)
INTERVALS_DAYS = (0, 1, 3, 7, 16, 35, 90)
MAX_BOX = len(INTERVALS_DAYS) - 1
MASTERED_BOX = 5


def after_review(box: int, correct: bool, now: datetime) -> tuple[int, datetime]:
    new = min(box + 1, MAX_BOX) if correct else 0
    return new, now + timedelta(days=INTERVALS_DAYS[new])


def first_seen(correct: bool, at: datetime) -> tuple[int, datetime]:
    """A question enters revision the first time it's answered: wrong comes back now, right after a day."""
    return (1, at + timedelta(days=INTERVALS_DAYS[1])) if correct else (0, at)

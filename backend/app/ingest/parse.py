"""Find question/answer blocks in page text without knowing the document's layout in advance.

Several numbering styles are tried ("Q12. …", "12. …", "12) …", "Question 12: …", and unnumbered lines that end
with "?"). Each style is scored by how many of its matches read like real questions, and the best one wins.
Numbered lists inside answers are kept in the answer: a numbered line only starts a new question when it reads
like a question or continues the question numbering. Anything ambiguous is left for the admin to review.
"""
import re
from dataclasses import dataclass, field

QUESTION_WORDS = re.compile(
    r"^(what|why|how|when|where|which|who|whom|whose|can|could|should|would|will|is|are|was|were|do|does|did|have|has|"
    r"explain|describe|define|difference|differentiate|compare|write|list|name|mention|tell|give|state|suppose|"
    r"if|in\s|as\s|you\s|your\s|implement|create|find|print|reverse|count|check|design|scenario)\b", re.I)
QUESTION_LABEL = re.compile(r"^\s*(q|que|ques|question)\s*\d*\s*[:.\-–]\s*", re.I)
ANSWER_LABEL = re.compile(r"^\s*(ans(wer)?|a)\s*[:.\-–]\s*", re.I)
DIFFICULTY = {"easy": "Beginner", "beginner": "Beginner", "basic": "Beginner", "medium": "Intermediate",
              "intermediate": "Intermediate", "hard": "Advanced", "advanced": "Advanced", "expert": "Expert"}
DIFF_HEADING = re.compile(r"^(easy|medium|hard|beginner|basic|intermediate|advanced|expert)\b.{0,40}$", re.I)
PAGE_NOISE = re.compile(r"^(page\s*\d+(\s*of\s*\d+)?|\d{1,4})$", re.I)

STYLES = {
    "q_numbered": re.compile(r"^(?:Q|Que|Ques|Question)\s*\.?\s*(\d{1,4})\s*[.:)\-–]\s*(.+)$", re.I),
    "numbered_dot": re.compile(r"^(\d{1,4})\s*\.\s+(.+)$"),
    "numbered_paren": re.compile(r"^(\d{1,4})\s*\)\s+(.+)$"),
}


@dataclass
class Item:
    page: int
    number: int | None
    question: str
    heading: str | None = None
    difficulty: str | None = None
    body: list[str] = field(default_factory=list)

    @property
    def answer(self) -> str:
        lines = list(self.body)
        if lines:
            lines[0] = ANSWER_LABEL.sub("", lines[0], count=1)
        return "\n".join(lines).strip()


def _lines(pages: list[str]):
    for i, text in enumerate(pages, 1):
        for ln in text.split("\n"):
            s = ln.rstrip()
            if PAGE_NOISE.match(s.strip()):
                continue
            yield i, s


def looks_like_question(text: str) -> bool:
    t = text.strip()
    return t.endswith("?") or bool(QUESTION_WORDS.match(t))


def _is_heading(s: str) -> bool:
    t = s.strip()
    return (3 <= len(t) <= 60 and not t.endswith((".", "?", ",", ";", ":")) and not t[0].isdigit()
            and t[0].isupper() and len(t.split()) <= 7 and not looks_like_question(t))


def _score(pages: list[str], pattern: re.Pattern) -> int:
    score, last = 0, 0
    for _, s in _lines(pages):
        m = pattern.match(s.strip())
        if not m:
            continue
        n, text = int(m.group(1)), m.group(2)
        if looks_like_question(text):
            score += 2 if (n == last + 1 or n == 1) else 1
            last = n
    return score


def pick_style(pages: list[str]) -> str:
    scores = {name: _score(pages, p) for name, p in STYLES.items()}
    scores["question_mark"] = sum(1 for _, s in _lines(pages) if s.strip().endswith("?") and 12 < len(s.strip()) < 220)
    best = max(scores, key=scores.get)
    return best if scores[best] >= 3 else "none"


def parse(pages: list[str]) -> tuple[str, list[Item]]:
    style = pick_style(pages)
    if style == "none":
        return style, []
    pattern = STYLES.get(style)
    items: list[Item] = []
    cur: Item | None = None
    heading: str | None = None
    difficulty: str | None = None
    last_q = 0
    prev_line = ""

    for page, s in _lines(pages):
        t = s.strip()
        if not t:
            prev_line = ""
            if cur is not None:
                cur.body.append("")
            continue
        dm = DIFF_HEADING.match(t)
        if dm and len(t) < 50:
            difficulty = DIFFICULTY[dm.group(1).lower()]
            continue
        start: tuple[int | None, str] | None = None
        if pattern is not None:
            m = pattern.match(t)
            if m:
                n, text = int(m.group(1)), m.group(2).strip()
                after_colon = prev_line.endswith(":")
                continues = n == last_q + 1 and last_q >= 2 and not text.endswith((".", ";", ","))
                if style == "q_numbered" or (not after_colon and (looks_like_question(text) or continues)):
                    start = (n, text)
        elif t.endswith("?") and 12 < len(t) < 220 and not ANSWER_LABEL.match(t):
            start = (None, t)

        if start is not None:
            if cur is not None:
                items.append(cur)
            n, text = start
            text = QUESTION_LABEL.sub("", text, count=1).strip()
            cur = Item(page=page, number=n, question=text, heading=heading, difficulty=difficulty)
            last_q = n if n is not None else last_q
        elif cur is not None:
            # A question wrapped onto the next line, before any answer text.
            if not any(b.strip() for b in cur.body) and not cur.question.endswith("?") and t.endswith("?") and len(t) < 120:
                cur.question += " " + t
            else:
                cur.body.append(s)
        elif _is_heading(t):
            heading = t
        if _is_heading(t) and cur is not None and start is None and len(cur.body) > 2:
            heading = t
        prev_line = t
    if cur is not None:
        items.append(cur)
    return style, [it for it in items if len(it.question) >= 6]

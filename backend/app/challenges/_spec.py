"""Compact helper for defining many function challenges: `P(...)` builds a FunctionChallenge in the classic
category. The first two cases are shown to learners as examples; the rest stay hidden."""
from .catalog import Case, FunctionChallenge

XP = {"Beginner": 15, "Intermediate": 30, "Advanced": 50}


def P(slug: str, title: str, difficulty: str, summary: str, statement: str, signature: str, returns: str,
      cases: list, py: str, java: str, unordered: bool = False, xp: int | None = None) -> FunctionChallenge:
    """`signature` is "python_name/javaName(arg: type, ...)"; cases are argument lists."""
    names, _, args = signature.partition("(")
    fn, _, jm = names.partition("/")
    params = []
    for part in filter(None, (a.strip() for a in args.rstrip(")").split(";"))):
        name, _, typ = part.partition(":")
        params.append({"name": name.strip(), "type": typ.strip()})
    return FunctionChallenge(
        slug=slug, title=title, difficulty=difficulty, xp=xp or XP[difficulty], summary=summary, statement=statement,
        function=fn, java_method=jm, params=params, returns=returns,
        cases=[Case(list(c), "example" if i < 2 else "", hidden=i >= 2) for i, c in enumerate(cases)],
        solution_py=py, solution_java=java, category="classic", unordered=unordered,
    )

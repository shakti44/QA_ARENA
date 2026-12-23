"""Upsert challenge definitions and their test cases. Expected values come from running our own reference
solutions here (trusted code we wrote, never a learner's)."""
from sqlalchemy import delete, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import Challenge, ChallengeTestCase
from . import ALL, FunctionChallenge, PytestChallenge
from .harness import java_signature, python_signature
from .types import TYPES


def function_spec(c: FunctionChallenge) -> dict:
    return {"function": c.function, "java_method": c.java_method, "params": c.params, "returns": c.returns, "unordered": c.unordered}


def starters(c: FunctionChallenge) -> dict:
    spec = function_spec(c)
    py = f"{python_signature(spec)}\n    # Write your solution here\n    ...\n"
    jt = TYPES[c.returns][1]
    java = f"class Solution {{\n    {java_signature(spec)} {{\n        // Write your solution here\n        return {default_java(jt)};\n    }}\n}}\n"
    return {"python": py, "java": java}


def default_java(t: str) -> str:
    return {"int": "0", "long": "0L", "double": "0.0", "boolean": "false"}.get(t, "null")


def expected_values(c: FunctionChallenge) -> list:
    ns: dict = {}
    exec(compile(c.solution_py, f"<{c.slug} reference>", "exec"), ns)  # noqa: S102  # nosec B102 - built-in reference solutions only; admin-written ones run in the sandbox
    fn = ns[c.function]
    return [fn(*case.args) for case in c.cases]


def rows(c) -> tuple[dict, list[dict]]:
    base = dict(slug=c.slug, title=c.title, category=c.category, difficulty=c.difficulty, summary=c.summary,
                statement=c.statement, xp=c.xp, source_type="original", active=True)
    if isinstance(c, FunctionChallenge):
        expected = expected_values(c)
        cases = [dict(kind="io", hidden=k.hidden, input=k.args, expected=e, note=k.note) for k, e in zip(c.cases, expected)]
        return {**base, "kind": "function", "languages": ["python", "java"], "starter": starters(c), "spec": function_spec(c),
                "executable": True, "not_executable_reason": None, "reference_solution": None}, cases
    if isinstance(c, PytestChallenge):
        cases = [dict(kind="reference", hidden=True, code=c.reference, note="The correct module")]
        cases += [dict(kind="mutant", hidden=True, code=code, note=note) for note, code in c.mutants]
        test_file = {"shoplite": "test_shoplite.py", "browser": f"test_{c.slug.split('-', 1)[1].replace('-', '_')}.py"}.get(
            c.lab or "", f"test_{c.module}.py")
        spec = {"module": c.module, "test_file": test_file, "min_tests": c.min_tests, "mutants": len(c.mutants),
                "lab": c.lab, "allow": c.allow}
        return {**base, "kind": "pytest", "languages": ["python"], "starter": {"python": c.starter}, "spec": spec,
                "executable": True, "not_executable_reason": None, "reference_solution": None}, cases
    return {**base, "kind": "reference", "languages": c.languages, "starter": c.starter, "spec": c.extras,
            "executable": False, "not_executable_reason": c.reason, "reference_solution": c.solution}, []


async def seed_challenges(session: AsyncSession) -> int:
    slugs = []
    for order, c in enumerate(ALL):
        row, cases = rows(c)
        row["sort_order"] = order
        # `active` is the admin's switch: set on first insert, never overwritten by a re-seed
        await session.execute(insert(Challenge).values(**row).on_conflict_do_update(
            index_elements=["slug"], set_={k: v for k, v in row.items() if k != "active"}, where=Challenge.origin == "builtin"))
        for i, case in enumerate(cases):
            values = {"input": None, "expected": None, "code": None, **case, "challenge_slug": c.slug, "ordinal": i}
            await session.execute(insert(ChallengeTestCase).values(**values).on_conflict_do_update(
                constraint="uq_challenge_test_cases_ordinal", set_={k: v for k, v in values.items() if k not in ("challenge_slug", "ordinal")}))
        await session.execute(delete(ChallengeTestCase).where(ChallengeTestCase.challenge_slug == c.slug, ChallengeTestCase.ordinal >= len(cases)))
        slugs.append(c.slug)
    # built-in challenges removed from the code are switched off; admins' custom challenges are left alone
    await session.execute(update(Challenge).where(Challenge.origin == "builtin", Challenge.slug.not_in(slugs)).values(active=False))
    return len(slugs)

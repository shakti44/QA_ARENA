"""Admin panel for labs and challenges: real stats, mission switches that learners' pages respect, and custom
challenges whose expected outputs come from the admin's reference solution run in the sandbox."""
import uuid

import pytest

from app.lab.web.missions import SIGNUP_HUNT

from .test_admin import admin  # noqa: F401 - fixture


@pytest.fixture
def learner(auth):
    return auth(sub=str(uuid.uuid4()), email=f"lab{uuid.uuid4().hex[:6]}@example.com")


async def test_admin_endpoints_need_admin(client, learner):
    for path in ("/admin/labs", "/admin/challenges", f"/admin/labs/missions/{SIGNUP_HUNT.slug}"):
        assert (await client.get(path, headers=learner)).status_code == 403
    assert (await client.get("/admin/labs")).status_code == 401


async def test_overview_counts_real_submissions(client, admin, learner):  # noqa: F811
    before = {m["slug"]: m for m in (await client.get("/admin/labs", headers=admin)).json()["missions"]}[SIGNUP_HUNT.slug]
    # a real submission: reproduce one bug, report it
    base = (await client.post("/lab/web/session", headers=learner)).json()["base"]
    await client.post(f"{base}/signup/", data=dict(name="Grace Hopper", username=f"g{uuid.uuid4().hex[:6]}", email="g@example.com",
                                                   age="17", country="Other", password="Cobol1959x", confirm="Cobol1959x", terms="yes"))
    report = {"title": "Age 17 is accepted", "area": "Registration form", "category": "Validation", "steps": "1. Enter age 17\n2. Submit",
              "expected": "Rejected", "actual": "Account created", "severity": "High", "priority": "P2"}
    r = await client.post(f"/lab/web/missions/{SIGNUP_HUNT.slug}/submit", headers=learner, json={"reports": [report]})
    assert r.status_code == 200
    data = (await client.get("/admin/labs", headers=admin)).json()
    after = {m["slug"]: m for m in data["missions"]}[SIGNUP_HUNT.slug]
    assert after["attempts"] == before["attempts"] + 1
    assert {"api", "mobile"} <= {t["lab"] for t in data["tasks"]}
    d = (await client.get(f"/admin/labs/missions/{SIGNUP_HUNT.slug}", headers=admin)).json()
    age = next(b for b in d["bugs"] if b["key"] == "age_lower")
    assert age["found_by"] >= 1
    assert d["submissions"][0]["reports"][0]["matched_bug"] == "age_lower"


async def test_switching_a_mission_off_hides_it_from_learners(client, admin, learner):  # noqa: F811
    slug = "locators-ios"
    try:
        assert (await client.patch(f"/admin/labs/missions/{slug}", headers=admin, json={"active": False})).json()["active"] is False
        assert slug not in {m["slug"] for m in (await client.get("/lab/mobile/missions")).json()}
        assert (await client.get(f"/lab/mobile/missions/{slug}")).status_code == 404
        r = await client.post(f"/lab/mobile/missions/{slug}/submit", headers=learner, json={"answers": {"search": {"strategy": "id", "value": "x"}}})
        assert r.status_code == 404
    finally:
        await client.patch(f"/admin/labs/missions/{slug}", headers=admin, json={"active": True})
    assert slug in {m["slug"] for m in (await client.get("/lab/mobile/missions")).json()}


def draft(slug, **over):
    d = {
        "slug": slug, "title": "Mask an email address", "difficulty": "Beginner", "xp": 15,
        "summary": "Hide most of an email's local part before logging it.",
        "statement": "Return the email with every character of the local part except the first replaced by `*`.",
        "function": "mask_email", "java_method": "maskEmail", "params": [{"name": "email", "type": "str"}], "returns": "str",
        "cases": [{"args": ["ada@example.com"], "hidden": False, "note": "typical"},
                  {"args": ["a@b.io"], "hidden": True, "note": "one-letter local part"},
                  {"args": ["grace.hopper@navy.mil"], "hidden": True, "note": "dots"}],
        "solution_py": "def mask_email(email: str) -> str:\n    local, domain = email.split('@')\n    return local[0] + '*' * (len(local) - 1) + '@' + domain\n",
        "solution_java": "",
    }
    return {**d, **over}


async def test_custom_challenge_lifecycle(client, admin, learner, execution_service):  # noqa: F811
    slug = f"mask-email-{uuid.uuid4().hex[:6]}"
    p = (await client.post("/admin/challenges/preview", headers=admin, json=draft(slug))).json()
    assert p["ok"] and [c["expected"] for c in p["cases"]] == ["a**@example.com", "a@b.io", "g***********@navy.mil"]
    # a Java reference that disagrees is caught
    bad_java = 'class Solution {\n    public static String maskEmail(String email) { return email; }\n}\n'
    p = (await client.post("/admin/challenges/preview", headers=admin, json=draft(slug, solution_java=bad_java))).json()
    assert not p["ok"] and "disagrees" in p["problems"][0]
    good_java = ('class Solution {\n    public static String maskEmail(String email) {\n        int at = email.indexOf("@");\n'
                 '        return email.charAt(0) + "*".repeat(at - 1) + email.substring(at);\n    }\n}\n')
    r = await client.post("/admin/challenges", headers=admin, json=draft(slug, solution_java=good_java))
    assert r.status_code == 201, r.text
    assert r.json()["active"] is False  # drafts start switched off
    assert (await client.get(f"/challenges/{slug}")).status_code == 404
    await client.patch(f"/admin/challenges/{slug}", headers=admin, json={"active": True})
    detail = (await client.get(f"/challenges/{slug}")).json()
    assert detail["languages"] == ["python", "java"] and len(detail["examples"]) == 1 and detail["hidden_cases"] == 2
    assert "solution" not in str(detail).lower() or detail["reference_solution"] is None
    sub = (await client.post(f"/challenges/{slug}/submit", headers=learner,
                             json={"language": "python", "code": draft(slug)["solution_py"]})).json()
    assert sub["score"] == 100 and sub["xp_awarded"] == 15
    admin_view = (await client.get(f"/admin/challenges/{slug}", headers=admin)).json()
    assert admin_view["editable"] and admin_view["stats"]["solved"] == 1 and admin_view["cases"][1]["expected"] == "a@b.io"
    # learners have submitted: deleting is refused, switching off works
    assert (await client.delete(f"/admin/challenges/{slug}", headers=admin)).status_code == 409
    await client.patch(f"/admin/challenges/{slug}", headers=admin, json={"active": False})


async def test_custom_challenge_validation(client, admin, execution_service):  # noqa: F811
    slug = f"bad-{uuid.uuid4().hex[:6]}"
    p = (await client.post("/admin/challenges/preview", headers=admin, json=draft(slug, cases=[
        {"args": [5], "hidden": False, "note": ""}, {"args": ["x@y.z"], "hidden": False, "note": ""}]))).json()
    assert not p["ok"] and any("should be str" in x for x in p["problems"]) and any("hidden case" in x for x in p["problems"])
    p = (await client.post("/admin/challenges/preview", headers=admin, json=draft(slug, function="class"))).json()
    assert not p["ok"]
    crash = draft(slug, solution_py="def mask_email(email: str) -> str:\n    return email.split('@')[5]\n")
    p = (await client.post("/admin/challenges/preview", headers=admin, json=crash)).json()
    assert not p["ok"] and "failed" in p["problems"][0]
    r = await client.post("/admin/challenges", headers=admin, json=draft("count-log-levels"))
    assert r.status_code == 409  # a built-in slug
    builtin = (await client.get("/admin/challenges/count-log-levels", headers=admin)).json()
    assert builtin["editable"] is False and "cases" not in builtin
    assert (await client.put("/admin/challenges/count-log-levels", headers=admin, json=draft("count-log-levels"))).status_code == 409


async def test_unused_custom_challenge_can_be_deleted(client, admin, execution_service):  # noqa: F811
    slug = f"tmp-{uuid.uuid4().hex[:6]}"
    assert (await client.post("/admin/challenges", headers=admin, json=draft(slug))).status_code == 201
    assert (await client.delete(f"/admin/challenges/{slug}", headers=admin)).status_code == 204
    assert (await client.get(f"/admin/challenges/{slug}", headers=admin)).status_code == 404

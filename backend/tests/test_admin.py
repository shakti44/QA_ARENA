import uuid

import pytest
from sqlalchemy.dialects.postgresql import insert

from app.db import SessionLocal
from app.models import AdminUser

from .pdfmaker import make_pdf

PAGES = [
    ["Selenium Interview Questions", "",
     "1. What is an implicit wait in Selenium WebDriver?",
     "An implicit wait tells the driver to poll the page for a set time when finding an element before failing.",
     "2. Explain the difference between findElement and findElements?",
     "findElement returns the first match and throws when nothing matches; findElements returns a list:",
     "1. empty when nothing matches", "2. never throws for a missing element",
     "3. What is a stale element reference exception?",
     "It is thrown when an element found earlier is no longer attached to the page."],
    ["API Questions", "",
     "4. Which HTTP status code means the resource was created?",
     "201 Created is returned when a POST creates a new resource on the server successfully.",
     "5. What is an implicit wait in Selenium WebDriver?",
     "Same question again, a duplicate that review should catch."],
]
SOURCE_ANSWER = "An implicit wait tells the driver to poll the page for a set time when finding an element before failing."


@pytest.fixture
async def admin(auth, client):
    headers = auth(sub=str(uuid.uuid4()), email=f"admin{uuid.uuid4().hex[:5]}@example.com")
    await client.get("/me", headers=headers)  # creates the user
    me = (await client.get("/me", headers=headers)).json()
    assert me["is_admin"] is False
    async with SessionLocal() as s:
        from sqlalchemy import select
        from app.models import UserProfile
        uid = await s.scalar(select(UserProfile.user_id).where(UserProfile.username == me["username"]))
        await s.execute(insert(AdminUser).values(user_id=uid, role="admin"))
        await s.commit()
    return headers


@pytest.fixture
async def document(client, admin):
    pdf = make_pdf(PAGES) + uuid.uuid4().hex.encode()  # unique bytes, so each test gets its own document
    r = await client.post("/admin/documents", headers=admin, files={"file": ("selenium-and-api.pdf", pdf, "application/pdf")})
    assert r.status_code == 202, r.text
    doc_id = r.json()["document"]["id"]
    docs = {d["id"]: d for d in (await client.get("/admin/documents", headers=admin)).json()}
    assert docs[doc_id]["status"] == "done", docs[doc_id]
    return doc_id


async def items_of(client, admin, doc_id, **params):
    r = await client.get("/admin/items", headers=admin, params={"document": doc_id, "status": "all", **params})
    return r.json()["items"]


async def test_admin_only(client, auth):
    user = auth(sub=str(uuid.uuid4()), email="learner@example.com")
    assert (await client.get("/admin/summary", headers=user)).status_code == 403
    assert (await client.get("/admin/items", headers=user)).status_code == 403
    assert (await client.get("/me", headers=user)).json()["is_admin"] is False


async def test_upload_extracts_questions_with_pages(client, admin, document):
    items = await items_of(client, admin, document)
    assert [i["question"] for i in items] == [
        "What is an implicit wait in Selenium WebDriver?",
        "Explain the difference between findElement and findElements?",
        "What is a stale element reference exception?",
        "Which HTTP status code means the resource was created?",
        "What is an implicit wait in Selenium WebDriver?",
    ]
    assert [i["page"] for i in items] == [1, 1, 1, 2, 2]
    assert items[0]["category"] == "selenium" and items[3]["category"] == "api-testing"
    assert "exact_duplicate" in items[4]["flags"]
    detail = (await client.get(f"/admin/items/{items[1]['id']}", headers=admin)).json()
    assert "1. empty when nothing matches" in detail["extracted_answer"]  # nested list stays in the answer
    dup = (await client.get(f"/admin/items/{items[4]['id']}", headers=admin)).json()["duplicate_of"]
    assert dup["id"] == items[0]["id"] and dup["page"] == 1


async def test_upload_validation(client, admin, document):
    r = await client.post("/admin/documents", headers=admin, files={"file": ("notes.pdf", b"hello", "application/pdf")})
    assert r.status_code == 422
    r = await client.post("/admin/documents", headers=admin, files={"file": ("notes.txt", b"%PDF-1.4", "text/plain")})
    assert r.status_code == 422


async def test_same_file_twice_is_not_imported_twice(client, admin):
    pdf = make_pdf(PAGES) + b"same-bytes"
    first = await client.post("/admin/documents", headers=admin, files={"file": ("a.pdf", pdf, "application/pdf")})
    second = await client.post("/admin/documents", headers=admin, files={"file": ("b.pdf", pdf, "application/pdf")})
    assert first.json()["duplicate"] is False and second.json()["duplicate"] is True
    assert second.json()["document"]["id"] == first.json()["document"]["id"]


async def test_review_and_publish_flow(client, admin, document, auth):
    item = (await items_of(client, admin, document))[0]
    url = f"/admin/items/{item['id']}"
    assert (await client.post(f"{url}/decision", headers=admin, json={"action": "approve"})).status_code == 422  # no difficulty
    r = await client.patch(url, headers=admin, json={"difficulty": "Beginner", "topic": "Waits", "edited_answer": "Polls for elements."})
    assert r.json()["difficulty"] == "Beginner" and r.json()["extracted_answer"] == SOURCE_ANSWER  # original kept
    good = {"prompt": "A test fails because a button renders late. Which setting makes every element lookup retry for a while?",
            "options": ["Implicit wait", "Page load strategy", "Headless mode", "Thread.sleep in setUp"], "answer": 0,
            "explanation": "An implicit wait applies to each lookup: the driver keeps trying until the element shows up or the time runs out.",
            "topic": "Waits", "difficulty": "Beginner", "learn": "selenium-webdriver/implicit-explicit-and-fluent-waits"}
    assert (await client.post(f"{url}/publish", headers=admin, json=good)).status_code == 409  # not approved yet
    assert (await client.post(f"{url}/decision", headers=admin, json={"action": "approve"})).json()["status"] == "approved"

    copied = {**good, "explanation": SOURCE_ANSWER}
    r = await client.post(f"{url}/publish", headers=admin, json=copied)
    assert r.status_code == 422 and "own words" in r.json()["detail"]
    bad_lesson = {**good, "learn": "selenium-webdriver/no-such-lesson"}
    assert (await client.post(f"{url}/publish", headers=admin, json=bad_lesson)).status_code == 422
    bad_answer = {**good, "answer": 7}
    assert (await client.post(f"{url}/publish", headers=admin, json=bad_answer)).status_code == 422

    r = await client.post(f"{url}/publish", headers=admin, json=good)
    assert r.status_code == 201, r.text
    qid = r.json()["question_id"]
    assert (await client.post(f"{url}/publish", headers=admin, json=good)).status_code == 409
    published = {q["id"]: q for q in (await client.get("/questions/published")).json()}
    pq = published[qid]
    assert sorted(pq["options"]) == sorted(good["options"]) and pq["learn"] == good["learn"]
    assert pq["options"][pq["answer"]] == "Implicit wait"  # the right option survives the shuffle
    assert "page" not in pq and "document" not in pq  # no source details for learners

    learner = auth(sub=str(uuid.uuid4()), email="learner2@example.com")
    assert (await client.post(f"/me/answers/{qid}", headers=learner, json={"choice": pq["answer"]})).json()["correct"] is True

    await client.post(f"{url}/unpublish", headers=admin)
    assert qid not in {q["id"] for q in (await client.get("/questions/published")).json()}
    assert (await client.post(f"{url}/publish", headers=admin, json=good)).status_code == 201  # can publish again


async def test_bulk_reject_and_filters(client, admin, document):
    items = await items_of(client, admin, document)
    dup = [i["id"] for i in items if "exact_duplicate" in i["flags"]]
    assert (await client.post("/admin/items/bulk", headers=admin, json={"ids": dup, "action": "reject", "note": "duplicate"})).json() == {"changed": len(dup)}
    assert dup  # at least the in-document repeat; earlier test uploads make the rest duplicates too
    rejected = await items_of(client, admin, document, status="rejected")
    assert [i["id"] for i in rejected] == dup
    assert (await client.post("/admin/items/bulk", headers=admin, json={"ids": dup, "action": "approve"})).status_code == 422
    selenium = await items_of(client, admin, document, category="selenium")
    assert all(i["category"] == "selenium" for i in selenium) and selenium
    summary = (await client.get("/admin/summary", headers=admin)).json()
    assert summary["items"]["rejected"] >= 1


async def test_published_options_are_shuffled(client, admin):
    positions = set()
    for n in range(6):
        pdf = make_pdf(PAGES) + uuid.uuid4().hex.encode()
        doc = (await client.post("/admin/documents", headers=admin, files={"file": (f"s{n}.pdf", pdf, "application/pdf")})).json()["document"]["id"]
        item = (await items_of(client, admin, doc))[0]
        url = f"/admin/items/{item['id']}"
        await client.patch(url, headers=admin, json={"difficulty": "Beginner"})
        await client.post(f"{url}/decision", headers=admin, json={"action": "approve"})
        body = {"prompt": f"Which wait applies to every element lookup in the session? ({n})", "options": ["Implicit", "Explicit", "Fluent", "None"],
                "answer": 0, "explanation": "Set once on the driver, the implicit timeout is used by each find call that follows.",
                "topic": "Waits", "difficulty": "Beginner"}
        qid = (await client.post(f"{url}/publish", headers=admin, json=body)).json()["question_id"]
        q = {x["id"]: x for x in (await client.get("/questions/published")).json()}[qid]
        assert q["options"][q["answer"]] == "Implicit"
        positions.add(q["answer"])
    assert len(positions) > 1

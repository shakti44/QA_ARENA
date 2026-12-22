"""API bug hunt: every planted ShopLite v2 bug shows itself through the lab's send endpoint and can be reported;
nothing is matched before it's reproduced; the v1 practice API stays correct; bug keys never reach the learner."""
import json
import uuid

import pytest

from app.lab.api_hunt import API_HUNT
from app.lab.buggy_api import BASE_URL

V2 = BASE_URL


@pytest.fixture
def learner(auth):
    return auth(sub=str(uuid.uuid4()), email=f"hunt-{uuid.uuid4().hex[:6]}@example.com")


class Lab:
    def __init__(self, client, headers):
        self.client, self.headers = client, headers

    async def send(self, method, url, body=None, token=None):
        hs = [{"key": "Content-Type", "value": "application/json"}]
        if token:
            hs.append({"key": "Authorization", "value": f"Bearer {token}"})
        r = await self.client.post("/lab/api/send", headers=self.headers,
                                   json={"method": method, "url": url, "headers": hs, "body": json.dumps(body) if body is not None else ""})
        assert r.status_code == 200, r.text
        return r.json()

    async def login(self, user, password, base=V2):
        return (await self.send("POST", f"{base}/auth/login", {"username": user, "password": password}))["json_body"]["token"]


def reports(bugs):
    return [{"title": f"Bug: {b.title}", "area": b.areas[0], "category": b.categories[0], "steps": "1. Send the request\n2. Read the response",
             "expected": "It follows the contract", "actual": "It does something else", "severity": b.severity, "priority": "P2"} for b in bugs]


async def submit(client, headers, bugs):
    r = await client.post(f"/lab/api/missions/{API_HUNT.slug}/submit", headers=headers, json={"reports": reports(bugs)})
    assert r.status_code == 200, r.text
    return r.json()


async def reproduce_everything(lab: Lab):
    admin = await lab.login("admin", "Admin-Pass-1")
    ada = await lab.login("ada", "Correct-Horse-1")
    grace = await lab.login("grace", "Compiler-Queen-2")
    first = (await lab.send("GET", f"{V2}/products?limit=3"))["json_body"]["items"]
    second = (await lab.send("GET", f"{V2}/products?limit=3&offset=3"))["json_body"]["items"]
    assert [p["id"] for p in first] == [1, 2, 3] and [p["id"] for p in second] == [5, 6, 7]  # 4 was skipped
    desc = (await lab.send("GET", f"{V2}/products?sort=-price&limit=8"))["json_body"]["items"]
    assert [p["price"] for p in desc] == sorted(p["price"] for p in desc)
    r = await lab.send("GET", f"{V2}/products/999")
    assert r["status"] == 500 and "trace" in r["json_body"]
    r = await lab.send("POST", f"{V2}/products", {"name": "Free lunch", "price": -1, "category": "books", "stock": 1}, admin)
    assert r["status"] == 200 and "Location" not in r["headers"]
    assert (await lab.send("DELETE", f"{V2}/products/2", token=ada))["status"] == 204
    listed = (await lab.send("GET", f"{V2}/products?limit=3"))["json_body"]["items"]
    assert 2 in [p["id"] for p in listed]
    order = (await lab.send("POST", f"{V2}/orders", {"items": [{"product_id": 3, "quantity": 1}, {"product_id": 7, "quantity": 2}],
                                                      "coupon": "WELCOME10"}, ada))["json_body"]
    assert order["discount"] == 1.2  # 10% of the first line only; the contract says 2.10
    assert (await lab.send("GET", f"{V2}/orders/{order['id']}", token=grace))["status"] == 200


async def test_every_planted_bug_can_be_reproduced_and_reported(client, learner):
    await reproduce_everything(Lab(client, learner))
    body = await submit(client, learner, API_HUNT.bugs)
    assert body["found"] == len(API_HUNT.bugs) and body["score"] == 100, [x for x in body["reports"] if not x["matched"]]
    assert body["xp_awarded"] == API_HUNT.xp
    stats = (await client.get("/me/stats", headers=learner)).json()
    assert {"slug": "api", "name": "API testing", "xp": API_HUNT.xp} in stats["categories"]


async def test_reports_need_a_reproduced_bug(client, learner):
    lab = Lab(client, learner)
    await lab.send("GET", f"{V2}/products/999")  # only this one
    body = await submit(client, learner, API_HUNT.bugs)
    assert body["found"] == 1 and body["score"] < 50


async def test_reset_forgets_reproduced_bugs(client, learner):
    lab = Lab(client, learner)
    await lab.send("GET", f"{V2}/products/999")
    assert (await client.post("/lab/api/reset", headers=learner)).status_code == 204
    body = await submit(client, learner, [b for b in API_HUNT.bugs if b.key == "missing_product_500"])
    assert body["found"] == 0


async def test_v1_keeps_the_contract(client, learner):
    """The same requests against the practice API behave correctly, so the hunt is about v2 only."""
    lab = Lab(client, learner)
    from app.lab.practice_api import BASE_URL as V1
    ada = await lab.login("ada", "Correct-Horse-1", V1)
    grace = await lab.login("grace", "Compiler-Queen-2", V1)
    second = (await lab.send("GET", f"{V1}/products?limit=3&offset=3"))["json_body"]["items"]
    assert [p["id"] for p in second] == [4, 5, 6]
    assert (await lab.send("GET", f"{V1}/products/999"))["status"] == 404
    assert (await lab.send("DELETE", f"{V1}/products/2", token=ada))["status"] == 403
    order = (await lab.send("POST", f"{V1}/orders", {"items": [{"product_id": 3, "quantity": 1}, {"product_id": 7, "quantity": 2}],
                                                      "coupon": "WELCOME10"}, ada))["json_body"]
    assert order["discount"] == 2.1
    assert (await lab.send("GET", f"{V1}/orders/{order['id']}", token=grace))["status"] == 404


async def test_mission_page_hides_planted_bugs(client):
    d = (await client.get(f"/lab/api/missions/{API_HUNT.slug}")).json()
    assert d["bug_count"] == len(API_HUNT.bugs) and d["base_url"] == V2 and d["areas"][0] == "Login"
    text = json.dumps(d)
    assert all(b.key not in text and b.title not in text for b in API_HUNT.bugs)


async def test_submitting_needs_sign_in(client):
    r = await client.post(f"/lab/api/missions/{API_HUNT.slug}/submit", json={"reports": reports(API_HUNT.bugs[:1])})
    assert r.status_code == 401

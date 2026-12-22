"""API Testing Lab: the practice API behaves as documented, the lab only talks to it, tasks are checked against
what was really sent, and Requests automation runs in the sandbox."""
import asyncio
import base64
import uuid

import pytest

from app.lab.practice_api import PracticeAPI
from app.lab.tasks import TASKS


@pytest.fixture
def learner(auth):
    return auth(sub=str(uuid.uuid4()), email=f"lab{uuid.uuid4().hex[:6]}@example.com")


@pytest.fixture
def anon():
    return {"X-Lab-Workspace": str(uuid.uuid4())}


async def send(client, headers, method, url, body=None, extra=None):
    hs = [{"key": k, "value": v} for k, v in (extra or {}).items()]
    if body is not None:
        hs.append({"key": "Content-Type", "value": "application/json"})
    import json as _json
    r = await client.post("/lab/api/send", headers=headers, json={"method": method, "url": url, "headers": hs,
                                                                  "body": None if body is None else _json.dumps(body)})
    assert r.status_code == 200, r.text
    return r.json()


async def login(client, headers, user="ada", pw="Correct-Horse-1"):
    return (await send(client, headers, "POST", "/auth/login", {"username": user, "password": pw}))["json_body"]["token"]


async def test_info_lists_endpoints(client):
    info = (await client.get("/lab/api/info")).json()
    assert info["base_url"] == "https://api.qa-arena.test" and len(info["endpoints"]) >= 15


async def test_only_the_practice_api_is_reachable(client, anon):
    for url in ["http://169.254.169.254/latest/meta-data", "https://example.com/products", "http://localhost:8000/me",
                "https://api.qa-arena.test.evil.com/x", "https://user@api.qa-arena.test/products", "file:///etc/passwd"]:
        r = await client.post("/lab/api/send", headers=anon, json={"method": "GET", "url": url})
        assert r.status_code == 422, url


async def test_anonymous_needs_a_workspace_id(client):
    r = await client.post("/lab/api/send", json={"method": "GET", "url": "/products"})
    assert r.status_code == 400


async def test_full_request_cycle(client, anon):
    r = await send(client, anon, "GET", "https://api.qa-arena.test/products?category=books&sort=-price")
    assert r["status"] == 200 and r["reason"] == "OK" and r["time_ms"] >= 0
    assert [p["price"] for p in r["json_body"]["items"]] == [31.5, 24.99] and r["headers"]["Content-Type"] == "application/json"
    token = await login(client, anon, "admin", "Admin-Pass-1")
    bearer = {"Authorization": f"Bearer {token}"}
    created = await send(client, anon, "POST", "/products", {"name": "Lab Lamp", "price": 9.5, "category": "electronics", "stock": 2}, bearer)
    assert created["status"] == 201 and created["headers"]["Location"] == f"/products/{created['json_body']['id']}"
    pid = created["json_body"]["id"]
    assert (await send(client, anon, "PATCH", f"/products/{pid}", {"price": 11.0}, bearer))["json_body"]["price"] == 11.0
    assert (await send(client, anon, "PUT", f"/products/{pid}", {"name": "Lamp"}, bearer))["status"] == 400  # PUT needs every field
    deleted = await send(client, anon, "DELETE", f"/products/{pid}", None, bearer)
    assert deleted["status"] == 204 and deleted["body"] == ""
    assert (await send(client, anon, "GET", f"/products/{pid}"))["status"] == 404
    basic = "Basic " + base64.b64encode(b"admin:Admin-Pass-1").decode()
    assert (await send(client, anon, "GET", "/admin/stats", None, {"Authorization": basic}))["status"] == 200
    assert (await send(client, anon, "GET", "/reports/sales", None, {"X-API-Key": "lab-key-123"}))["status"] == 200
    assert (await send(client, anon, "HEAD", "/products"))["body"] == ""


async def test_workspaces_are_private(client):
    a, b = {"X-Lab-Workspace": str(uuid.uuid4())}, {"X-Lab-Workspace": str(uuid.uuid4())}
    token = await login(client, a, "admin", "Admin-Pass-1")
    await send(client, a, "DELETE", "/products/1", None, {"Authorization": f"Bearer {token}"})
    assert (await send(client, a, "GET", "/products/1"))["status"] == 404
    assert (await send(client, b, "GET", "/products/1"))["status"] == 200
    await client.post("/lab/api/reset", headers=a)
    assert (await send(client, a, "GET", "/products/1"))["status"] == 200


async def test_tasks_are_checked_against_real_requests(client, learner):
    r = (await client.post("/lab/api/tasks/authorization/check", headers=learner)).json()
    assert r["passed"] is False
    admin = await login(client, learner, "admin", "Admin-Pass-1")
    await send(client, learner, "DELETE", "/products/1", None, {"Authorization": f"Bearer {admin}"})  # 204: wrong user
    assert (await client.post("/lab/api/tasks/authorization/check", headers=learner)).json()["passed"] is False
    ada = await login(client, learner)
    assert (await send(client, learner, "DELETE", "/products/2", None, {"Authorization": f"Bearer {ada}"}))["status"] == 403
    done = (await client.post("/lab/api/tasks/authorization/check", headers=learner)).json()
    assert done == {"passed": True, "xp_awarded": 15, "message": "Done!"}
    again = (await client.post("/lab/api/tasks/authorization/check", headers=learner)).json()
    assert again["passed"] and again["xp_awarded"] == 0
    listing = (await client.get("/lab/api/tasks", headers=learner)).json()
    assert [t["slug"] for t in listing if t["done"]] == ["authorization"] and len(listing) == len(TASKS)


async def test_anonymous_tasks_pass_without_xp(client, anon):
    await send(client, anon, "GET", "/products")
    r = (await client.post("/lab/api/tasks/first-request/check", headers=anon)).json()
    assert r["passed"] and r["xp_awarded"] == 0 and "Sign in" in r["message"]


def test_every_task_can_be_completed():
    """Replays a scripted session against ShopLite and checks every task's checker accepts it."""
    import json
    from app.lab.workspaces import Workspace
    from app.routers.lab import _identity

    ws = Workspace()

    def call(method, path, query=None, headers=None, body=None):
        h = dict(headers or {})
        raw = b""
        if body is not None:
            h["Content-Type"] = "application/json"
            raw = json.dumps(body).encode()
        identity = _identity(ws, {k.lower(): v for k, v in h.items()})
        status, _, data = ws.api.handle(method, path, {k: [v] for k, v in (query or {}).items()}, h, raw)
        resp = json.loads(data) if data else None
        ws.log.append({"method": method, "path": path, "query": query or {}, "status": status, "auth": identity,
                       "request": body, "response": resp})
        return resp

    call("GET", "/products")
    call("GET", "/products", {"category": "books", "sort": "-price"})
    call("GET", "/products/9999")
    ada = {"Authorization": "Bearer " + call("POST", "/auth/login", body={"username": "ada", "password": "Correct-Horse-1"})["token"]}
    admin = {"Authorization": "Bearer " + call("POST", "/auth/login", body={"username": "admin", "password": "Admin-Pass-1"})["token"]}
    call("GET", "/me", headers=ada)
    call("POST", "/products", headers=admin, body={"name": "QA Arena Mug", "price": 12.5, "category": "kitchen", "stock": 20})
    call("POST", "/products", headers=admin, body={"name": "Bad", "price": -5, "category": "kitchen", "stock": 1})
    call("PATCH", "/products/3", headers=admin, body={"price": 19.99})
    call("DELETE", "/products/1", headers=ada)
    call("GET", "/reports/sales", headers={"X-API-Key": "lab-key-123"})
    call("GET", "/admin/stats", headers={"Authorization": "Basic " + base64.b64encode(b"admin:Admin-Pass-1").decode()})
    call("POST", "/orders", headers=ada, body={"items": [{"product_id": 3, "quantity": 2}]})
    call("GET", "/products/3")
    assert [t.slug for t in TASKS if not t.check(ws)] == []


def test_practice_api_basics():
    api = PracticeAPI()
    status, headers, _ = api.handle("PUT", "/health", {}, {}, b"")
    assert status == 405 and headers["Allow"] == "GET"
    assert api.handle("POST", "/auth/login", {}, {"Content-Type": "text/plain"}, b"x")[0] == 415
    assert api.handle("POST", "/auth/login", {}, {"Content-Type": "application/json"}, b"{bad")[0] == 400


@pytest.mark.usefixtures("execution_service")
async def test_requests_automation_runs_in_the_sandbox(client, learner):
    code = '''import requests

def test_books(base_url):
    r = requests.get(f"{base_url}/products", params={"category": "books"})
    assert r.status_code == 200
    assert r.json()["total"] == 2
    assert r.elapsed.total_seconds() < 1

def test_fails_on_purpose(base_url):
    assert requests.get(f"{base_url}/products/1").json()["name"] == "Wrong"
'''
    r = (await client.post("/lab/api/automation/run", headers=learner, json={"code": code})).json()
    assert r["status"] == "failed" and r["passed"] == 1 and r["failed"] == 1, r
    assert "Testing Without Tears" in r["output"]
    blocked = (await client.post("/lab/api/automation/run", headers=learner, json={"code": "import socket\ndef test_x():\n    pass\n"})).json()
    assert blocked["status"] == "invalid" and "socket" in blocked["message"]
    no_net = '''import requests, pytest

def test_real_network_is_blocked():
    with pytest.raises(requests.exceptions.ConnectionError, match="no internet access"):
        requests.get("https://example.com", timeout=3)
    with pytest.raises(requests.exceptions.ConnectionError, match="no internet access"):
        requests.get("http://169.254.169.254/latest/meta-data")
'''
    r = (await client.post("/lab/api/automation/run", headers=learner, json={"code": no_net})).json()
    assert r["status"] == "passed", r["output"]


async def test_browser_preflight_allows_the_workspace_header(client):
    from app.config import get_settings
    origin = get_settings().cors_origins[0]
    r = await client.options("/lab/api/send", headers={"Origin": origin, "Access-Control-Request-Method": "POST",
                                                       "Access-Control-Request-Headers": "x-lab-workspace,content-type"})
    assert r.status_code == 200


async def test_public_api_hosts_are_allow_listed(client):
    """Anything that isn't the practice API or an allow-listed public API is refused before any network call."""
    h = {"X-Lab-Workspace": "8d0b3b8e-3d55-4c43-9a40-0d6b2b4a1d10"}
    for url in ["https://example.com/", "http://reqres.in/api/users", "https://reqres.in:8443/api/users",
                "https://169.254.169.254/latest/meta-data/", "https://localhost:8000/health", "https://127.0.0.1/"]:
        r = await client.post("/lab/api/send", json={"method": "GET", "url": url}, headers=h)
        assert r.status_code == 422, url


async def test_public_api_resolving_to_private_address_is_refused(monkeypatch):
    import httpx
    from app.lab import public_apis

    async def fake_lookup(host, port, type):  # noqa: A002
        return [(None, None, None, "", ("10.0.0.5", 443))]
    loop = asyncio.get_running_loop()
    monkeypatch.setattr(loop, "getaddrinfo", fake_lookup)
    with pytest.raises(public_apis.Refused, match="non-public"):
        await public_apis.call("GET", httpx.URL("https://reqres.in/api/users"), {}, b"")

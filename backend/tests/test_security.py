"""Security checks across the whole API: every private route needs sign-in, every admin route needs an admin,
safe headers on every response, and the API lab can't be turned against internal addresses."""
import socket

import httpx
import pytest
from app.config import Settings
from app.lab import public_apis
from app.main import app

ROUTES = [(m.upper(), path) for path, ops in app.openapi()["paths"].items() for m in ops]
assert len(ROUTES) > 60


def _fill(path: str) -> str:
    return (path.replace("{path:path}", "x").replace("{token}", "t").replace("{slug}", "s").replace("{username}", "u")
            .replace("{qid}", "q").replace("{track}", "t").replace("{lesson}", "l").replace("{doc_id}", "1")
            .replace("{item_id}", "1").replace("{platform}", "android").replace("{name}", "n").replace("{app}", "a"))


def _private(path: str) -> bool:
    return path.startswith(("/me", "/admin")) or path.endswith(("/run", "/submit", "/mine"))


@pytest.mark.parametrize("method,path", [r for r in ROUTES if _private(r[1])])
async def test_private_routes_need_sign_in(client, method, path):
    r = await client.request(method, _fill(path), json={})
    assert r.status_code == 401, (method, path, r.status_code)


@pytest.mark.parametrize("method,path", [r for r in ROUTES if r[1].startswith("/admin")])
async def test_admin_routes_refuse_learners(client, auth, method, path):
    r = await client.request(method, _fill(path), json={}, headers=auth())
    assert r.status_code == 403, (method, path, r.status_code)


async def test_api_responses_carry_safe_headers(client):
    r = await client.get("/health")
    assert r.headers["x-content-type-options"] == "nosniff"
    assert r.headers["x-frame-options"] == "DENY"
    assert "frame-ancestors 'none'" in r.headers["content-security-policy"]


async def test_lab_pages_keep_their_own_frame_policy(client):
    s = (await client.post("/lab/web/session", headers={"X-Lab-Workspace": "00000000-0000-4000-8000-000000000001"})).json()
    r = await client.get(f"{s['base']}/shop/")
    assert r.status_code == 200
    assert "x-frame-options" not in r.headers  # the site frames these pages
    assert "frame-ancestors http://localhost:3000" in r.headers["content-security-policy"]
    assert "default-src 'none'" in r.headers["content-security-policy"]


async def test_unknown_profile_and_odd_input_are_404_not_errors(client):
    for name in ("nobody_here", "x' or '1'='1", "%00", "a" * 300):
        for suffix in ("", "/progress"):
            r = await client.get(f"/profiles/{name}{suffix}")
            assert r.status_code in (400, 404), (name, suffix, r.status_code)


async def test_nul_bytes_in_bodies_are_refused_cleanly(client, auth):
    r = await client.patch("/me", headers=auth(), json={"bio": "hello\u0000world"})
    assert r.status_code == 400


async def test_oversized_code_is_refused(client, auth):
    r = await client.post("/lab/mobile/appium/run", headers=auth(), json={"code": "x" * 50_001})
    assert r.status_code == 422


@pytest.mark.parametrize("url", [
    "http://reqres.in/api/users",            # not HTTPS
    "https://reqres.in:8443/api/users",      # odd port
    "https://example.com/",                  # not on the list
    "https://169.254.169.254/latest/meta-data/",
    "https://localhost/", "https://127.0.0.1/", "https://[::1]/",
    "https://reqres.in.evil.example/",
])
async def test_api_lab_refuses_unlisted_targets(client, url):
    r = await client.post("/lab/api/send", headers={"X-Lab-Workspace": "00000000-0000-4000-8000-000000000002"},
                          json={"method": "GET", "url": url, "headers": []})
    assert r.status_code == 422, (url, r.status_code, r.text)


async def test_allow_listed_host_resolving_privately_is_refused(monkeypatch):
    async def fake(*a, **k):
        return [(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("10.0.0.5", 443))]
    loop = __import__("asyncio").get_running_loop()
    monkeypatch.setattr(loop, "getaddrinfo", fake)
    with pytest.raises(public_apis.Refused, match="non-public"):
        await public_apis.call("GET", httpx.URL("https://reqres.in/api/users"), {}, b"")


def test_production_refuses_unsafe_settings():
    bad = Settings(_env_file=None, environment="production", supabase_url="", supabase_jwt_secret="", exec_token="short",
                   cors_origins="*", database_url="postgresql+asyncpg://localhost/qa")
    assert len(bad.problems()) == 4
    good = Settings(_env_file=None, environment="production", supabase_url="https://p.supabase.co", exec_token="k" * 40,
                    cors_origins="https://qa-arena.example", database_url="postgresql+asyncpg://db.internal/qa")
    assert good.problems() == []

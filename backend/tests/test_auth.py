import time

import jwt

from .conftest import SECRET, make_token


async def test_health(client):
    r = await client.get("/health")
    assert r.json() == {"status": "ok", "database": "ok"}


async def test_me_requires_token(client):
    assert (await client.get("/me")).status_code == 401


async def test_first_request_creates_user_and_profile(client, auth):
    r = await client.get("/me", headers=auth(email="Rahul.QA@example.com"))
    assert r.status_code == 200
    body = r.json()
    assert body["username"] == "rahulqa" and body["plan"] == "free" and body["email"] == "Rahul.QA@example.com"


async def test_usernames_stay_unique(client, auth):
    a = (await client.get("/me", headers=auth(email="same@example.com"))).json()["username"]
    b = (await client.get("/me", headers=auth(email="same@example.com"))).json()["username"]
    assert a == "same" and b.startswith("same_") and a != b


async def test_rejects_expired_token(client):
    token = make_token(exp=int(time.time()) - 10)
    assert (await client.get("/me", headers={"Authorization": f"Bearer {token}"})).status_code == 401


async def test_rejects_wrong_signature(client):
    claims = {"sub": "5f0c0d3e-0000-4000-8000-000000000000", "aud": "authenticated", "exp": int(time.time()) + 60}
    token = jwt.encode(claims, "not-the-secret-" + "y" * 32, algorithm="HS256")
    assert (await client.get("/me", headers={"Authorization": f"Bearer {token}"})).status_code == 401


async def test_rejects_wrong_audience(client):
    token = make_token(aud="something-else")
    assert (await client.get("/me", headers={"Authorization": f"Bearer {token}"})).status_code == 401


async def test_rejects_unsigned_token(client):
    claims = {"sub": "5f0c0d3e-0000-4000-8000-000000000000", "aud": "authenticated", "exp": int(time.time()) + 60}
    token = jwt.encode(claims, None, algorithm="none")
    assert (await client.get("/me", headers={"Authorization": f"Bearer {token}"})).status_code == 401


async def test_rejects_anon_role(client):
    token = make_token(role="anon")
    assert (await client.get("/me", headers={"Authorization": f"Bearer {token}"})).status_code == 403


def test_secret_is_long():
    assert len(SECRET) >= 32


async def test_concurrent_first_requests_create_one_user(client, auth):
    import asyncio
    import uuid as _uuid
    headers = auth(sub=str(_uuid.uuid4()), email="racer@example.com")
    responses = await asyncio.gather(*[client.get("/me", headers=headers) for _ in range(6)])
    assert [r.status_code for r in responses] == [200] * 6
    assert len({r.json()["username"] for r in responses}) == 1

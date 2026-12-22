"""Supabase projects created today sign tokens with ES256 keys published at /auth/v1/.well-known/jwks.json."""
import time
import uuid

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec

from app import auth
from app.config import get_settings

KEY = ec.generate_private_key(ec.SECP256R1())
OTHER = ec.generate_private_key(ec.SECP256R1())
ISSUER = "https://example-project.supabase.co/auth/v1"


class FakeJwks:
    def get_signing_key_from_jwt(self, token):
        return type("K", (), {"key": KEY.public_key()})()


@pytest.fixture
def jwks_mode(monkeypatch):
    s = get_settings()
    monkeypatch.setattr(s, "supabase_url", "https://example-project.supabase.co")
    monkeypatch.setattr(s, "supabase_jwt_secret", "")
    monkeypatch.setattr(auth, "_jwks_client", lambda url: FakeJwks())


def es256(key=KEY, **over):
    claims = {"sub": str(uuid.uuid4()), "email": "es@example.com", "aud": "authenticated", "role": "authenticated",
              "iss": ISSUER, "exp": int(time.time()) + 300, **over}
    return {"Authorization": "Bearer " + jwt.encode(claims, key, algorithm="ES256", headers={"kid": "k1"})}


async def test_accepts_es256_from_jwks(client, jwks_mode):
    assert (await client.get("/me", headers=es256())).status_code == 200


async def test_rejects_es256_signed_by_other_key(client, jwks_mode):
    assert (await client.get("/me", headers=es256(key=OTHER))).status_code == 401


async def test_rejects_wrong_issuer(client, jwks_mode):
    assert (await client.get("/me", headers=es256(iss="https://evil.example/auth/v1"))).status_code == 401


async def test_rejects_hs256_when_only_jwks_configured(client, jwks_mode):
    token = jwt.encode({"sub": str(uuid.uuid4()), "aud": "authenticated", "iss": ISSUER, "exp": int(time.time()) + 60},
                       "guessable-" + "z" * 32, algorithm="HS256")
    assert (await client.get("/me", headers={"Authorization": f"Bearer {token}"})).status_code == 401

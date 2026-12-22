"""Supabase Auth integration.

The browser signs in with Supabase and sends `Authorization: Bearer <access token>`. We verify the token's
signature (project JWKS, or the legacy shared secret), audience, issuer and expiry, then map `sub` to a row in
`users`, creating it with a profile on first sight. Passwords never reach this service.
"""
import re
import secrets
import ssl
from functools import lru_cache
from uuid import UUID

import certifi
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import func, select, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from .config import Settings, get_settings
from .db import get_session
from .models import User, UserProfile

bearer = HTTPBearer(auto_error=False)


@lru_cache
def _jwks_client(url: str) -> jwt.PyJWKClient:
    # certifi's CA bundle: some Python builds (e.g. Homebrew's) have no system certificates configured.
    return jwt.PyJWKClient(url, cache_keys=True, ssl_context=ssl.create_default_context(cafile=certifi.where()))


def decode_token(token: str, settings: Settings) -> dict:
    options = {"require": ["exp", "sub"]}
    common = dict(audience=settings.supabase_jwt_audience, options=options)
    if settings.jwt_issuer:
        common["issuer"] = settings.jwt_issuer
    try:
        header = jwt.get_unverified_header(token)
        if header.get("alg") == "HS256":
            if not settings.supabase_jwt_secret:
                raise jwt.InvalidTokenError("HS256 tokens are not accepted (no shared secret configured)")
            return jwt.decode(token, settings.supabase_jwt_secret, algorithms=["HS256"], **common)
        if not settings.supabase_url:
            raise jwt.InvalidTokenError("asymmetric tokens need SUPABASE_URL for the JWKS")
        key = _jwks_client(f"{settings.jwt_issuer}/.well-known/jwks.json").get_signing_key_from_jwt(token)
        return jwt.decode(token, key.key, algorithms=["ES256", "RS256", "EdDSA"], **common)
    except jwt.PyJWTError as exc:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, f"Invalid token: {exc}", headers={"WWW-Authenticate": "Bearer"}) from exc


def _username_base(email: str | None) -> str:
    base = re.sub(r"[^a-z0-9_]", "", (email or "").split("@")[0].lower())[:20]
    return base if len(base) >= 3 else "tester"


async def _unique_username(session: AsyncSession, base: str) -> str:
    candidate = base
    while (await session.execute(select(UserProfile.user_id).where(func.lower(UserProfile.username) == candidate))).first():
        candidate = f"{base}_{secrets.token_hex(2)}"
    return candidate


async def current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    session: AsyncSession = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> User:
    if not settings.auth_configured:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Accounts are not configured on this server yet")
    if creds is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sign in required", headers={"WWW-Authenticate": "Bearer"})
    claims = decode_token(creds.credentials, settings)
    if claims.get("role") not in (None, "authenticated"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not a user token")
    try:
        user_id = UUID(claims["sub"])
    except ValueError as exc:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid subject") from exc

    if await session.get(User, user_id) is None:
        await _create_user(session, user_id, claims)
    await session.execute(update(User).where(User.id == user_id).values(last_seen_at=func.now()))
    await session.commit()
    user = await session.get(User, user_id, populate_existing=True)
    assert user is not None
    return user


async def _create_user(session: AsyncSession, user_id: UUID, claims: dict) -> None:
    """First sight of a Supabase user. Safe when several first requests arrive at once: the user row is inserted
    with ON CONFLICT DO NOTHING, and only the request that created it adds the profile."""
    email = claims.get("email")
    meta = claims.get("user_metadata") or {}
    name = (meta.get("full_name") or meta.get("name") or (email or "QA tester").split("@")[0])[:80]
    created = await session.scalar(
        insert(User).values(id=user_id, email=email).on_conflict_do_nothing(index_elements=["id"]).returning(User.id))
    if created is None:
        await session.rollback()
        return
    base = _username_base(email)
    for attempt in range(5):
        username = await _unique_username(session, base)
        try:
            async with session.begin_nested():
                await session.execute(insert(UserProfile).values(user_id=user_id, username=username, display_name=name))
            break
        except IntegrityError:
            if attempt == 4:
                raise
            base = f"{base[:20]}_{secrets.token_hex(2)}"
    await session.commit()


async def optional_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    session: AsyncSession = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> User | None:
    """The signed-in user, or None for anonymous visitors (a bad token is still an error)."""
    if creds is None or not settings.auth_configured:
        return None
    return await current_user(creds, session, settings)

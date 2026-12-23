from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import DataError, DBAPIError
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .routers import admin, admin_challenges, admin_labs, capstone, certificates, challenges, contests, revision, lab, me, mobilelab, progress, public, sqllab, tools, weblab

settings = get_settings()
if settings.production and (problems := settings.problems()):
    raise RuntimeError("Refusing to start in production:\n- " + "\n- ".join(problems))

docs = {} if not settings.production else {"docs_url": None, "redoc_url": None, "openapi_url": None}
app = FastAPI(title="QA Arena API", version="0.4.0", **docs)


@app.exception_handler(DBAPIError)
async def bad_data(request: Request, exc: DBAPIError):
    """Input PostgreSQL can't store (a NUL byte, say) is the caller's mistake, not a server error."""
    if isinstance(exc, DataError):
        return JSONResponse({"detail": "The request contains characters that can't be stored."}, status_code=400)
    raise exc


@app.middleware("http")
async def security_headers(request: Request, call_next):
    """Safe defaults on every response. Lab pages shown in iframes set their own CSP and keep it."""
    response = await call_next(request)
    h = response.headers
    h.setdefault("X-Content-Type-Options", "nosniff")
    h.setdefault("Referrer-Policy", "no-referrer")
    if "content-security-policy" not in h and request.url.path not in ("/docs", "/redoc", "/docs/oauth2-redirect"):
        h["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        h.setdefault("X-Frame-Options", "DENY")
    if settings.production:
        h.setdefault("Strict-Transport-Security", "max-age=63072000; includeSubDomains")
    return response

app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=False,
                   allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"], allow_headers=["Authorization", "Content-Type", "X-Lab-Workspace"])
app.include_router(public.router)
app.include_router(me.router)
app.include_router(admin.router)
app.include_router(challenges.router)
app.include_router(lab.router)
app.include_router(weblab.router)
app.include_router(mobilelab.router)
app.include_router(sqllab.router)
app.include_router(capstone.router)
app.include_router(revision.router)
app.include_router(contests.router)
app.include_router(certificates.router)
app.include_router(progress.router)
app.include_router(admin_labs.router)
app.include_router(admin_challenges.router)
app.include_router(tools.router)

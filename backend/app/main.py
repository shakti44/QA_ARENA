from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .routers import admin, admin_challenges, admin_labs, challenges, lab, me, mobilelab, progress, public, weblab

settings = get_settings()
app = FastAPI(title="QA Arena API", version="0.3.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=False,
                   allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"], allow_headers=["Authorization", "Content-Type", "X-Lab-Workspace"])
app.include_router(public.router)
app.include_router(me.router)
app.include_router(admin.router)
app.include_router(challenges.router)
app.include_router(lab.router)
app.include_router(weblab.router)
app.include_router(mobilelab.router)
app.include_router(progress.router)
app.include_router(admin_labs.router)
app.include_router(admin_challenges.router)

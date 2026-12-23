"""QA tools that need the server: only the link checker (every other tool runs in the browser)."""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from ..auth import current_user
from ..models import User
from ..tools import links

router = APIRouter(prefix="/me/tools", tags=["tools"])


class LinksIn(BaseModel):
    urls: list[str] = Field(min_length=1, max_length=links.MAX_LINKS)


class PageIn(BaseModel):
    url: str = Field(min_length=8, max_length=2000)


@router.post("/links/check")
async def check_links(body: LinksIn, user: User = Depends(current_user)):
    urls = list(dict.fromkeys(u.strip() for u in body.urls if u.strip()))
    if any(len(u) > 2000 for u in urls):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "A URL is longer than 2000 characters.")
    try:
        links.spend(str(user.id), len(urls))
    except links.Refused as e:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, str(e)) from e
    return {"results": await links.check_all(urls)}


@router.post("/links/page")
async def page_links(body: PageIn, user: User = Depends(current_user)):
    try:
        links.spend(str(user.id), 1)
        return await links.page_links(body.url.strip())
    except links.Refused as e:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, str(e)) from e

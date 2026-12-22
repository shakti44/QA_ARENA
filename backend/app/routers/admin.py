"""Admin area: reference documents, review of extracted items, and publishing original questions from them.

Everything here needs an `admin_users` row. Extracted text (third-party material) is only ever returned by these
endpoints. Publishing creates a new multiple-choice question that must be written in the admin's own words.
"""
import random
import shutil
import tempfile
from datetime import UTC, datetime
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, Query, UploadFile, status
from pydantic import BaseModel, Field, model_validator
from sqlalchemy import and_, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import aliased

from ..auth import current_user
from ..db import SessionLocal, get_session
from ..ingest import classify
from ..ingest.pipeline import STORAGE, process, register
from ..models import AdminUser, Category, ExtractedItem, Lesson, Question, SourceDocument, User

router = APIRouter(prefix="/admin", tags=["admin"])
Difficulty = Literal["Beginner", "Intermediate", "Advanced", "Expert"]
MAX_UPLOAD = 50 * 1024 * 1024


async def require_admin(user: User = Depends(current_user), session: AsyncSession = Depends(get_session)) -> User:
    if await session.get(AdminUser, user.id) is None:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Admins only")
    return user


# ───────────── Overview and documents ─────────────

@router.get("/summary")
async def summary(_: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    by_status = dict((await session.execute(select(ExtractedItem.status, func.count()).group_by(ExtractedItem.status))).all())
    by_category = (await session.execute(
        select(func.coalesce(ExtractedItem.category_slug, ""), ExtractedItem.status, func.count())
        .group_by(ExtractedItem.category_slug, ExtractedItem.status))).all()
    flag = func.unnest(ExtractedItem.flags).label("flag")
    flags = (await session.execute(select(flag, func.count()).where(ExtractedItem.status == "pending").group_by(flag)
                                   .order_by(func.count().desc()))).all()
    cats: dict[str, dict[str, int]] = {}
    for cat, st, n in by_category:
        cats.setdefault(cat, {"pending": 0, "approved": 0, "rejected": 0})[st] = n
    published = await session.scalar(select(func.count()).select_from(Question).where(Question.source_type == "pdf", Question.active))
    docs = dict((await session.execute(select(SourceDocument.status, func.count()).group_by(SourceDocument.status))).all())
    return {"items": {"pending": by_status.get("pending", 0), "approved": by_status.get("approved", 0),
                      "rejected": by_status.get("rejected", 0)},
            "by_category": cats, "pending_flags": dict(flags), "published": published or 0, "documents": docs}


def _doc_out(d: SourceDocument, counts: dict[str, int] | None = None) -> dict:
    return {"id": d.id, "filename": d.filename, "pages": d.pages, "pages_without_text": d.pages_without_text,
            "parser": d.parser, "status": d.status, "error": d.error, "items_found": d.items_found,
            "created_at": d.created_at, "processed_at": d.processed_at, "review": counts or {}}


@router.get("/documents")
async def documents(_: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    docs = (await session.scalars(select(SourceDocument).order_by(SourceDocument.filename))).all()
    rows = (await session.execute(select(ExtractedItem.document_id, ExtractedItem.status, func.count())
                                  .group_by(ExtractedItem.document_id, ExtractedItem.status))).all()
    counts: dict[int, dict[str, int]] = {}
    for doc_id, st, n in rows:
        counts.setdefault(doc_id, {})[st] = n
    return [_doc_out(d, counts.get(d.id)) for d in docs]


async def _process_in_background(doc_id: int) -> None:
    async with SessionLocal() as session:
        await process(session, doc_id)


@router.post("/documents", status_code=status.HTTP_202_ACCEPTED)
async def upload(background: BackgroundTasks, file: UploadFile = File(...), admin: User = Depends(require_admin),
                 session: AsyncSession = Depends(get_session)):
    name = Path(file.filename or "upload.pdf").name[:300]
    if not name.lower().endswith(".pdf"):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Only PDF files can be uploaded")
    uploads = STORAGE / "uploads"
    uploads.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=uploads, suffix=".part", delete=False) as tmp:
        size = 0
        while chunk := await file.read(1 << 20):
            size += len(chunk)
            if size > MAX_UPLOAD:
                tmp.close()
                Path(tmp.name).unlink(missing_ok=True)
                raise HTTPException(status.HTTP_413_CONTENT_TOO_LARGE, "PDFs up to 50 MB")
            tmp.write(chunk)
    tmp_path = Path(tmp.name)
    if tmp_path.read_bytes()[:5] != b"%PDF-":
        tmp_path.unlink(missing_ok=True)
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "That file is not a PDF")
    doc, created = await register(session, tmp_path, filename=name, uploaded_by=admin.id)
    if not created:
        tmp_path.unlink(missing_ok=True)
        return {"document": _doc_out(doc), "duplicate": True}
    final = uploads / f"{doc.sha256}.pdf"
    shutil.move(tmp_path, final)
    doc.storage_path = str(final)
    await session.commit()
    background.add_task(_process_in_background, doc.id)
    return {"document": _doc_out(doc), "duplicate": False}


@router.post("/documents/{doc_id}/reprocess", status_code=status.HTTP_202_ACCEPTED)
async def reprocess(doc_id: int, background: BackgroundTasks, _: User = Depends(require_admin),
                    session: AsyncSession = Depends(get_session)):
    doc = await session.get(SourceDocument, doc_id)
    if doc is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unknown document")
    if doc.status == "processing":
        raise HTTPException(status.HTTP_409_CONFLICT, "Already processing")
    doc.status = "queued"
    await session.commit()
    background.add_task(_process_in_background, doc.id)
    return _doc_out(doc)


# ───────────── Review queue ─────────────

def _item_summary(i: ExtractedItem, filename: str) -> dict:
    return {"id": i.id, "question": i.edited_question or i.question, "status": i.status, "category": i.category_slug,
            "difficulty": i.difficulty, "content_type": i.content_type, "flags": i.flags, "document": filename,
            "page": i.page, "published_question_id": i.published_question_id, "answer_chars": len(i.edited_answer or i.answer)}


@router.get("/items")
async def items(
    status_: Literal["pending", "approved", "rejected", "all"] = Query("pending", alias="status"),
    category: str | None = None, flag: str | None = None, document: int | None = None, q: str | None = None,
    offset: int = Query(0, ge=0), limit: int = Query(50, ge=1, le=200),
    _: User = Depends(require_admin), session: AsyncSession = Depends(get_session),
):
    cond = []
    if status_ != "all":
        cond.append(ExtractedItem.status == status_)
    if category == "none":
        cond.append(ExtractedItem.category_slug.is_(None))
    elif category:
        cond.append(ExtractedItem.category_slug == category)
    if flag == "clean":
        cond.append(func.cardinality(ExtractedItem.flags) == 0)
    elif flag:
        cond.append(ExtractedItem.flags.any(flag))
    if document:
        cond.append(ExtractedItem.document_id == document)
    if q:
        like = f"%{q.strip()}%"
        cond.append(or_(ExtractedItem.question.ilike(like), ExtractedItem.edited_question.ilike(like)))
    where = and_(*cond) if cond else True
    total = await session.scalar(select(func.count()).select_from(ExtractedItem).where(where))
    rows = (await session.execute(select(ExtractedItem, SourceDocument.filename).join(SourceDocument)
                                  .where(where).order_by(ExtractedItem.document_id, ExtractedItem.page, ExtractedItem.id)
                                  .offset(offset).limit(limit))).all()
    return {"total": total, "items": [_item_summary(i, fn) for i, fn in rows]}


async def _item(session: AsyncSession, item_id: int) -> ExtractedItem:
    item = await session.get(ExtractedItem, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unknown item")
    return item


async def _detail(session: AsyncSession, item: ExtractedItem) -> dict:
    doc = await session.get(SourceDocument, item.document_id)
    dup = None
    if item.duplicate_of_id:
        d = aliased(ExtractedItem)
        row = (await session.execute(select(d, SourceDocument.filename).join(SourceDocument, SourceDocument.id == d.document_id)
                                     .where(d.id == item.duplicate_of_id))).first()
        if row:
            dup = {"id": row[0].id, "question": row[0].edited_question or row[0].question, "status": row[0].status,
                   "document": row[1], "page": row[0].page}
    similar = None
    if item.similar_question_id:
        sq = await session.get(Question, item.similar_question_id)
        if sq:
            similar = {"id": sq.id, "prompt": sq.prompt, "category": sq.category_slug}
    return {**_item_summary(item, doc.filename), "extracted_question": item.question, "extracted_answer": item.answer,
            "edited_question": item.edited_question, "edited_answer": item.edited_answer, "topic": item.topic,
            "category_confidence": item.category_confidence, "review_note": item.review_note,
            "reviewed_at": item.reviewed_at, "number": item.number, "duplicate_of": dup, "similar_question": similar}


@router.get("/items/{item_id}")
async def item_detail(item_id: int, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    return await _detail(session, await _item(session, item_id))


class ItemEdit(BaseModel):
    edited_question: str | None = Field(default=None, max_length=2000)
    edited_answer: str | None = Field(default=None, max_length=20000)
    category: str | None = None
    topic: str | None = Field(default=None, max_length=120)
    difficulty: Difficulty | None = None
    review_note: str | None = Field(default=None, max_length=2000)


async def _check_category(session: AsyncSession, slug: str | None) -> None:
    if slug and await session.get(Category, slug) is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Unknown category")


@router.patch("/items/{item_id}")
async def edit_item(item_id: int, body: ItemEdit, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    item = await _item(session, item_id)
    changes = body.model_dump(exclude_unset=True)
    if "category" in changes:
        await _check_category(session, changes["category"])
        item.category_slug = changes.pop("category")
        if "category_uncertain" in item.flags:
            item.flags = [f for f in item.flags if f != "category_uncertain"]
    for k, v in changes.items():
        setattr(item, k, (v.strip() or None) if isinstance(v, str) else v)
    await session.commit()
    return await _detail(session, item)


class Decision(BaseModel):
    action: Literal["approve", "reject", "reset"]
    note: str | None = Field(default=None, max_length=2000)


def _apply(item: ExtractedItem, action: str, admin: User, note: str | None) -> None:
    if action == "approve":
        if not item.category_slug or not item.difficulty:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Set a category and difficulty before approving")
        if not (item.edited_answer or item.answer).strip():
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "An item needs an answer before it can be approved")
    if action == "reset" and item.published_question_id:
        raise HTTPException(status.HTTP_409_CONFLICT, "Unpublish the question first")
    item.status = {"approve": "approved", "reject": "rejected", "reset": "pending"}[action]
    item.reviewed_by = None if action == "reset" else admin.id
    item.reviewed_at = None if action == "reset" else datetime.now(UTC)
    if note is not None:
        item.review_note = note.strip() or None


@router.post("/items/{item_id}/decision")
async def decide(item_id: int, body: Decision, admin: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    item = await _item(session, item_id)
    _apply(item, body.action, admin, body.note)
    await session.commit()
    return await _detail(session, item)


class Bulk(BaseModel):
    ids: list[int] = Field(min_length=1, max_length=500)
    action: Literal["reject", "reset"]  # bulk approval is deliberately not offered: every approval is a human check
    note: str | None = Field(default=None, max_length=2000)


@router.post("/items/bulk")
async def bulk(body: Bulk, admin: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    rows = (await session.scalars(select(ExtractedItem).where(ExtractedItem.id.in_(body.ids)))).all()
    changed = 0
    for item in rows:
        if body.action == "reset" and item.published_question_id:
            continue
        _apply(item, body.action, admin, body.note)
        changed += 1
    await session.commit()
    return {"changed": changed}


# ───────────── Publishing an original question ─────────────

def _longest_shared_run(a: str, b: str) -> int:
    """Length (in words) of the longest run of consecutive words that appears in both texts."""
    wa, wb = classify.normalise(a).split(), classify.normalise(b).split()
    if not wa or not wb:
        return 0
    best, n = 0, 8
    while n <= min(len(wa), len(wb)):
        seen = {tuple(wb[i:i + n]) for i in range(len(wb) - n + 1)}
        if any(tuple(wa[i:i + n]) in seen for i in range(len(wa) - n + 1)):
            best, n = n, n + 1
        else:
            break
    return best


class PublishIn(BaseModel):
    prompt: str = Field(min_length=8, max_length=600)
    code: str | None = Field(default=None, max_length=4000)
    options: list[str] = Field(min_length=2, max_length=5)
    answer: int = Field(ge=0)
    explanation: str = Field(min_length=20, max_length=2000)
    topic: str = Field(min_length=2, max_length=120)
    difficulty: Difficulty
    learn: str | None = Field(default=None, pattern=r"^[a-z0-9-]+/[a-z0-9-]+$")

    @model_validator(mode="after")
    def check(self):
        opts = [o.strip() for o in self.options]
        if any(not o for o in opts) or len({o.lower() for o in opts}) != len(opts):
            raise ValueError("Options must be non-empty and different")
        if self.answer >= len(opts):
            raise ValueError("The answer must be one of the options")
        self.options = opts
        return self


@router.post("/items/{item_id}/publish", status_code=status.HTTP_201_CREATED)
async def publish(item_id: int, body: PublishIn, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    item = await _item(session, item_id)
    if item.status != "approved":
        raise HTTPException(status.HTTP_409_CONFLICT, "Approve the item before publishing a question from it")
    if item.published_question_id:
        raise HTTPException(status.HTTP_409_CONFLICT, "A question has already been published from this item")
    if not item.category_slug:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "The item needs a category")
    source = f"{item.answer}\n{item.edited_answer or ''}"
    written = " ".join([body.explanation, *body.options])
    run = _longest_shared_run(written, source)
    if run >= 8:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT,
                            f"The explanation or options repeat {run} words in a row from the reference text. Write them in your own words.")
    if classify.jaccard(classify.tokens(body.explanation), classify.tokens(item.answer)) > 0.6:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "The explanation is too close to the reference answer. Write it in your own words.")
    if body.learn:
        track, _, lesson = body.learn.partition("/")
        if await session.scalar(select(Lesson.id).where(Lesson.track_slug == track, Lesson.slug == lesson, Lesson.published)) is None:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "That lesson doesn't exist")
    track, _, lesson = (body.learn or "").partition("/")
    # Reviewers usually type the right answer first; shuffle (stable per item) so it isn't always A.
    order = list(range(len(body.options)))
    random.Random(f"ref-{item.id}").shuffle(order)
    options = [body.options[i] for i in order]
    correct = order.index(body.answer)
    values = dict(category_slug=item.category_slug, topic=body.topic.strip(), difficulty=body.difficulty,
                  prompt=body.prompt.strip(), code=(body.code or "").strip() or None, options=options,
                  correct_option=correct, explanation=body.explanation.strip(), learn_track=track or None,
                  learn_lesson=lesson or None, source_type="pdf", active=True)
    q = await session.get(Question, f"ref-{item.id}")  # published before, then unpublished: update it
    if q is None:
        q = Question(id=f"ref-{item.id}", **values)
        session.add(q)
    else:
        for k, v in values.items():
            setattr(q, k, v)
    await session.flush()
    item.published_question_id = q.id
    await session.commit()
    return {"question_id": q.id}


@router.post("/items/{item_id}/unpublish")
async def unpublish(item_id: int, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    item = await _item(session, item_id)
    if item.published_question_id:
        q = await session.get(Question, item.published_question_id)
        if q:
            q.active = False  # kept (answers reference it) but no longer served
        item.published_question_id = None
        await session.commit()
    return await _detail(session, item)


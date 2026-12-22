"""Process a registered SourceDocument into ExtractedItems for review. Safe to re-run: reviewed items are kept."""
import asyncio
from datetime import UTC, datetime
from pathlib import Path

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import ExtractedItem, Question, SourceDocument
from . import classify
from .parse import parse
from .text import extract, sha256_of

STORAGE = Path(__file__).resolve().parents[2] / "storage"
OCR_CACHE = STORAGE / "ocr"


async def register(session: AsyncSession, path: Path, *, filename: str | None = None, uploaded_by=None) -> tuple[SourceDocument, bool]:
    """Return (document, created). A file already registered (same SHA-256) is not added twice."""
    digest = await asyncio.to_thread(sha256_of, path)
    existing = await session.scalar(select(SourceDocument).where(SourceDocument.sha256 == digest))
    if existing:
        return existing, False
    doc = SourceDocument(filename=filename or path.name, sha256=digest, storage_path=str(path.resolve()), uploaded_by=uploaded_by)
    session.add(doc)
    await session.commit()
    return doc, True


async def _indexes(session: AsyncSession, exclude_document: int):
    items = classify.DuplicateIndex(threshold=0.8)
    for item_id, q, e in (await session.execute(
            select(ExtractedItem.id, ExtractedItem.question, ExtractedItem.edited_question)
            .where(ExtractedItem.document_id != exclude_document).order_by(ExtractedItem.id))).all():
        items.add(item_id, e or q)
    bank = classify.DuplicateIndex(threshold=0.6)
    bank_ids: list[str] = []
    for qid, prompt in (await session.execute(select(Question.id, Question.prompt).where(Question.active))).all():
        bank_ids.append(qid)
        bank.add(len(bank_ids) - 1, prompt)
    return items, bank, bank_ids


async def process(session: AsyncSession, doc_id: int, *, ocr: bool = True) -> SourceDocument:
    doc = await session.get(SourceDocument, doc_id)
    assert doc is not None
    doc.status, doc.error = "processing", None
    await session.commit()
    try:
        text = await asyncio.to_thread(extract, Path(doc.storage_path), OCR_CACHE if ocr else None)
        style, found = await asyncio.to_thread(parse, text.pages)

        # Re-processing: drop items nobody has reviewed yet, keep reviewed ones (and skip re-adding them).
        await session.execute(delete(ExtractedItem).where(ExtractedItem.document_id == doc.id, ExtractedItem.status == "pending"))
        kept = set((await session.scalars(select(ExtractedItem.fingerprint).where(ExtractedItem.document_id == doc.id))).all())
        items_index, bank_index, bank_ids = await _indexes(session, doc.id)

        added: list[ExtractedItem] = []
        for it in found:
            fp = classify.fingerprint(it.question)
            if fp in kept:
                continue
            answer = it.answer
            ctype = classify.content_type(it.question, answer, style != "none")
            category, confidence = classify.guess_category(it.question, answer, doc.filename, it.heading)
            flags = classify.quality_flags(it.question, answer, ctype, confidence)
            dup_id, kind = items_index.find(it.question)
            local_dup = None
            if dup_id is None:
                for prev in added:  # duplicates inside this same document
                    if prev.fingerprint == fp:
                        local_dup = prev
                        kind = "exact"
                        break
            if kind:
                flags.append(f"{kind}_duplicate")
            bank_hit, _ = bank_index.find(it.question)
            if bank_hit is not None:
                flags.append("similar_to_published")
            row = ExtractedItem(
                document_id=doc.id, page=it.page, number=it.number, content_type=ctype, question=it.question[:2000],
                answer=answer, fingerprint=fp, category_slug=category, category_confidence=confidence or None,
                topic=(it.heading or None) and it.heading[:120], difficulty=it.difficulty, flags=flags,
                duplicate_of_id=dup_id, similar_question_id=bank_ids[bank_hit] if bank_hit is not None else None)
            if local_dup is not None:
                row._local_dup = local_dup  # resolved after flush
            session.add(row)
            added.append(row)
        await session.flush()
        for row in added:
            if getattr(row, "_local_dup", None) is not None:
                row.duplicate_of_id = row._local_dup.id
        doc.pages, doc.pages_without_text = len(text.pages), text.empty_pages
        doc.parser = style + ("+ocr" if text.ocr_used else "")
        doc.items_found = len(kept) + len(added)
        doc.status, doc.processed_at = "done", datetime.now(UTC)
        await session.commit()
    except Exception as exc:  # recorded on the document for the admin; never raised into a request
        await session.rollback()
        doc = await session.get(SourceDocument, doc_id)
        doc.status, doc.error = "failed", f"{type(exc).__name__}: {exc}"[:2000]
        await session.commit()
    return doc

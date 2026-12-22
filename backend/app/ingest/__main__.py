"""Import reference PDFs for review:  python -m app.ingest <file-or-folder>... [--reprocess] [--no-ocr]

Files are only read (never moved or changed). Already-imported files (same SHA-256) are skipped unless --reprocess.
"""
import argparse
import asyncio
from pathlib import Path

from ..db import SessionLocal
from .pipeline import process, register


async def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("paths", nargs="+", type=Path)
    ap.add_argument("--reprocess", action="store_true")
    ap.add_argument("--no-ocr", action="store_true")
    a = ap.parse_args()
    files = sorted({f for p in a.paths for f in ([p] if p.is_file() else p.glob("*.pdf")) if f.suffix.lower() == ".pdf"})
    async with SessionLocal() as session:
        for f in files:
            doc, created = await register(session, f)
            if not created and not a.reprocess:
                print(f"skip   {f.name} (already imported as #{doc.id})")
                continue
            doc = await process(session, doc.id, ocr=not a.no_ocr)
            print(f"{doc.status:6} {doc.items_found:5} items  {doc.parser or '':18} {f.name}" + (f"  ERROR {doc.error}" if doc.error else ""))


if __name__ == "__main__":
    asyncio.run(main())

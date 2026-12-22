"""Page text from a PDF: the text layer via pypdf, with macOS Vision OCR for scanned pages when available."""
import hashlib
import re
import shutil
import subprocess
from dataclasses import dataclass
from pathlib import Path

from pypdf import PdfReader

OCR_SCRIPT = Path(__file__).with_name("ocr.swift")
MIN_CHARS = 25  # a page with less text than this is treated as an image


@dataclass
class PdfText:
    pages: list[str]
    empty_pages: int
    ocr_used: bool


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def ocr_available() -> bool:
    return shutil.which("swift") is not None and OCR_SCRIPT.exists()


def _ocr(path: Path, cache: Path) -> list[str] | None:
    if not cache.exists():
        if not ocr_available():
            return None
        cache.parent.mkdir(parents=True, exist_ok=True)
        tmp = cache.with_suffix(".partial")
        r = subprocess.run(["swift", str(OCR_SCRIPT), str(path), str(tmp)], capture_output=True, text=True, timeout=3600)
        if r.returncode != 0 or not tmp.exists():
            return None
        tmp.rename(cache)
    parts = re.split(r"\n=====PAGE \d+=====\n", "\n" + cache.read_text(encoding="utf-8"))
    return parts[1:]


def extract(path: Path, ocr_cache_dir: Path | None = None) -> PdfText:
    reader = PdfReader(str(path))
    pages = [(p.extract_text() or "") for p in reader.pages]
    empty = sum(len(t.strip()) < MIN_CHARS for t in pages)
    if pages and empty / len(pages) > 0.5 and ocr_cache_dir is not None:
        ocr = _ocr(path, ocr_cache_dir / f"{sha256_of(path)}.txt")
        if ocr and len(ocr) == len(pages):
            still_empty = sum(len(t.strip()) < MIN_CHARS for t in ocr)
            return PdfText(pages=ocr, empty_pages=still_empty, ocr_used=True)
    return PdfText(pages=pages, empty_pages=empty, ocr_used=False)

"""Phase-1 PDF inventory prototype.

Reads every PDF under a reference folder (read-only), detects question/answer
blocks with page attribution, and writes a JSON inventory. This is the seed of
the Phase-4 ingestion pipeline; it never modifies the source PDFs.

Usage: python -I inventory.py <reference_dir> <output_json>
"""
from __future__ import annotations
import hashlib, json, os, re, sys
from pypdf import PdfReader

# Section anchors for the large mixed-topic PDF: (heading line, category, subcategory)
SECTION_RULES = [
    (r"^Selenium\s*$", "Selenium", "Selenium WebDriver"),
    (r"^TestNG\s*$", "Java Automation", "TestNG"),
    (r"^Cucumber and BDD", "Java Automation", "Cucumber & BDD"),
    (r"^Maven\s*$", "Java Automation", "Maven"),
    (r"^CI/CD and Jenkins", "Automation Testing", "CI/CD & Jenkins"),
    (r"^API Testing \(REST", "API Testing", "REST & Postman"),
    (r"^Java Core Concepts", "Java Automation", "Core Java"),
    (r"^Java Programming\s*$", "Java Automation", "Java Programs"),
    (r"^Manual Testing\s*$", "Manual Testing", "Fundamentals"),
    (r"^Agile Methodology", "Manual Testing", "Agile & Scrum"),
    (r"^Managerial Round", "Career & Leadership", "Managerial Round"),
]

def pages_of(path):
    return [(p.extract_text() or "") for p in PdfReader(path).pages]

def lines_with_pages(pages):
    for i, t in enumerate(pages, 1):
        for ln in t.split("\n"):
            yield i, ln.rstrip()

def norm(q):
    return re.sub(r"[^a-z0-9 ]", "", q.lower()).strip()

def finish(items, cur):
    if cur:
        cur["answer"] = "\n".join(cur.pop("_body")).strip()
        items.append(cur)

def parse_numbered_sections(fname, pages):
    """500+ Q&A: numbered questions that (mostly) restart per section.

    A numbered line is a *question* when its number continues the sequence
    (allowing small gaps / typos) or it reads as a question (ends with '?').
    It is an *answer list item* when it follows a line ending in ':' and
    continues that nested 1..n sequence. Ambiguous cases fall into the answer
    body and are caught in admin review rather than silently invented.
    """
    items, cur, sec, expected = [], None, None, None
    nested_next = None
    for page, ln in lines_with_pages(pages):
        s = ln.strip()
        hit = next((r for r in SECTION_RULES if re.match(r[0], s)), None)
        if hit and (sec is None or hit[2] != sec[2]):
            finish(items, cur); cur = None
            sec, nested_next = hit, None
            expected = expected or 1
            restart_ok = True
            continue
        m = re.match(r"^(\d{1,3})\.\s+(.+)$", s)
        if sec and m:
            n, text = int(m.group(1)), m.group(2).strip()
            if nested_next is not None and n == nested_next:
                nested_next += 1
                if cur is not None: cur["_body"].append(ln)
                continue
            is_q = (n == 1 and restart_ok) or (expected <= n <= expected + 3) \
                or (text.endswith("?") and len(text) > 15)
            if is_q:
                finish(items, cur)
                cur = dict(source_file=fname, page=page, number=n,
                           category=sec[1], subcategory=sec[2],
                           question=text, _body=[])
                expected, nested_next, restart_ok = n + 1, None, False
                continue
        if cur is not None:
            if not cur["_body"] and not cur["question"].endswith("?") and s and len(s) < 60 and s.endswith("?"):
                cur["question"] += " " + s
                continue
            if s.endswith(":"):
                nested_next = 1
            cur["_body"].append(ln)
    finish(items, cur)
    return items

def parse_api(fname, pages):
    items, cur, level = [], None, None
    lvl_map = {"Easy": "Beginner", "Medium": "Intermediate", "Hard": "Advanced"}
    for page, ln in lines_with_pages(pages):
        s = ln.strip()
        lm = re.match(r"^(Easy|Medium|Hard)\s+\(Q", s)
        if lm: level = lvl_map[lm.group(1)]; continue
        m = re.match(r"^Q(\d+)\.\s+(.+)$", s)
        if m:
            finish(items, cur)
            cur = dict(source_file=fname, page=page, number=int(m.group(1)),
                       category="API Testing", subcategory="Postman & REST",
                       difficulty=level, question=m.group(2), _body=[])
            continue
        if cur is not None:
            if not cur["_body"] and not cur["question"].endswith("?") and s.endswith("?") and len(s) < 80:
                cur["question"] += " " + s
            elif not s.startswith("Page "):
                cur["_body"].append(ln)
    finish(items, cur)
    return items

def parse_coding(fname, pages):
    items, cur = [], None
    for page, ln in lines_with_pages(pages):
        m = re.match(r"^(\d+)\)\s+(.+)$", ln.strip())
        if m:
            finish(items, cur)
            cur = dict(source_file=fname, page=page, number=int(m.group(1)),
                       category="Java Automation", subcategory="Coding Problems",
                       content_type="coding_problem", question=m.group(2).strip(), _body=[])
            continue
        if cur is not None: cur["_body"].append(ln)
    finish(items, cur)
    return items

def parse_reference(fname, pages, category, subcategory, pattern):
    """Reference/notes PDFs (Git, Locators): numbered topics, not Q&A."""
    items, cur = [], None
    for page, ln in lines_with_pages(pages):
        m = re.match(pattern, ln.strip())
        if m:
            finish(items, cur)
            cur = dict(source_file=fname, page=page, number=int(m.group(1)),
                       category=category, subcategory=subcategory,
                       content_type="reference_topic", question=m.group(2).strip(" –-"), _body=[])
            continue
        if cur is not None: cur["_body"].append(ln)
    finish(items, cur)
    return items

def classify_content(it):
    if it.get("content_type"): return it["content_type"]
    a = it["answer"]
    if re.search(r"\b(public class|def |driver\.|import |@Test|System\.out)", a): return "qa_with_code"
    return "qa"

def flags(it):
    f = []
    a = it["answer"]
    if len(a) < 40: f.append("short_or_missing_answer")
    if it["content_type"] == "coding_problem" and "Output:" not in a: f.append("no_expected_output")
    return f

def main(src, out):
    items = []
    pdfs = sorted(f for f in os.listdir(src) if f.lower().endswith(".pdf"))
    file_meta = {}
    for f in pdfs:
        pages = pages_of(os.path.join(src, f))
        file_meta[f] = {"pages": len(pages), "sha256": hashlib.sha256(open(os.path.join(src, f), "rb").read()).hexdigest()}
        lf = f.lower()
        if lf.startswith("500+"): items += parse_numbered_sections(f, pages)
        elif lf.startswith("api testing"): items += parse_api(f, pages)
        elif lf.startswith("coding problems"): items += parse_coding(f, pages)
        elif lf.startswith("git"): items += parse_reference(f, pages, "Automation Testing", "Git", r"^(\d+)\.\s+(.+)$")
        elif lf.startswith("locators"): items += parse_reference(f, pages, "Selenium", "Locators", r"^(\d+)\.\s+(Using .+)$")
        else: print("WARN: no parser for", f, file=sys.stderr)
    seen = {}
    for i, it in enumerate(items, 1):
        it["id"] = f"SRC-{i:04d}"
        it["content_type"] = classify_content(it)
        it["flags"] = flags(it)
        k = norm(it["question"])
        if k in seen:
            it["flags"].append(f"duplicate_of:{seen[k]}")
        else:
            seen[k] = it["id"]
    json.dump({"files": file_meta, "items": items}, open(out, "w"), indent=1, ensure_ascii=False)
    print(f"{len(pdfs)} PDFs, {len(items)} items -> {out}")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

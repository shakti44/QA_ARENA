"""Turn failed tests in a JUnit XML report into GitHub annotations (public on public repos, unlike step logs)."""
import sys
import xml.etree.ElementTree as ET

path = sys.argv[1]
try:
    root = ET.parse(path).getroot()
except (OSError, ET.ParseError) as e:
    print(f"::error title=No test report::{path}: {e}")
    sys.exit(0)
shown = 0
for case in root.iter("testcase"):
    for bad in list(case.findall("failure")) + list(case.findall("error")):
        if shown >= 40:
            break
        name = f"{case.get('classname')}.{case.get('name')}"
        text = (bad.get("message") or "") + "\n" + (bad.text or "")
        lines = [l for l in text.splitlines() if l.strip()]
        detail = "%0A".join(l.replace("%", "%25").replace("\r", "")[:300] for l in lines[-25:])
        print(f"::error title={name[:200]}::{detail}")
        shown += 1

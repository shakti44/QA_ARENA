"""Image build step: fetch the chromedriver that matches Playwright's Chrome Headless Shell exactly.

Chrome for Testing publishes a chromedriver for every version Playwright pins (read from its browsers.json)."""
import io
import json
import pathlib
import urllib.request
import zipfile

import playwright

browsers = json.loads((pathlib.Path(playwright.__file__).parent / "driver" / "package" / "browsers.json").read_text())["browsers"]
version = next(b["browserVersion"] for b in browsers if b["name"] == "chromium-headless-shell")
url = f"https://storage.googleapis.com/chrome-for-testing-public/{version}/linux64/chromedriver-linux64.zip"
zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(url, timeout=180).read())).extractall("/opt")
shell = next(pathlib.Path("/ms-playwright").glob("chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell"))
pathlib.Path("/opt/chrome-headless-shell").symlink_to(shell)
print("Chrome Headless Shell + chromedriver", version)

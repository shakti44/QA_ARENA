# Browser tests: pytest + Selenium + Playwright with one Chromium build baked in. Runs with --network none like the
# others; the practice pages are served on the container's own loopback by the challenge's conftest.
FROM python:3.13-slim
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    QA_CHROME_BIN=/opt/chrome-headless-shell \
    QA_CHROMEDRIVER=/opt/chromedriver-linux64/chromedriver
# Playwright's Chrome Headless Shell serves both libraries: Selenium drives it through the chromedriver that
# Chrome for Testing publishes for exactly the same version (read from Playwright's own browsers.json).
RUN pip install --no-cache-dir pytest==8.* requests==2.* selenium==4.55.0 playwright==1.66.1 \
 && playwright install --with-deps --only-shell chromium \
 && python - <<'PY'
import io, json, pathlib, urllib.request, zipfile
import playwright
browsers = json.loads((pathlib.Path(playwright.__file__).parent / "driver/package/browsers.json").read_text())["browsers"]
version = next(b["browserVersion"] for b in browsers if b["name"] == "chromium-headless-shell")
url = f"https://storage.googleapis.com/chrome-for-testing-public/{version}/linux64/chromedriver-linux64.zip"
zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(url, timeout=120).read())).extractall("/opt")
shell = next(pathlib.Path("/ms-playwright").glob("chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell"))
pathlib.Path("/opt/chrome-headless-shell").symlink_to(shell)
print("Chrome Headless Shell + chromedriver", version)
PY
RUN chmod -R a+rX /ms-playwright /opt && chmod a+x /opt/chromedriver-linux64/chromedriver \
 && rm -rf /var/lib/apt/lists/* /root/.cache
WORKDIR /work

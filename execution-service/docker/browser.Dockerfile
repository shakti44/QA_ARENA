# Browser tests: pytest + Selenium + Playwright with one Chromium build baked in. Runs with --network none like the
# others; the practice pages are served on the container's own loopback by the challenge's conftest.
FROM python:3.13-slim
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    QA_CHROME_BIN=/opt/chrome-headless-shell \
    QA_CHROMEDRIVER=/opt/chromedriver-linux64/chromedriver
# Playwright's Chrome Headless Shell serves both libraries: Selenium drives it through the chromedriver that
# Chrome for Testing publishes for exactly the same version.
COPY fetch_chromedriver.py /tmp/fetch_chromedriver.py
# Playwright's bundled Node needs libatomic before `playwright install --with-deps` can run
RUN apt-get update && apt-get install -y --no-install-recommends libatomic1 && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir pytest==8.* requests==2.* selenium==4.55.0 playwright==1.66.1 \
 && playwright install --with-deps --only-shell chromium \
 && python /tmp/fetch_chromedriver.py \
 && chmod -R a+rX /ms-playwright /opt \
 && chmod a+x /opt/chromedriver-linux64/chromedriver \
 && rm -rf /var/lib/apt/lists/* /root/.cache /tmp/fetch_chromedriver.py
WORKDIR /work

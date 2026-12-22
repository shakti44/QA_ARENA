# Browser tests: pytest + Selenium + Playwright, with Chromium baked in. Runs with --network none like the others;
# the practice pages are served on the container's own loopback by the challenge's conftest.
FROM python:3.13-slim
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    QA_CHROME_BIN=/usr/bin/chromium \
    QA_CHROMEDRIVER=/usr/bin/chromedriver
# Debian's chromium and chromium-driver always match each other (Selenium); Playwright uses its own headless shell.
RUN apt-get update \
 && apt-get install -y --no-install-recommends chromium chromium-driver fonts-dejavu-core \
 && pip install --no-cache-dir pytest==8.* requests==2.* selenium==4.55.0 playwright==1.66.1 \
 && playwright install --with-deps --only-shell chromium \
 && chmod -R a+rX /ms-playwright \
 && rm -rf /var/lib/apt/lists/* /root/.cache
WORKDIR /work

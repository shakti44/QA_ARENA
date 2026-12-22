FROM python:3.13-slim
RUN pip install --no-cache-dir pytest==8.* requests==2.* lxml==6.* && useradd -u 65534 -o -M runner 2>/dev/null || true
WORKDIR /work

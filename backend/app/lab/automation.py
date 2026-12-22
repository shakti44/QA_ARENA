"""Python Requests automation against ShopLite, run in the sandbox.

`CONFTEST` mounts a `requests` transport adapter for the practice API's base URL that calls a fresh in-process
ShopLite: learners write ordinary `requests` code, and nothing touches a network (the sandbox has none).
"""
from pathlib import Path

from ..execution import run_job

PRACTICE_API = (Path(__file__).parent / "practice_api.py").read_text()

CONFTEST = '''import datetime
import time
from urllib.parse import urlsplit

import pytest
import requests
from requests.adapters import BaseAdapter
from requests.structures import CaseInsensitiveDict

import practice_api

BASE_URL = practice_api.BASE_URL
_shop = practice_api.PracticeAPI()


class _ShopAdapter(BaseAdapter):
    def send(self, request, stream=False, timeout=None, verify=True, cert=None, proxies=None):
        parts = urlsplit(request.url)
        body = request.body or b""
        if hasattr(body, "read"):
            body = body.read()
        if isinstance(body, str):
            body = body.encode()
        started = time.perf_counter()
        status, headers, data = _shop.handle(request.method, parts.path or "/", practice_api.split_query(parts.query),
                                             dict(request.headers), body)
        response = requests.Response()
        response.status_code = status
        response.reason = practice_api.REASONS.get(status, "")
        response.headers = CaseInsensitiveDict(headers)
        response._content = b"" if request.method == "HEAD" else data
        response.encoding = "utf-8"
        response.url = request.url
        response.request = request
        response.elapsed = datetime.timedelta(seconds=time.perf_counter() - started)
        return response

    def close(self):
        pass


class _NoNetwork(BaseAdapter):
    def send(self, request, **kwargs):
        raise requests.exceptions.ConnectionError(
            f"The sandbox has no internet access: only {BASE_URL} (the ShopLite practice API) is reachable, not {request.url}",
            request=request)

    def close(self):
        pass


_original_init = requests.Session.__init__


def _session_init(self, *args, **kwargs):
    _original_init(self, *args, **kwargs)
    self.mount("http://", _NoNetwork())
    self.mount("https://", _NoNetwork())
    self.mount(BASE_URL, _ShopAdapter())


requests.Session.__init__ = _session_init


@pytest.fixture(autouse=True)
def _fresh_shop():
    """Every test starts with the same seeded shop."""
    _shop.reset()
    yield


@pytest.fixture
def base_url():
    return BASE_URL
'''

API_TEST_IMPORTS = ["requests", "base64", "time", "uuid"]


def files_for(api_source: str, test_file: str, tests: str) -> dict:
    return {"practice_api.py": api_source, "conftest.py": CONFTEST, test_file: tests}


async def run_scratch(code: str) -> dict:
    from ..challenges.grade import check_test_file

    problem = check_test_file(code, "requests", extra_allowed=API_TEST_IMPORTS)
    if problem:
        return {"status": "invalid", "message": problem, "output": "", "passed": 0, "failed": 0, "duration_ms": 0}
    res = await run_job({"kind": "pytest", "files": files_for(PRACTICE_API, "test_scratch.py", code), "main": "test_scratch.py",
                         "limits": {"wall_s": 15, "cpu_s": 12}})
    from ..challenges.grade import _count
    passed, failed = _count(res["stdout"])
    status = {"ok": "passed", "error": "failed"}.get(res["status"], res["status"])
    if res["status"] == "error" and not passed and not failed:
        status = "error"
    return {"status": status, "message": None, "output": (res["stdout"] + res["stderr"]).strip()[-12000:],
            "passed": passed, "failed": failed, "duration_ms": res["duration_ms"]}

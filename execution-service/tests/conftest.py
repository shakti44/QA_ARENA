import os

os.environ.update(EXEC_TOKEN="test-token", EXEC_RUNNER=os.environ.get("EXEC_RUNNER", "macos-sandbox"))

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="session")
def client():
    return TestClient(app)


@pytest.fixture
def run(client):
    def go(kind, files, main=None, stdin="", **limits):
        body = {"kind": kind, "files": files, "stdin": stdin, "limits": limits}
        if main:
            body["main"] = main
        r = client.post("/run", json=body, headers={"Authorization": "Bearer test-token"})
        assert r.status_code == 200, r.text
        return r.json()
    return go

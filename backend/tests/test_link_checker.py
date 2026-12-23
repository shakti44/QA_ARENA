"""Link checker: sign-in, input limits, and that it can never be pointed at internal addresses (also after redirects)."""
import socket
import ssl

import httpx
import pytest
from app.tools import links


def _resolve_to(monkeypatch, mapping: dict[str, str]):
    async def fake(host, port, **k):
        if host not in mapping:
            raise socket.gaierror("nope")
        return [(socket.AF_INET, socket.SOCK_STREAM, 6, "", (mapping[host], port))]
    loop = __import__("asyncio").get_running_loop()
    monkeypatch.setattr(loop, "getaddrinfo", fake)


async def test_needs_sign_in(client):
    assert (await client.post("/me/tools/links/check", json={"urls": ["https://example.com"]})).status_code == 401
    assert (await client.post("/me/tools/links/page", json={"url": "https://example.com"})).status_code == 401


async def test_list_size_is_capped(client, auth):
    r = await client.post("/me/tools/links/check", json={"urls": [f"https://example.com/{i}" for i in range(101)]}, headers=auth())
    assert r.status_code == 422


@pytest.mark.parametrize("url,why", [
    ("http://127.0.0.1/", "host name"), ("http://[::1]/", "host name"), ("http://169.254.169.254/latest/meta-data/", "host name"),
    ("http://localhost/", "public internet"), ("http://db.internal/", "public internet"), ("https://example.com:8443/", "standard ports"),
    ("file:///etc/passwd", "http and https"), ("gopher://example.com/", "http and https"), ("https://user:pw@example.com/", "user name"),
])
async def test_internal_and_odd_urls_are_refused(url, why):
    [r] = await links.check_all([url])
    assert r["status"] is None and why in r["error"], r


@pytest.mark.parametrize("ip", ["10.0.0.5", "192.168.1.1", "127.0.0.1", "169.254.169.254", "100.64.0.1", "0.0.0.0"])
async def test_names_resolving_privately_are_refused(monkeypatch, ip):
    _resolve_to(monkeypatch, {"sneaky.example.com": ip})
    [r] = await links.check_all(["https://sneaky.example.com/"])
    assert r["status"] is None and "private or reserved" in r["error"]


async def test_redirect_to_an_internal_address_is_not_followed(monkeypatch):
    _resolve_to(monkeypatch, {"public.example.com": "93.184.215.14", "evil.example.com": "10.1.2.3"})
    calls = []

    async def fake_send(self, request, **kw):
        calls.append(request)
        assert request.url.host == "93.184.215.14" and request.headers["host"] == "public.example.com"
        return httpx.Response(302, headers={"location": "https://evil.example.com/admin"}, request=request)
    monkeypatch.setattr(httpx.AsyncClient, "send", fake_send)
    [r] = await links.check_all(["https://public.example.com/go"])
    assert len(calls) == 1 and r["redirects"] == [{"status": 302, "to": "https://evil.example.com/admin"}]
    assert r["status"] is None and "private or reserved" in r["error"]


async def test_redirect_chain_and_loops(monkeypatch):
    _resolve_to(monkeypatch, {"a.example.com": "93.184.215.14"})

    async def fake_send(self, request, **kw):
        path = request.url.path
        if path == "/loop":
            return httpx.Response(301, headers={"location": "/loop"}, request=request)
        if path == "/old":
            return httpx.Response(301, headers={"location": "/new"}, request=request)
        if path == "/nohead" and request.method == "HEAD":
            return httpx.Response(405, request=request)
        return httpx.Response(200 if path in ("/new", "/nohead") else 404, request=request)
    monkeypatch.setattr(httpx.AsyncClient, "send", fake_send)
    old, loop, gone, nohead = await links.check_all(["https://a.example.com/old", "https://a.example.com/loop", "https://a.example.com/gone", "https://a.example.com/nohead"])
    assert old["ok"] and old["status"] == 200 and old["final_url"] == "https://a.example.com/new"
    assert "redirects" in loop["error"] and len(loop["redirects"]) == links.MAX_REDIRECTS + 1
    assert gone["status"] == 404 and not gone["ok"]
    assert nohead["status"] == 200


def test_tls_failures_are_named():
    e = httpx.ConnectError("")
    e.__cause__ = ssl.SSLCertVerificationError(1, "certificate verify failed: certificate has expired")
    assert links._is_tls(e)
    e2 = httpx.ConnectError("")
    e2.__cause__ = ConnectionResetError(54, "reset")
    assert not links._is_tls(e2)


async def test_page_returns_links_not_the_page(monkeypatch):
    _resolve_to(monkeypatch, {"site.example.com": "93.184.215.14"})
    html = ('<html><head><base href="/docs/"><link href="style.css" rel="stylesheet"></head><body>'
            '<a href="intro">Intro <b>page</b></a><a href="#top">top</a><a href="mailto:x@example.com">mail</a>'
            '<a href="https://other.example.org/x#frag">Other</a><a href="intro">again</a><img src="/logo.png"></body></html>')

    async def fake_send(self, request, **kw):
        return httpx.Response(200, headers={"content-type": "text/html; charset=utf-8"}, content=html.encode(), request=request)
    monkeypatch.setattr(httpx.AsyncClient, "send", fake_send)
    p = await links.page_links("https://site.example.com/start")
    assert [x["url"] for x in p["links"]] == ["https://site.example.com/docs/style.css", "https://site.example.com/docs/intro",
                                            "https://other.example.org/x", "https://site.example.com/logo.png"]
    assert p["links"][1]["text"] == "Intro page"
    assert set(p) == {"page", "links"}


def test_hourly_budget():
    links._budget.clear()
    links.spend("u1", links.HOURLY_BUDGET)
    with pytest.raises(links.Refused, match="limit"):
        links.spend("u1", 1)
    links.spend("u2", 1)

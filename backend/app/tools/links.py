"""Link checker for the QA tools: checks the status of public URLs a signed-in learner lists.

The server makes these requests, so they're locked down against reaching anything internal:
http/https on ports 80 and 443 only, every resolved address must be public, the connection is pinned to the
checked address (a DNS answer can't change between check and use), redirects are followed by hand with every hop
checked again (at most 5), short timeouts, response bodies are never read (only status and headers),
at most 100 links per request and a per-learner hourly budget. Page fetching returns only the links found, never the page.
"""
import asyncio
import ipaddress
import socket
import ssl
import time
from collections import defaultdict, deque
from html.parser import HTMLParser
from urllib.parse import urljoin, urldefrag

import httpx

MAX_LINKS = 100
MAX_REDIRECTS = 5
TIMEOUT = httpx.Timeout(8.0, connect=5.0)
CONCURRENCY = 8
HOURLY_BUDGET = 600  # link checks per learner per hour
MAX_PAGE = 2_000_000
UA = "QA-Arena-Link-Checker/1.0 (+https://github.com/shakti44/QA_ARENA)"


class Refused(Exception):
    pass


async def public_ip(host: str, port: int) -> str:
    try:
        ipaddress.ip_address(host.strip("[]"))
        raise Refused("Use a host name, not an IP address.")
    except ValueError:
        pass
    if host == "localhost" or host.endswith((".localhost", ".local", ".internal", ".test")):
        raise Refused("That host is not on the public internet.")
    try:
        infos = await asyncio.get_running_loop().getaddrinfo(host, port, type=socket.SOCK_STREAM)
    except socket.gaierror as e:
        raise Refused("The host name doesn't exist (DNS lookup failed).") from e
    addrs = {info[4][0] for info in infos}
    if not addrs or any(not ipaddress.ip_address(a).is_global for a in addrs):
        raise Refused("The host resolves to a private or reserved address, so it won't be checked.")
    return sorted(addrs, key=lambda a: (":" in a, a))[0]


def validate(url: str) -> httpx.URL:
    try:
        u = httpx.URL(url)
    except Exception as e:  # noqa: BLE001
        raise Refused("Not a valid URL.") from e
    if u.scheme not in ("http", "https") or not u.host:
        raise Refused("Only http and https links can be checked.")
    if u.port not in (None, 80, 443):
        raise Refused("Only the standard ports (80 and 443) are checked.")
    if u.userinfo:
        raise Refused("Links with a user name or password in them aren't checked.")
    return u


async def _one_hop(client: httpx.AsyncClient, method: str, u: httpx.URL) -> httpx.Response:
    port = u.port or (443 if u.scheme == "https" else 80)
    ip = await public_ip(u.host.lower(), port)
    host = u.host.lower()
    ext = {"sni_hostname": host} if u.scheme == "https" else {}
    target = u.copy_with(host=ip if ":" not in ip else f"[{ip}]")
    req = client.build_request(method, target, headers={"Host": u.netloc.decode(), "User-Agent": UA, "Accept": "*/*"}, extensions=ext)
    res = await client.send(req, stream=True)
    await res.aclose()  # status and headers only: the body is never read
    return res


def _is_tls(e: BaseException) -> bool:
    seen = 0
    cur: BaseException | None = e
    while cur is not None and seen < 10:
        if isinstance(cur, ssl.SSLError) or "certificate" in str(cur).lower():
            return True
        cur, seen = cur.__cause__ or cur.__context__, seen + 1
    return False


async def check(client: httpx.AsyncClient, url: str) -> dict:
    out: dict = {"url": url, "status": None, "ok": False, "redirects": [], "final_url": None, "ms": None, "error": None}
    started = time.perf_counter()
    try:
        u = validate(url)
        for _ in range(MAX_REDIRECTS + 1):
            res = await _one_hop(client, "HEAD", u)
            if res.status_code in (403, 405, 501):
                res = await _one_hop(client, "GET", u)  # some servers refuse HEAD
            if res.is_redirect and res.headers.get("location"):
                nxt = urljoin(str(u), res.headers["location"])
                out["redirects"].append({"status": res.status_code, "to": nxt})
                u = validate(nxt)
                continue
            out["status"], out["reason"] = res.status_code, res.reason_phrase
            out["final_url"] = str(u) if out["redirects"] else None
            out["ok"] = res.status_code < 400
            break
        else:
            out["error"] = f"More than {MAX_REDIRECTS} redirects (a loop?)."
    except Refused as e:
        out["error"] = str(e)
    except httpx.TimeoutException:
        out["error"] = "No answer within 8 seconds (timeout)."
    except httpx.ConnectError as e:
        out["error"] = "The TLS certificate isn't valid for this site (expired, self-signed or for another name)." if _is_tls(e) else "Couldn't connect (refused or unreachable)."
    except httpx.HTTPError as e:
        out["error"] = f"Request failed: {type(e).__name__}."
    out["ms"] = round((time.perf_counter() - started) * 1000)
    return out


async def check_all(urls: list[str]) -> list[dict]:
    sem = asyncio.Semaphore(CONCURRENCY)
    transport = httpx.AsyncHTTPTransport(retries=0)
    async with httpx.AsyncClient(transport=transport, follow_redirects=False, timeout=TIMEOUT, trust_env=False) as client:
        async def run(url: str) -> dict:
            async with sem:
                return await check(client, url)
        return await asyncio.gather(*(run(x) for x in urls))


class _Links(HTMLParser):
    ATTRS = {"a": "href", "link": "href", "img": "src", "script": "src", "iframe": "src", "source": "src", "area": "href"}

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.base: str | None = None
        self.found: list[tuple[str, str, str]] = []
        self._a: list[str] | None = None

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == "base" and d.get("href") and self.base is None:
            self.base = d["href"]
        attr = self.ATTRS.get(tag)
        if attr and d.get(attr):
            self.found.append((tag, d[attr].strip(), ""))
            if tag == "a":
                self._a = []

    def handle_data(self, data):
        if self._a is not None:
            self._a.append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self._a is not None:
            for i in range(len(self.found) - 1, -1, -1):
                if self.found[i][0] == "a":
                    self.found[i] = ("a", self.found[i][1], " ".join("".join(self._a).split())[:120])
                    break
            self._a = None


async def page_links(url: str) -> dict:
    """Fetch one public page (following checked redirects) and return only the links on it."""
    u = validate(url)
    transport = httpx.AsyncHTTPTransport(retries=0)
    async with httpx.AsyncClient(transport=transport, follow_redirects=False, timeout=TIMEOUT, trust_env=False) as client:
        for _ in range(MAX_REDIRECTS + 1):
            port = u.port or (443 if u.scheme == "https" else 80)
            ip = await public_ip(u.host.lower(), port)
            ext = {"sni_hostname": u.host.lower()} if u.scheme == "https" else {}
            req = client.build_request("GET", u.copy_with(host=ip if ":" not in ip else f"[{ip}]"),
                                       headers={"Host": u.netloc.decode(), "User-Agent": UA, "Accept": "text/html"}, extensions=ext)
            try:
                res = await client.send(req, stream=True)
            except httpx.TimeoutException as e:
                raise Refused("The page didn't answer within 8 seconds.") from e
            except httpx.HTTPError as e:
                raise Refused("Couldn't load the page.") from e
            try:
                if res.is_redirect and res.headers.get("location"):
                    u = validate(urljoin(str(u), res.headers["location"]))
                    continue
                if res.status_code >= 400:
                    raise Refused(f"The page itself returned {res.status_code} {res.reason_phrase}.")
                if "html" not in res.headers.get("content-type", "").lower():
                    raise Refused("That URL isn't an HTML page.")
                data = bytearray()
                async for chunk in res.aiter_bytes():
                    data += chunk
                    if len(data) > MAX_PAGE:
                        break
            finally:
                await res.aclose()
            break
        else:
            raise Refused("Too many redirects.")
    p = _Links()
    p.feed(data.decode(res.encoding or "utf-8", errors="replace"))
    base = urljoin(str(u), p.base) if p.base else str(u)
    links, seen = [], set()
    for tag, href, text in p.found:
        if href.startswith(("#", "javascript:", "mailto:", "tel:", "data:")):
            continue
        full = urldefrag(urljoin(base, href))[0]
        if full in seen:
            continue
        seen.add(full)
        links.append({"url": full, "tag": tag, "text": text})
    return {"page": str(u), "links": links}


_budget: dict[str, deque[float]] = defaultdict(deque)


def spend(user_id: str, n: int) -> None:
    now = time.monotonic()
    q = _budget[user_id]
    while q and now - q[0] > 3600:
        q.popleft()
    if len(q) + n > HOURLY_BUDGET:
        raise Refused(f"You've checked {len(q)} links in the last hour; the limit is {HOURLY_BUDGET}. Try again later.")
    q.extend([now] * n)

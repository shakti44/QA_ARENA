"""Calls to a short allow-list of public practice APIs from the request builder.

The server makes these calls, so they are locked down against being used to reach anything else:
HTTPS only, allow-listed host names only, every resolved address must be public (no private, loopback,
link-local or metadata addresses), redirects are never followed, a 10 s timeout and a 1 MB response cap.
The connection is pinned to the address that was checked, so a DNS answer can't change between check and use.
Python automation still has no network: the sandbox only reaches the practice API.
"""
import asyncio
import ipaddress
import socket
import time

import httpx

PUBLIC_APIS = {
    "reqres.in": "Users, login and register. Send the header x-api-key: reqres-free-v1",
    "jsonplaceholder.typicode.com": "Posts, comments, todos and users (fake writes)",
    "dummyjson.com": "Products, carts, users and auth with tokens",
    "restful-booker.herokuapp.com": "Hotel bookings with token auth, a classic for API testers",
    "httpbin.org": "Echoes your request back: headers, auth, status codes, delays",
    "petstore.swagger.io": "The Swagger Petstore (pets, store, users)",
}
TIMEOUT = 10.0
MAX_RESPONSE = 1_000_000
DROP = {"host", "content-length", "cookie", "connection", "transfer-encoding", "accept-encoding"}


class Refused(Exception):
    pass


async def _public_ip(host: str) -> str:
    try:
        infos = await asyncio.get_running_loop().getaddrinfo(host, 443, type=socket.SOCK_STREAM)
    except socket.gaierror as e:
        raise Refused(f"Couldn't look up {host}.") from e
    addrs = {info[4][0] for info in infos}
    for a in addrs:
        if not ipaddress.ip_address(a).is_global:
            raise Refused(f"{host} resolved to a non-public address, so the lab won't call it.")
    return sorted(addrs)[0]


async def call(method: str, url: httpx.URL, headers: dict[str, str], body: bytes) -> tuple[int, str, dict[str, str], bytes, float]:
    """Returns status, reason, headers, body and time in ms. Raises Refused with a learner-facing message."""
    if url.scheme != "https" or url.port not in (None, 443):
        raise Refused("Public APIs are called over HTTPS on the standard port only.")
    host = url.host.lower()
    if host not in PUBLIC_APIS:
        raise Refused("unlisted")
    ip = await _public_ip(host)
    out = {k: v for k, v in headers.items() if k.lower() not in DROP}
    out.setdefault("User-Agent", "QA-Arena-API-Lab/1.0")
    # Connect to the checked address, but keep the real host name for TLS (SNI and certificate) and the Host header.
    transport = httpx.AsyncHTTPTransport(retries=0)
    async with httpx.AsyncClient(transport=transport, follow_redirects=False, timeout=TIMEOUT, trust_env=False) as client:
        req = client.build_request(method, url.copy_with(host=ip), headers={**out, "Host": host}, content=body or None,
                                   extensions={"sni_hostname": host})
        started = time.perf_counter()
        try:
            res = await client.send(req, stream=True)
        except httpx.TimeoutException as e:
            raise Refused(f"{host} didn't answer within {TIMEOUT:.0f} seconds.") from e
        except httpx.HTTPError as e:
            raise Refused(f"Couldn't reach {host}: {type(e).__name__}.") from e
        try:
            data = bytearray()
            async for chunk in res.aiter_bytes():
                data += chunk
                if len(data) > MAX_RESPONSE:
                    raise Refused("The response is bigger than 1 MB, so the lab stopped reading it.")
        finally:
            await res.aclose()
        elapsed = (time.perf_counter() - started) * 1000
    headers_out = {k: v for k, v in res.headers.items() if k.lower() not in ("set-cookie", "content-encoding", "transfer-encoding")}
    return res.status_code, res.reason_phrase, headers_out, bytes(data), elapsed

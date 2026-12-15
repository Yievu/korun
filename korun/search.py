import asyncio
import json
import re
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

import httpx

from .models import SearchRequest


MAX_UPSTREAM_BYTES = 2_000_000
READY_TIMEOUT = 1.0
TRACKING_PARAMETERS = {
    "dclid", "fbclid", "gbraid", "gclid", "mc_cid", "mc_eid", "msclkid",
    "ttclid", "twclid", "wbraid", "yclid",
}
SIGNED_PARAMETERS = {
    "access_token", "auth", "auth_key", "authorization", "authkey", "awsaccesskeyid",
    "expires", "expiry", "googleaccessid", "hash", "hdnea", "hdnts", "hmac",
    "jwt", "key", "key-pair-id", "policy", "security_token", "sig", "signature",
    "token", "__token__",
}
SIGNED_PREFIXES = ("oauth_", "x-amz-", "x-goog-", "x-ms-")
QUERY_KEY = re.compile(r"[A-Za-z0-9_.~-]+")
INVALID_ESCAPE = re.compile(r"%(?![0-9a-fA-F]{2})")
SOURCE_LIMIT = 5


class SearchUnavailable(Exception):
    pass


class SearchTimeout(Exception):
    pass


async def fetch_results(
    endpoint: httpx.URL,
    search: SearchRequest,
    timeout: float,
    transport: httpx.AsyncBaseTransport | None,
) -> tuple[list[object], bool | None]:
    form = {
        "q": search.query,
        "language": search.language,
        "pageno": str(search.page),
        "categories": "general",
        "format": "json",
        "safesearch": "2" if search.safe_search else "0",
    }
    try:
        async with asyncio.timeout(timeout):
            async with httpx.AsyncClient(
                transport=transport, trust_env=False, follow_redirects=False, timeout=timeout
            ) as client:
                async with client.stream(
                    "POST", endpoint, data=form, headers={"Accept": "application/json"}
                ) as response:
                    response.raise_for_status()
                    payload = bytearray()
                    async for chunk in response.aiter_bytes():
                        if len(payload) + len(chunk) > MAX_UPSTREAM_BYTES:
                            raise SearchUnavailable
                        payload.extend(chunk)
        data = json.loads(payload)
    except (TimeoutError, httpx.TimeoutException):
        raise SearchTimeout from None
    except (httpx.HTTPError, ValueError, RecursionError):
        raise SearchUnavailable from None

    if not isinstance(data, dict):
        raise SearchUnavailable
    results = data.get("results")
    if not isinstance(results, list) or (not results and data.get("unresponsive_engines")):
        raise SearchUnavailable

    # SearXNG omits pagination from its JSON response. Accept an explicit value
    # if the configured instance supplies one.
    has_more = data.get("has_more")
    return results, has_more if isinstance(has_more, bool) else None


async def upstream_ready(
    endpoint: httpx.URL, timeout: float, transport: httpx.AsyncBaseTransport | None
) -> bool:
    timeout = min(timeout, READY_TIMEOUT)
    try:
        async with asyncio.timeout(timeout):
            async with httpx.AsyncClient(
                transport=transport, trust_env=False, follow_redirects=False, timeout=timeout
            ) as client:
                async with client.stream("GET", endpoint) as response:
                    return response.status_code == 200
    except (TimeoutError, httpx.HTTPError):
        return False


def clean_query(query: str) -> str:
    # Rewrite only unambiguous query strings. Preserve the original bytes and
    # ordering of all remaining parameters, including repeated values.
    if not query or ";" in query or "?" in query or INVALID_ESCAPE.search(query):
        return query

    retained = []
    for parameter in query.split("&"):
        name = unquote(parameter.partition("=")[0]).lower()
        if (
            not QUERY_KEY.fullmatch(name)
            or name in SIGNED_PARAMETERS
            or name.startswith(SIGNED_PREFIXES)
            or name.endswith(("_signature", "-signature", "_token", "-token"))
        ):
            return query
        if name not in TRACKING_PARAMETERS and not name.startswith("utm_"):
            retained.append(parameter)
    return "&".join(retained)


def result_url(url: str, hostname: str) -> tuple[str, tuple[str, str, int, str, str, str]]:
    parsed = urlsplit(url)
    query = clean_query(parsed.query)
    if query != parsed.query:
        before_fragment, hashmark, fragment = url.partition("#")
        url = before_fragment.partition("?")[0] + ("?" + query if query else "") + hashmark + fragment

    port = parsed.port
    if port is None:
        port = 443 if parsed.scheme == "https" else 80
    target = (parsed.scheme, hostname, port, parsed.path or "/", query, parsed.fragment)
    return url, target


def result_sources(result: dict) -> list[str]:
    sources = result.get("engines")
    candidates = sources[:20] if isinstance(sources, list) else []
    candidates.append(result.get("engine"))

    labels = {}
    for candidate in candidates:
        label = plain_text(candidate, 60)
        if label and all(char.isalnum() or char in " .+-&'()" for char in label):
            labels.setdefault(label.casefold(), label)
        if len(labels) == SOURCE_LIMIT:
            break
    return list(labels.values())


class PlainTextParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.parts: list[str] = []
        self.hidden_tag: str | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in {"script", "style"}:
            self.hidden_tag = tag
        elif tag in {"br", "div", "li", "p"}:
            self.parts.append(" ")

    def handle_endtag(self, tag: str) -> None:
        if tag == self.hidden_tag:
            self.hidden_tag = None
        elif tag in {"div", "li", "p"}:
            self.parts.append(" ")

    def handle_data(self, data: str) -> None:
        if self.hidden_tag is None:
            self.parts.append(data)


def plain_text(value: object, limit: int) -> str:
    if not isinstance(value, str):
        return ""
    parser = PlainTextParser()
    try:
        parser.feed(value[:16_000])
        parser.close()
    except (AssertionError, ValueError):
        return ""
    clean = "".join(parser.parts).encode("utf-8", errors="replace").decode("utf-8")
    return " ".join(clean.split())[:limit]

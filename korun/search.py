import asyncio
import json
from html.parser import HTMLParser

import httpx

from .models import SearchRequest


MAX_UPSTREAM_BYTES = 2_000_000


class SearchUnavailable(Exception):
    pass


class SearchTimeout(Exception):
    pass


async def fetch_results(
    endpoint: httpx.URL,
    search: SearchRequest,
    timeout: float,
    transport: httpx.AsyncBaseTransport | None,
) -> list[object]:
    form = {
        "q": search.query,
        "language": search.language,
        "pageno": str(search.page),
        "categories": "general",
        "format": "json",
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

    if not isinstance(data, dict) or not isinstance(data.get("results"), list):
        raise SearchUnavailable
    return data["results"]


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

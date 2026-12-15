import os
from html import escape
from pathlib import Path
from typing import Literal

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import HTMLResponse, JSONResponse, Response
from pydantic import BaseModel

from . import analysis
from .models import (
    MAX_SEARCH_PAGE,
    MAX_URL_LENGTH,
    Analysis,
    AnalysisError,
    AnalyzeRequest,
    SearchRequest,
    SearchResponse,
    SearchResult,
)
from .search import (
    SearchTimeout,
    SearchUnavailable,
    fetch_results,
    plain_text,
    result_sources,
    result_url,
    upstream_ready,
)


WEB_DIRECTORY = Path(__file__).with_name("web")
WEB_ASSETS = {
    "app.js": "text/javascript",
    "directory.js": "text/javascript",
    "style.css": "text/css",
    "favicon.ico": "image/x-icon",
    "owl.png": "image/png",
    "shore.webp": "image/webp",
    "shore-mobile.webp": "image/webp",
    "ui.woff2": "font/woff2",
    "ui-ext.woff2": "font/woff2",
}
WEB_HEADERS = {
    "Content-Security-Policy": (
        "default-src 'none'; script-src 'self'; style-src 'self'; "
        "img-src 'self'; font-src 'self'; connect-src 'self'; "
        "base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
    ),
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
}
WEB_INDEX = (WEB_DIRECTORY / "index.html").read_text(encoding="utf-8")
WEB_CONTENT = {
    name: path.read_bytes()
    for name in WEB_ASSETS
    if (path := WEB_DIRECTORY / name).is_file()
}


class ErrorResponse(BaseModel):
    detail: str


def inspect_link(url: str, hostname: str) -> Analysis | AnalysisError:
    try:
        return Analysis.model_validate(analysis.analyze_url(url))
    except Exception:
        return AnalysisError(hostname=hostname)


def create_app(
    *,
    searxng_url: str | None = None,
    search_timeout: float = 8.0,
    search_transport: httpx.AsyncBaseTransport | None = None,
) -> FastAPI:
    base_url = httpx.URL(searxng_url or os.getenv("SEARXNG_URL", "http://127.0.0.1:8080"))
    if (
        base_url.scheme not in {"http", "https"}
        or not base_url.host
        or base_url.userinfo
        or base_url.query
        or base_url.fragment
    ):
        raise ValueError("SEARXNG_URL must be an HTTP(S) base URL")
    base_path = base_url.path.rstrip("/")
    endpoint = base_url.copy_with(path=base_path + "/search")
    health_endpoint = base_url.copy_with(path=base_path + "/healthz")
    app_name = os.getenv("APP_NAME")
    app = FastAPI(
        title=app_name or "Korun",
        docs_url=None,
        redoc_url=None,
        redirect_slashes=False,
    )

    @app.middleware("http")
    async def prevent_caching(request: Request, call_next):
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.exception_handler(RequestValidationError)
    async def invalid_request(_request: Request, _exception: RequestValidationError):
        return JSONResponse(status_code=422, content={"detail": "invalid_request"})

    @app.get("/", include_in_schema=False)
    async def home():
        page = WEB_INDEX
        if app_name:
            brand = f'<meta name="runtime-application-name" content="{escape(app_name)}">'
            page = page.replace("</head>", f"  {brand}\n</head>", 1)
        return HTMLResponse(page, headers=WEB_HEADERS)

    @app.get("/health")
    async def health() -> dict[str, Literal["ok"]]:
        return {"status": "ok"}

    @app.get("/ready", include_in_schema=False)
    async def ready():
        if await upstream_ready(health_endpoint, search_timeout, search_transport):
            return {"status": "ready"}
        return JSONResponse(status_code=503, content={"status": "unavailable"})

    @app.post(
        "/api/analyze",
        responses={422: {"model": ErrorResponse}, 503: {"model": ErrorResponse}},
    )
    async def analyze(request: AnalyzeRequest) -> Analysis:
        try:
            hostname = analysis.validate_url(request.url)
        except ValueError:
            raise HTTPException(status_code=422, detail="invalid_url") from None
        result = inspect_link(request.url, hostname)
        if isinstance(result, AnalysisError):
            raise HTTPException(status_code=503, detail=result.reason)
        return result

    @app.post(
        "/api/search",
        responses={
            422: {"model": ErrorResponse},
            502: {"model": ErrorResponse},
            504: {"model": ErrorResponse},
        },
    )
    async def search(request: SearchRequest) -> SearchResponse:
        try:
            raw_results, has_more = await fetch_results(
                endpoint, request, search_timeout, search_transport
            )
        except SearchTimeout:
            raise HTTPException(status_code=504, detail="search_timeout") from None
        except SearchUnavailable:
            raise HTTPException(status_code=502, detail="search_unavailable") from None
        results = []
        targets = set()
        for raw in raw_results:
            if not isinstance(raw, dict):
                continue
            url = raw.get("url")
            if not isinstance(url, str) or len(url) > MAX_URL_LENGTH:
                continue
            try:
                url.encode("utf-8")
                hostname = analysis.validate_url(url)
            except ValueError:
                continue
            url, target = result_url(url, hostname)
            if target in targets:
                continue
            targets.add(target)
            results.append(
                SearchResult(
                    url=url,
                    title=plain_text(raw.get("title"), 300) or hostname,
                    snippet=plain_text(raw.get("content"), 600),
                    analysis=inspect_link(url, hostname),
                    sources=result_sources(raw),
                )
            )
            if len(results) == 20:
                break
        return SearchResponse(
            page=request.page,
            results=results,
            has_more=bool(results) and request.page < MAX_SEARCH_PAGE and has_more is not False,
        )

    @app.get("/{asset_name}", include_in_schema=False)
    async def web_asset(asset_name: str):
        if asset_name not in WEB_CONTENT:
            raise HTTPException(status_code=404)
        return Response(WEB_CONTENT[asset_name], media_type=WEB_ASSETS[asset_name], headers=WEB_HEADERS)

    return app


app = create_app()

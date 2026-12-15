import asyncio
import json
import unittest
from unittest.mock import patch
from urllib.parse import parse_qs

import httpx

from korun.main import create_app


class ApiTests(unittest.IsolatedAsyncioTestCase):
    def client(self, handler=None, *, timeout=8.0):
        if handler is None:
            def handler(request):
                self.fail(f"Unexpected outbound request: {request.method} {request.url}")

        app = create_app(
            searxng_url="http://searxng:8080",
            search_timeout=timeout,
            search_transport=httpx.MockTransport(handler),
        )
        client = httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://testserver")
        self.addAsyncCleanup(client.aclose)
        return client

    async def test_health_and_openapi(self):
        client = self.client()
        health = await client.get("/health")
        self.assertEqual(health.json(), {"status": "ok"})
        self.assertEqual(health.headers["cache-control"], "no-store")
        self.assertEqual((await client.get("/docs")).status_code, 404)
        paths = (await client.get("/openapi.json")).json()["paths"]
        self.assertEqual(set(paths), {"/health", "/api/analyze", "/api/search"})

    async def test_analyze_uses_local_catalog(self):
        client = self.client()
        official = await client.post("/api/analyze", json={"url": "https://www.turkiye.gov.tr/"})
        self.assertEqual(official.status_code, 200)
        self.assertEqual(official.json()["status"], "official")
        self.assertEqual(official.json()["hostname"], "www.turkiye.gov.tr")
        self.assertEqual(official.headers["cache-control"], "no-store")

        suspicious = await client.post(
            "/api/analyze", json={"url": "https://turkiye.gov.tr.giris.example/"}
        )
        self.assertEqual(suspicious.json()["status"], "suspicious")

        unknown = await client.post("/api/analyze", json={"url": "https://vatandas-rehberi.example"})
        self.assertEqual(unknown.json()["status"], "unknown")

        invalid = await client.post("/api/analyze", json={"url": "https://user@example.com/"})
        self.assertEqual(invalid.status_code, 422)
        self.assertEqual(invalid.json(), {"detail": "invalid_url"})
        self.assertEqual(invalid.headers["cache-control"], "no-store")

    async def test_search_posts_form_only_to_configured_service(self):
        calls = []

        def handler(request):
            calls.append(request)
            return httpx.Response(200, content=json.dumps({
                "query": "private upstream value",
                "results": [
                    {
                        "url": "https://www.turkiye.gov.tr/?keep=2",
                        "title": "<b>e-Devlet</b> &amp;\n hizmetleri",
                        "content": "İlk<br>satır<script>ignore me</script>  <em>son</em>",
                        "img_src": "https://example.com/no-request.png",
                    },
                    {"url": "javascript:alert(1)", "title": "javascript"},
                    {"url": "https://user@example.com", "title": "credentials"},
                    {"url": "https://example.com/\ud800", "title": "invalid Unicode"},
                    {"url": "//example.com/", "title": "relative"},
                    {"url": None, "title": "missing link"},
                    None,
                ],
            }).encode("utf-8"))

        client = self.client(handler)
        response = await client.post("/api/search", json={
            "query": "  e-Devlet giriş  ",
            "language": "en",
            "page": 3,
        })
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.headers["cache-control"], "no-store")
        self.assertEqual(len(calls), 1)
        [request] = calls
        self.assertEqual(str(request.url), "http://searxng:8080/search")
        self.assertEqual(request.method, "POST")
        self.assertEqual(request.headers["content-type"], "application/x-www-form-urlencoded")
        self.assertEqual(parse_qs(request.content.decode()), {
            "q": ["e-Devlet giriş"],
            "language": ["en"],
            "pageno": ["3"],
            "format": ["json"],
            "categories": ["general"],
        })

        self.assertEqual(set(response.json()), {"page", "results"})
        self.assertEqual(response.json()["page"], 3)
        [result] = response.json()["results"]
        self.assertEqual(set(result), {"url", "title", "snippet", "analysis"})
        self.assertEqual(result["url"], "https://www.turkiye.gov.tr/?keep=2")
        self.assertEqual(result["title"], "e-Devlet & hizmetleri")
        self.assertEqual(result["snippet"], "İlk satır son")
        self.assertEqual(result["analysis"]["status"], "official")

    async def test_search_defaults_and_empty_success(self):
        def handler(request):
            form = parse_qs(request.content.decode())
            self.assertEqual(form["language"], ["tr"])
            self.assertEqual(form["pageno"], ["1"])
            return httpx.Response(200, json={"results": []})

        response = await self.client(handler).post("/api/search", json={"query": "merhaba"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"page": 1, "results": []})

    async def test_search_result_limits(self):
        raw = {
            "url": "https://ordinary.example",
            "title": "a" * 301,
            "content": "b" * 601,
        }
        client = self.client(lambda _: httpx.Response(200, json={"results": [raw] * 21}))
        response = await client.post("/api/search", json={"query": "merhaba"})
        results = response.json()["results"]
        self.assertEqual(len(results), 20)
        self.assertEqual(len(results[0]["title"]), 300)
        self.assertEqual(len(results[0]["snippet"]), 600)

    async def test_validation_errors_never_echo_input(self):
        client = self.client()
        marker = "private-search-example"
        cases = [
            {"query": " "},
            {"query": marker * 100},
            {"query": 12},
            {"query": marker, "language": "fr"},
            {"query": marker, "page": 0},
            {"query": marker, "page": 11},
            {"query": marker, "page": "2"},
            {"query": marker, "page": True},
            {"query": marker, "upstream_url": "http://example.com"},
        ]
        with self.assertNoLogs(level="WARNING"):
            for body in cases:
                with self.subTest(body=body):
                    response = await client.post("/api/search", json=body)
                    self.assertEqual(response.status_code, 422)
                    self.assertEqual(response.json(), {"detail": "invalid_request"})
                    self.assertEqual(response.headers["cache-control"], "no-store")
            for body in (b'{"query":"private-search-example"', b'{"query":"\\ud800"}'):
                response = await client.post(
                    "/api/search", content=body, headers={"Content-Type": "application/json"}
                )
                self.assertEqual(response.status_code, 422)
                self.assertEqual(response.json(), {"detail": "invalid_request"})

    async def test_search_failure_is_generic_and_does_not_follow_redirect(self):
        marker = "private-upstream-error"
        too_large = b'{"results":[]}' + b" " * 2_000_000
        cases = [
            httpx.Response(200, text=marker),
            httpx.Response(200, json={"results": marker}),
            httpx.Response(200, content=too_large),
            httpx.Response(503, json={"query": marker}),
            httpx.Response(307, headers={"Location": "https://external.example/" + marker}),
            httpx.ConnectError(marker),
        ]
        for upstream in cases:
            with self.subTest(upstream=type(upstream).__name__):
                def handler(request):
                    self.assertEqual(str(request.url), "http://searxng:8080/search")
                    if isinstance(upstream, Exception):
                        raise upstream
                    return upstream

                client = self.client(handler)
                with self.assertLogs("httpx", level="INFO") as logs:
                    response = await client.post("/api/search", json={"query": marker})
                self.assertEqual(response.status_code, 502)
                self.assertEqual(response.json(), {"detail": "search_unavailable"})
                self.assertEqual(response.headers["cache-control"], "no-store")
                self.assertNotIn(marker, "\n".join(logs.output))

    async def test_search_timeout_is_distinct(self):
        async def handler(_request):
            await asyncio.sleep(1)
            self.fail("The upstream request was not cancelled")

        response = await self.client(handler, timeout=0.01).post(
            "/api/search", json={"query": "private-timeout"}
        )
        self.assertEqual(response.status_code, 504)
        self.assertEqual(response.json(), {"detail": "search_timeout"})
        self.assertEqual(response.headers["cache-control"], "no-store")

    async def test_analysis_failure_preserves_search_result(self):
        client = self.client(lambda _: httpx.Response(200, json={
            "results": [{"url": "https://vatandas-rehberi.example", "title": "Vatandaş rehberi"}],
        }))
        with patch("korun.main.analysis.analyze_url", side_effect=RuntimeError("private-error")):
            with self.assertNoLogs(level="WARNING"):
                search = await client.post("/api/search", json={"query": "private-query"})
                analyze = await client.post("/api/analyze", json={"url": "https://www.turkiye.gov.tr"})
        self.assertEqual(search.status_code, 200)
        [result] = search.json()["results"]
        self.assertEqual(result["title"], "Vatandaş rehberi")
        self.assertEqual(result["analysis"], {
            "status": "error",
            "hostname": "vatandas-rehberi.example",
            "reason": "analysis_unavailable",
        })
        self.assertEqual(analyze.status_code, 503)
        self.assertEqual(analyze.json(), {"detail": "analysis_unavailable"})
        self.assertEqual(analyze.headers["cache-control"], "no-store")

    async def test_successful_queries_leave_no_shared_upstream_cookies(self):
        marker = "private-successful-query"

        def handler(request):
            self.assertNotIn("cookie", request.headers)
            return httpx.Response(
                200,
                headers={"Set-Cookie": "search=previous-request"},
                json={"query": marker, "results": []},
            )

        client = self.client(handler)
        with self.assertLogs("httpx", level="INFO") as logs:
            for _ in range(2):
                response = await client.post("/api/search", json={"query": marker})
                self.assertNotIn(marker, response.text)
                self.assertEqual(response.status_code, 200)
        self.assertNotIn(marker, "\n".join(logs.output))

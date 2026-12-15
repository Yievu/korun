import asyncio
import json
import unittest
from unittest.mock import patch
from urllib.parse import parse_qs

import httpx

from korun.main import create_app


class ApiTests(unittest.IsolatedAsyncioTestCase):
    def client(self, handler=None, *, timeout=8.0, base_url="http://searxng:8080"):
        if handler is None:
            def handler(request):
                self.fail(f"Unexpected outbound request: {request.method} {request.url}")

        app = create_app(
            searxng_url=base_url,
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

    async def test_readiness_checks_only_internal_health_without_a_query(self):
        def handler(request):
            self.assertEqual(request.method, "GET")
            self.assertEqual(str(request.url), "http://searxng:8080/prefix/healthz")
            self.assertEqual(request.content, b"")
            self.assertNotIn("cookie", request.headers)
            return httpx.Response(200, text="OK")

        client = self.client(handler, base_url="http://searxng:8080/prefix/")
        response = await client.get("/ready", headers={"Cookie": "private-name=private-value"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ready"})
        self.assertEqual(response.headers["cache-control"], "no-store")

    async def test_readiness_is_unavailable_during_upstream_errors(self):
        for upstream in (
            httpx.Response(404, text="upstream response"),
            httpx.Response(302, headers={"Location": "https://external.example/healthz"}),
            httpx.ConnectError("private upstream error"),
        ):
            with self.subTest(upstream=upstream):
                def handler(request):
                    self.assertEqual(str(request.url), "http://searxng:8080/healthz")
                    if isinstance(upstream, Exception):
                        raise upstream
                    return upstream

                response = await self.client(handler).get("/ready")
                self.assertEqual(response.status_code, 503)
                self.assertEqual(response.json(), {"status": "unavailable"})
                self.assertEqual(response.headers["cache-control"], "no-store")

        async def slow_handler(_request):
            await asyncio.sleep(1)
            self.fail("The readiness check was not cancelled")

        response = await self.client(slow_handler, timeout=0.01).get("/ready")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {"status": "unavailable"})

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
            "safesearch": ["2"],
        })

        self.assertEqual(set(response.json()), {"page", "results", "has_more"})
        self.assertEqual(response.json()["page"], 3)
        self.assertIs(response.json()["has_more"], True)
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
            self.assertEqual(form["safesearch"], ["2"])
            return httpx.Response(200, json={"results": []})

        response = await self.client(handler).post("/api/search", json={"query": "merhaba"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"page": 1, "results": [], "has_more": False})

    async def test_next_page_signals_respect_results_and_maximum_page(self):
        result = {"url": "https://example.org"}
        cases = (
            (2, {"results": [result], "has_more": False}, False),
            (2, {"results": [result], "has_more": True}, True),
            (10, {"results": [result], "has_more": True}, False),
            (3, {"results": [], "has_more": True}, False),
            (3, {"results": [{"url": "javascript:alert(1)"}]}, False),
        )
        for page, payload, expected in cases:
            with self.subTest(page=page, upstream=payload):
                def handler(request):
                    self.assertEqual(parse_qs(request.content.decode())["safesearch"], ["0"])
                    return httpx.Response(200, json=payload)

                response = await self.client(handler).post(
                    "/api/search", json={"query": "query", "page": page, "safe_search": False}
                )
                self.assertEqual(response.status_code, 200)
                self.assertIs(response.json()["has_more"], expected)

    async def test_tracking_cleanup_deduplicates_and_preserves_other_query_data(self):
        urls = [
            "https://www.turkiye.gov.tr/?utm_source=test&return=%2Fpanel%2Fa&x=01&x=&fbclid=a#entry",
            "https://WWW.TURKIYE.GOV.TR:443/?return=%2Fpanel%2Fa&x=01&x=&gclid=b#entry",
            "https://example.org/signed?X-Amz-Signature=ABC&gclid=preserve",
            "https://example.org/hmac?utm_medium=test&%73ig=ABC&retain=foo+bar",
            "https://example.org/legacy?other=alpha;utm_source=preserve",
            "https://example.org/malformed?other=%zz&utm_source=preserve",
            "https://example.org/encoded?%75tm_source=x&source=preserve&ref=guide",
            "https://example.org/target?utm_source=remove#section",
            "https://example.org/target#second-section",
            "http://example.org/target#section",
        ]
        client = self.client(lambda _: httpx.Response(200, json={
            "results": [{"url": url, "title": f"Result {index}"} for index, url in enumerate(urls)],
        }))
        response = await client.post("/api/search", json={"query": "merhaba"})
        self.assertEqual(response.status_code, 200)
        results = response.json()["results"]
        self.assertEqual([result["url"] for result in results], [
            "https://www.turkiye.gov.tr/?return=%2Fpanel%2Fa&x=01&x=#entry",
            *urls[2:6],
            "https://example.org/encoded?source=preserve&ref=guide",
            "https://example.org/target#section",
            *urls[8:],
        ])
        self.assertEqual(results[0]["title"], "Result 0")
        self.assertEqual(results[0]["analysis"]["status"], "official")

    async def test_source_names_are_optional_plain_text_and_limited(self):
        client = self.client(lambda _: httpx.Response(200, json={"results": [
            {"url": "https://example.org/1", "engine": "google"},
            {
                "url": "https://example.org/2",
                "engines": [
                    "<b>Brave</b>", "brave", "duckduckgo web", 17, None,
                    "<script>ignored</script>", "hidden\u202e", "https://example.org",
                    "another", "a" * 61, "bing", "unneeded",
                ],
                "engine": "unneeded as well",
            },
            {"url": "https://example.org/3", "engine": "<img src=x>"},
        ]}))
        response = await client.post("/api/search", json={"query": "merhaba"})
        first, second, third = response.json()["results"]
        self.assertEqual(first["sources"], ["google"])
        self.assertEqual(second["sources"], ["Brave", "duckduckgo web", "another", "a" * 60, "bing"])
        self.assertNotIn("sources", third)

    async def test_partial_engine_failure_keeps_results(self):
        client = self.client(lambda _: httpx.Response(200, json={
            "results": [{"url": "https://example.org", "engine": "brave"}],
            "unresponsive_engines": [["google", "CAPTCHA"]],
        }))
        response = await client.post("/api/search", json={"query": "merhaba"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["results"]), 1)
        self.assertNotIn("CAPTCHA", response.text)

    async def test_search_result_limits(self):
        raw = {
            "url": "https://ordinary.example",
            "title": "a" * 301,
            "content": "b" * 601,
        }
        upstream_results = [{**raw, "url": raw["url"] + f"/{index}"} for index in range(21)]
        client = self.client(lambda _: httpx.Response(200, json={"results": upstream_results}))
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
            {"query": marker, "safe_search": "true"},
            {"query": marker, "safe_search": 1},
            {"query": marker, "safe_search": None},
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
            httpx.Response(200, json={"results": [], "unresponsive_engines": [[marker, "CAPTCHA"]]}),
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

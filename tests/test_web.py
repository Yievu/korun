import unittest
from unittest.mock import patch

import httpx

from korun.main import create_app


class WebTests(unittest.IsolatedAsyncioTestCase):
    def client(self, *, app_name=""):
        def fail_on_upstream(request):
            self.fail(f"Unexpected upstream request: {request.method} {request.url}")

        with patch.dict("os.environ", {"APP_NAME": app_name}):
            app = create_app(
                searxng_url="http://searxng:8080",
                search_transport=httpx.MockTransport(fail_on_upstream),
            )
        client = httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://testserver"
        )
        self.addAsyncCleanup(client.aclose)
        return client

    async def test_home_uses_relative_assets_and_same_origin_requests(self):
        response = await self.client().get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("text/html", response.headers["content-type"])
        self.assertEqual(response.headers["cache-control"], "no-store")
        self.assertEqual(response.headers["referrer-policy"], "no-referrer")
        self.assertIn("connect-src 'self'", response.headers["content-security-policy"])
        self.assertIn("form-action 'none'", response.headers["content-security-policy"])
        for path in ("style.css", "app.js", "directory.js", "owl.png", "favicon.ico"):
            self.assertIn(f'"./{path}"', response.text)
        self.assertIn('lang="tr"', response.text)

    async def test_home_uses_configured_brand_as_text(self):
        client = self.client(app_name='Yeni & "Güvenli" <ad>')
        response = await client.get("/")
        self.assertIn(
            'name="runtime-application-name" content="Yeni &amp; &quot;Güvenli&quot; &lt;ad&gt;"',
            response.text,
        )
        schema = (await client.get("/openapi.json")).json()
        self.assertEqual(schema["info"]["title"], 'Yeni & "Güvenli" <ad>')

    async def test_only_listed_web_assets_are_served(self):
        client = self.client()
        assets = {
            "style.css": "text/css",
            "app.js": "text/javascript",
            "directory.js": "text/javascript",
            "owl.png": "image/png",
            "favicon.ico": "image/x-icon",
            "shore.webp": "image/webp",
            "shore-mobile.webp": "image/webp",
            "ui.woff2": "font/woff2",
            "ui-ext.woff2": "font/woff2",
        }
        for path, media_type in assets.items():
            with self.subTest(path=path):
                response = await client.get(f"/{path}")
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.headers["content-type"].split(";")[0], media_type)
                self.assertEqual(response.headers["x-content-type-options"], "nosniff")
                self.assertTrue(response.content)
        for path in ("/index.html", "/main.py", "/catalog.json", "/web/owl.png", "/%2e%2e%2fmain.py"):
            with self.subTest(path=path):
                self.assertEqual((await client.get(path)).status_code, 404)

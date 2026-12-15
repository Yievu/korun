import unittest

from korun.analysis import analyze_url, validate_url


class ValidateUrlTests(unittest.TestCase):
    def test_returns_canonical_ascii_hostname(self):
        self.assertEqual(validate_url("HTTPS://WWW.TURKIYE.GOV.TR/path"), "www.turkiye.gov.tr")
        self.assertEqual(validate_url("https://bücher.de"), "xn--bcher-kva.de")

    def test_rejects_invalid_urls(self):
        invalid = [
            "", "//example.com", "ftp://example.com", "https:///path",
            "https://user@example.com", "https://example.com\\@evil.test",
            "https://example .com", "https://example.com\n", "https://example.com:",
            "https://example.com:99999", "https://bad..example", "https://_bad.example",
            "https://example.com/\ud800",
        ]
        for value in invalid:
            with self.subTest(value=value), self.assertRaises(ValueError):
                validate_url(value)


class AnalyzeUrlTests(unittest.TestCase):
    def test_plan_examples(self):
        official = analyze_url("https://www.turkiye.gov.tr")
        self.assertEqual(official["status"], "official")
        self.assertEqual(official["organization"], "e-Devlet Kapısı")
        self.assertEqual(official["source"], "https://www.turkiye.gov.tr/bilgilendirme?konu=guvenlik")
        self.assertEqual(official["verified_at"], "2026-12-15")
        idn_official = analyze_url("https://www.türkiye.gov.tr")
        self.assertEqual(idn_official["hostname"], "www.xn--trkiye-3ya.gov.tr")
        self.assertEqual(idn_official["status"], "official")
        self.assertEqual(analyze_url("https://giris.turkiye.gov.tr")["status"], "official")

        deceptive = analyze_url("https://turkiye.gov.tr.giris.example")
        self.assertEqual(deceptive["status"], "suspicious")
        self.assertEqual(deceptive["domain"], "giris.example")
        self.assertEqual(deceptive["reason"], "brand_in_subdomain")
        self.assertEqual(deceptive["organization"], "e-Devlet Kapısı")
        self.assertEqual(deceptive["source"], "https://www.turkiye.gov.tr/bilgilendirme?konu=guvenlik")
        self.assertEqual(deceptive["verified_at"], "2026-12-15")

        unknown = analyze_url("https://vatandas-rehberi.example")
        self.assertEqual(unknown["status"], "unknown")
        self.assertEqual(unknown["domain"], "vatandas-rehberi.example")

    def test_catalog_match_is_exact_not_inherited_by_subdomains(self):
        result = analyze_url("https://login.turkiye.gov.tr")
        self.assertEqual(result["status"], "unknown")
        self.assertIsNone(result["organization"])

    def test_limited_typo_and_idn_detection(self):
        self.assertEqual(analyze_url("https://turkiya.com")["reason"], "lookalike_domain")
        # Cyrillic small i in an IDN label resembles the known Turkish brand.
        self.assertEqual(analyze_url("https://turkіye.com")["reason"], "lookalike_domain")
        for short_label in ("ptt.com", "sgk.example", "gib.com", "meb.com"):
            with self.subTest(short_label=short_label):
                self.assertEqual(analyze_url("https://" + short_label)["status"], "unknown")

    def test_benign_mentions_are_not_flagged(self):
        for url in (
            "https://news.example/article/turkiye.gov.tr",
            "https://turkishairlines.com",
            "https://vatandas-rehberi.example",
        ):
            with self.subTest(url=url):
                self.assertEqual(analyze_url(url)["status"], "unknown")

    def test_result_shape_is_stable(self):
        result = analyze_url("https://example.org")
        self.assertEqual(set(result), {
            "status", "hostname", "domain", "reason", "organization", "source", "verified_at"
        })


if __name__ == "__main__":
    unittest.main()

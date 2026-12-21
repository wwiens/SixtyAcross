import hashlib
import json
import re
import unittest
from unittest.mock import patch

from app import app, ROOT, catalogue, personal, release


class SiteTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    GUIDE = ("/", "/parts", "/code", "/print", "/assembly", "/help")
    LEGACY = ("/faces", "/firmware")

    def test_guide_hides_legacy_urls(self):
        for path in self.GUIDE:
            page = self.client.get(path)
            self.assertEqual(page.status_code, 200, path)
            for link in re.findall(r'(?:src|href)="([^"]*)"', page.text):
                self.assertFalse(link.startswith(self.LEGACY), (path, link))
            self.assertNotIn("X-Robots-Tag", page.headers)
        for path in self.LEGACY + ("/firmware/download", "/faces/" + catalogue[0]["id"] + ".ltface"):
            with self.client.get(path) as response:
                self.assertEqual(response.status_code, 200, path)
                self.assertEqual(response.headers["X-Robots-Tag"], "noindex")

    def test_pages(self):
        for path in self.GUIDE + self.LEGACY:
            page = self.client.get(path)
            self.assertEqual(page.status_code, 200)
            self.assertNotIn("/studio", page.text)
            for link in re.findall(r'(?:src|href)="(/[^"]*)"', page.text):
                with self.client.get(link) as response:
                    self.assertEqual(response.status_code, 200, link)
        self.assertEqual(self.client.get("/studio").status_code, 404)
        self.assertEqual(self.client.post("/api/faces/download").status_code, 404)
        self.assertEqual(self.client.get("/").text.count("data-dot="), 11)

    def test_downloads(self):
        self.assertEqual({f["id"] for f in catalogue}, {p.stem for p in (ROOT/"faces").glob("*.ltface")})
        for face in catalogue:
            with self.client.get("/faces/" + face["id"] + ".ltface") as result:
                self.assertEqual(hashlib.sha256(result.data).hexdigest(), face["sha256"])
                self.assertIn("attachment", result.headers["Content-Disposition"])
        with self.client.get("/firmware/download") as result:
            self.assertEqual(hashlib.sha256(result.data).hexdigest(), release["digest"])

    @unittest.skipUnless((personal/"catalogue.json").exists(), "local collection only")
    def test_personal_files(self):
        items = json.loads((personal/"catalogue.json").read_text())
        self.assertNotIn('data-group="Private"', self.client.get("/faces").text)
        for item in items:
            for ext in (".ltface", ".webp"):
                url = "/faces/" + item["id"] + ext
                self.assertEqual(self.client.get(url).status_code, 404)
                with patch.dict(app.config, PERSONAL_LIBRARY=items):
                    with self.client.get(url) as result:
                        self.assertEqual(result.status_code, 200)
                        self.assertIn("no-store", result.headers["Cache-Control"])
                        if ext == ".ltface":
                            self.assertEqual(hashlib.sha256(result.data).hexdigest(), item["sha256"])
                    for headers in ({"Host":"example.com"}, {"Forwarded":"for=localhost"},
                                    {"Sec-Fetch-Site":"cross-site"}):
                        self.assertEqual(self.client.get(url, headers=headers).status_code, 404)

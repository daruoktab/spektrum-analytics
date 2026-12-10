"""Exercise the same JSON/HTTP contract that Pages and the VM UI use."""

import os
import tempfile
import unittest
from contextlib import contextmanager
from pathlib import Path
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from . import app as service
from . import gemini, uploads
from .access import access_code
from .upload_decisions import UploadPlan


@contextmanager
def mock_online_engine():
    """Exercise the real readiness gate/cache without allowing SDK network calls."""
    gemini.readiness.reset()
    try:
        with (
            patch.dict(os.environ, GEMINI_API_KEY="test-no-network"),
            patch.object(gemini, "probe_provider") as probe,
            patch.object(gemini.genai, "Client", side_effect=AssertionError("Unexpected provider call")),
        ):
            yield probe
    finally:
        gemini.readiness.reset()


def fake_embeddings(texts):
    return [[0.01] * uploads.DIM for _ in texts]


class WebTest(unittest.TestCase):
    def test_native_pdf_export_contains_one_heading_per_page_without_ocr(self):
        from .test_ingest_media import excerpt_pdf

        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(service, "database", Path(folder) / "db"),
            patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="test-only"),
            mock_online_engine(),
            patch.object(uploads, "organize_page", side_effect=lambda client, model, n, body: body),
            patch.object(uploads, "select_figures", return_value={}),
            patch.object(uploads, "embed", side_effect=fake_embeddings),
            patch.object(
                uploads,
                "ocr",
                side_effect=AssertionError("Native text must not use OCR"),
            ),
            TestClient(service.app) as http,
        ):
            owner = {"Authorization": "Bearer test-only", "X-Chat-Token": "a" * 64}
            result = http.post(
                "/api/uploads",
                headers=owner | {"X-Filename": "laporan.pdf"},
                content=excerpt_pdf(page_count=2),
            )
            self.assertEqual(result.status_code, 200, result.text)
            doc = {"doc": result.json()["doc"]}
            preview = http.post("/api/uploads/read", headers=owner, json=doc).json()
            self.assertEqual(preview["components"], {"pages": 2})
            self.assertTrue(all(p["method"] == "Markdown" for p in preview["passages"]))
            self.assertEqual(preview["markdown"].count("## Halaman"), 2)
            self.assertIn("Judul halaman 2", preview["markdown"])

    def test_upload_library_opens_only_originals_from_this_conversation(self):
        source = b"Wilayah,Unit\nUtara,13\nSelatan,21"
        with (
            mock_online_engine(),
            patch.object(uploads, "embed", side_effect=fake_embeddings),
            tempfile.TemporaryDirectory() as folder,
            patch.object(service, "database", Path(folder) / "db"),
            patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="test-only"),
            TestClient(service.app) as http,
        ):
            owner = {"Authorization": "Bearer test-only", "X-Chat-Token": "a" * 64}
            other = owner | {"X-Chat-Token": "b" * 64}
            self.assertEqual(
                http.post("/api/uploads/library", headers=owner).json(), []
            )
            response = http.post(
                "/api/uploads",
                headers=owner | {"X-Filename": "wilayah.csv"},
                content=source,
            )
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(response.json()["model"], uploads.MODEL)
            doc = {"doc": response.json()["doc"]}
            self.assertEqual(
                http.post("/api/uploads/library", headers=owner).json()[0]["name"],
                "wilayah.csv",
            )
            preview = http.post("/api/uploads/read", headers=owner, json=doc).json()
            self.assertTrue(preview["has_original"])
            self.assertIn("Utara", preview["passages"][0]["body"])
            self.assertEqual(
                preview["passages"][0]["grid"]["header"], ["Wilayah", "Unit"]
            )
            self.assertEqual(
                preview["passages"][0]["grid"]["rows"][1], ["Selatan", "21"]
            )
            markdown = (
                "# Ringkasan\n\n1. **Utara**\n2. Selatan\n\n```text\n| contoh |\n```\n"
            )
            attachment = http.post(
                "/api/uploads",
                headers=owner | {"X-Filename": "laporan.md"},
                content=markdown.encode("utf-16"),
            ).json()
            selection = {"doc": attachment["doc"]}
            self.assertEqual(
                http.post("/api/uploads/read", headers=owner, json=selection).json()[
                    "markdown"
                ],
                markdown,
            )
            self.assertEqual(
                http.post(
                    "/api/uploads/read", headers=other, json=selection
                ).status_code,
                404,
            )
            self.assertEqual(
                http.post("/api/uploads/original", headers=owner, json=doc).content,
                source,
            )
            self.assertEqual(
                http.post("/api/uploads/library", headers=other).json(), []
            )
            for route in ["read", "original"]:
                self.assertEqual(
                    http.post(
                        "/api/uploads/" + route, headers=other, json=doc
                    ).status_code,
                    404,
                )
            self.assertFalse(hasattr(service.app.state, "store"))
            self.assertEqual(
                http.post("/api/uploads/clear", headers=owner).status_code, 200
            )
            self.assertEqual(
                http.post("/api/uploads/original", headers=owner, json=doc).status_code,
                404,
            )

    def test_access_code_setting_and_compatibility(self):
        with patch.dict(os.environ, INTERVIEW_CODE="previous", clear=True):
            self.assertEqual(access_code(), "previous")
            with patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="current"):
                self.assertEqual(access_code(), "current")
            with patch.dict(os.environ, SPEKTRUM_ACCESS_CODE=""):
                self.assertEqual(access_code(), "")

    def test_pages_status_preflight(self):
        hosted = FastAPI()
        origin = "https://portfolio.example"
        service.configure_pages_cors(hosted, origin)
        hosted.mount("/", service.app)
        with TestClient(hosted) as http:
            preflight = http.options(
                "/api/status",
                headers={
                    "Origin": origin,
                    "Access-Control-Request-Method": "GET",
                    "Access-Control-Request-Headers": "Authorization",
                },
            )
            self.assertEqual(preflight.status_code, 200, preflight.text)
            self.assertEqual(preflight.headers["access-control-allow-origin"], origin)
            status = http.get("/api/status", headers={"Origin": origin})
            self.assertEqual(status.headers["access-control-allow-origin"], origin)
            self.assertEqual(status.json()["engine"], "SurrealDB embedded")

    def test_empty_workspace_starts_without_public_files_or_corpus(self):
        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(service, "database", Path(folder) / "isolated"),
            patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="test-only", PAGES_ORIGIN=""),
            mock_online_engine(),
            patch.object(uploads, "decide_upload", return_value=UploadPlan("needs_documents", "stub")),
            TestClient(service.create_app(public_root=Path(folder))) as http,
        ):
            owner = {"Authorization": "Bearer test-only", "X-Chat-Token": "a" * 64}
            self.assertTrue(http.get("/api/status").json()["uploads"])
            self.assertEqual(http.post("/api/ready", headers=owner).status_code, 200)
            self.assertEqual(http.post("/api/uploads/library", headers=owner).json(), [])
            question = {"question": "Give the trend from the local report."}
            answer = http.post("/api/uploads/ask", headers=owner, json=question)
            self.assertEqual(answer.status_code, 200, answer.text)
            self.assertEqual(answer.json()["evidence"], [])
            rejected = http.post("/api/uploads/ask", headers=owner, json=question | {"corpus": {}})
            self.assertEqual(rejected.status_code, 422)
            self.assertFalse((Path(folder) / "isolated").exists())
            self.assertFalse((Path(folder) / "data").exists())

    def test_only_allowlisted_ui_routes_can_read_dropped_files(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "public-assets.txt").write_text("index.html\nlib/viewer.js\n", encoding="utf8")
            allowed = {"docs/index.html": "Public home", "docs/lib/viewer.js": "// public script"}
            blocked = [
                "docs/local-report.pdf", "docs/presentation.html", "docs/lib/hidden.js",
                "docs/data/reference/report.txt", "data/raw/report.xlsx", "data/reference/report.txt",
                "data/index/seed.json", "catatan-lokal/report.txt",
            ]
            for name, body in allowed.items() | {(name, "NOT PUBLIC") for name in blocked}:
                file = root / name
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_text(body, encoding="utf8")

            with (
                patch.object(service, "database", root / "isolated"),
                patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="test-only", PAGES_ORIGIN=""),
                TestClient(service.create_app(public_root=root)) as http,
            ):
                for route in ("/", "/index.html", "/lib/viewer.js"):
                    self.assertEqual(http.get(route).status_code, 200)
                    self.assertEqual(http.head(route).content, b"")
                self.assertEqual(http.get("/").text, allowed["docs/index.html"])
                blocked_routes = blocked + [name.removeprefix("docs/") for name in blocked]
                for route in (*blocked_routes, "evidence/report.txt", "api/ask", "api/timeseries"):
                    with self.subTest(route=route):
                        for method in ("GET", "HEAD", "POST"):
                            response = http.request(method, "/" + route, headers={"Authorization": "Bearer test-only"})
                            self.assertEqual(response.status_code, 404, response.text)
                for name in blocked:
                    self.assertEqual((root / name).read_text(encoding="utf8"), "NOT PUBLIC")

    def test_allowlisted_asset_must_not_resolve_to_local_material(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            outside = root / "local.txt"
            outside.write_text("NOT PUBLIC", encoding="utf8")
            (root / "public-assets.txt").write_text("index.html\n", encoding="utf8")
            (root / "docs").mkdir()
            try:
                (root / "docs/index.html").symlink_to(outside)
            except OSError as error:
                self.skipTest(f"Symlink creation is unavailable: {error}")
            with (
                patch.object(service, "database", root / "isolated"),
                patch.dict(os.environ, PAGES_ORIGIN=""),
                TestClient(service.create_app(public_root=root)) as http,
            ):
                self.assertEqual(http.get("/").status_code, 404)
                self.assertEqual(http.get("/index.html").status_code, 404)

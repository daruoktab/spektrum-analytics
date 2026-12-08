"""Exercise the same JSON/HTTP contract that Pages and the VM UI use."""

import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from . import app as service
from .access import access_code
from .gemini import ProviderUnavailable
from .store import EvidenceQueryError


class WebTest(unittest.TestCase):
    def test_native_pdf_export_contains_one_heading_per_page_without_ocr(self):
        from . import uploads
        from .test_ingest_media import excerpt_pdf

        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(service, "database", Path(folder) / "db"),
            patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="test-only"),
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
            self.assertIsNone(service.app.state.store)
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

    def test_quarter_end_series_and_chat(self):
        from .timeseries import DATA

        source_data = json.loads(DATA.read_bytes())
        scope = {
            "intent": "compare",
            "ticker": "EXCL",
            "metric": "revenue",
            "year": 2025,
        }
        auth = {"Authorization": "Bearer test-only"}
        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(service, "database", Path(folder) / "db"),
            patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="test-only"),
            patch.object(
                service,
                "DecisionAgent",
                side_effect=AssertionError("Unexpected model call"),
            ),
            TestClient(service.app) as http,
        ):

            def series(start, end):
                return http.post(
                    "/api/timeseries", headers=auth, json={"start": start, "end": end}
                )

            self.assertEqual(http.post("/api/timeseries", json={}).status_code, 401)
            all_points = series("2025-06-30", "2026-06-30").json()
            self.assertEqual(all_points["observations"], source_data["observations"])
            self.assertEqual(all_points["source"], source_data["source"])
            self.assertEqual(
                series("2025-06-30", "2025-06-30").json()["observations"],
                source_data["observations"][:1],
            )
            self.assertEqual(
                series("2025-07-01", "2025-08-31").json()["observations"], []
            )
            self.assertEqual(series("2026-06-30", "2026-03-31").status_code, 422)
            question = "Bagaimana tren ARPU Telkomsel?"
            ask = {"question": question, "context": scope, "trail": {"excel": scope}}
            result = http.post("/api/ask", headers=auth, json=ask).json()
            self.assertEqual(result["routing"]["source"], "timeseries")
            self.assertEqual(result["plan"]["intent"], "timeseries")
            self.assertIn("4,7", result["result"]["text"])
            self.assertEqual(result["trail"]["excel"]["ticker"], "EXCL")
            self.assertEqual(result["trail"]["pages"][0]["page"], 10)
            follow = http.post(
                "/api/ask",
                headers=auth,
                json=ask
                | {"previousQuestion": question, "question": "Kalau tahun 2026?"},
            ).json()
            self.assertEqual(
                [row[0] for row in follow["result"]["items"]], ["Q1 2026", "Q2 2026"]
            )
            self.assertIn("0,9", follow["result"]["text"])
            unavailable = http.post(
                "/api/ask",
                headers=auth,
                json=ask | {"question": "Tren ARPU Telkomsel tahun 2024?"},
            ).json()
            self.assertEqual(unavailable["plan"]["intent"], "unknown")

    def test_authentication_offline_ranking_and_evidence(self):
        plan = {
            "intent": "ranking",
            "ranking_basis": "change",
            "ticker": "EXCL",
            "metric": "revenue",
            "year": 2025,
        }
        payload = {
            "question": "Urutkan kenaikan nominal pendapatan",
            "context": plan,
            "preview_plan": plan,
        }
        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(service, "database", Path(folder) / "db"),
            patch.dict(os.environ, GEMINI_API_KEY="", SPEKTRUM_ACCESS_CODE="test-only"),
            TestClient(service.app) as http,
        ):
            self.assertEqual(
                http.get("/api/status").json()["engine"], "SurrealDB embedded"
            )
            self.assertEqual(http.post("/api/ask", json=payload).status_code, 401)
            auth = {"Authorization": "Bearer test-only"}
            response = http.post("/api/ask", headers=auth, json=payload)
            self.assertEqual(response.status_code, 200, response.text)
            out = response.json()
            self.assertEqual(out["routing"]["source"], "local_rules")
            self.assertEqual(len(out["result"]["citations"]), 10)
            ranking_trail = out["trail"]
            doc = {
                "intent": "document",
                "ticker": "MTEL",
                "metric": "revenue",
                "year": 2025,
            }
            response = http.post(
                "/api/ask",
                headers=auth,
                json={
                    "context": plan,
                    "preview_plan": doc,
                    "question": "PaaS dan energi MTEL?",
                    "trail": ranking_trail,
                },
            )
            self.assertEqual(response.status_code, 200, response.text)
            out = response.json()
            self.assertIn(3, [c["page"] for c in out["result"]["citations"]])
            self.assertIn("Mode lokal", out["result"]["notes"][0])
            response = http.post(
                "/api/ask",
                headers=auth,
                json={
                    "context": doc,
                    "question": "Buka sumber [1]",
                    "trail": out["trail"],
                },
            )
            self.assertEqual(response.json()["routing"]["source"], "previous_evidence")
            replay = http.post(
                "/api/ask",
                headers=auth,
                json={
                    "context": doc,
                    "question": "Kembali ke Excel tadi",
                    "trail": response.json()["trail"],
                },
            )
            self.assertEqual(replay.status_code, 200, replay.text)
            self.assertEqual(len(replay.json()["result"]["citations"]), 10)
            self.assertEqual(http.get("/").status_code, 200)
            self.assertEqual(http.get("/.env").status_code, 404)
            with (
                patch.dict(os.environ, GEMINI_API_KEY="offline", MODEL_ID="offline"),
                patch.object(service, "DecisionAgent") as agent,
            ):
                agent.return_value.decide.side_effect = ProviderUnavailable("offline")
                fallback = http.post("/api/ask", headers=auth, json=payload)
                self.assertEqual(fallback.status_code, 200, fallback.text)
                out = fallback.json()
                self.assertEqual(
                    out["routing"],
                    {"source": "local_rules", "fallback": "gemini_unavailable"},
                )
                self.assertEqual(len(out["result"]["citations"]), 10)
                self.assertEqual(
                    http.post(
                        "/api/ask", headers=auth, json=payload | {"preview_plan": None}
                    ).status_code,
                    502,
                )
                with (
                    patch.object(
                        service, "run", side_effect=EvidenceQueryError("offline")
                    ),
                    self.assertLogs(service.logger, "ERROR"),
                ):
                    unavailable = http.post("/api/ask", headers=auth, json=payload)
                self.assertEqual(unavailable.status_code, 503)
                self.assertIn("Indeks", unavailable.json()["detail"])

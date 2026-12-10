"""Exercise the same JSON/HTTP contract that Pages and the VM UI use."""

import json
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
from .gemini import ProviderUnavailable
from .schema import Interpretation, Plan
from .store import EvidenceQueryError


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
            mock_online_engine(),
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

    def test_authentication_agent_ranking_and_evidence(self):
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
            # A contradictory browser preview must never determine the result.
            "preview_plan": plan | {"intent": "unknown", "ranking_basis": "value"},
        }
        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(service, "database", Path(folder) / "db"),
            patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="test-only"),
            mock_online_engine() as metadata,
            patch.object(service, "DecisionAgent") as factory,
            TestClient(service.app) as http,
        ):
            self.assertEqual(
                http.get("/api/status").json()["engine"], "SurrealDB embedded"
            )
            auth = {"Authorization": "Bearer test-only"}
            with patch.dict(os.environ, GEMINI_API_KEY=""):
                self.assertEqual(http.post("/api/ask", json=payload).status_code, 401)
                missing = http.post("/api/ask", headers=auth, json=payload)
            self.assertEqual(missing.status_code, 503, missing.text)
            self.assertEqual(missing.json()["code"], "engine_not_configured")
            metadata.assert_not_called()
            factory.assert_not_called()
            agent = factory.return_value
            agent.decide.return_value = Plan.model_validate(plan)
            agent.routing = {"model": "fixture", "choice": "ranking"}
            response = http.post("/api/ask", headers=auth, json=payload)
            self.assertEqual(response.status_code, 200, response.text)
            out = response.json()
            self.assertEqual(out["plan"]["intent"], "ranking")
            self.assertEqual(out["routing"], agent.routing)
            agent.decide.assert_called_once()
            self.assertEqual(len(out["result"]["citations"]), 10)
            ranking_trail = out["trail"]
            doc = {
                "intent": "document",
                "ticker": "MTEL",
                "metric": "revenue",
                "year": 2025,
            }
            agent.decide.return_value = Plan.model_validate(doc)
            agent.routing = {"model": "fixture", "choice": "document"}
            agent.explain.return_value = Interpretation(commentary="Lihat kutipan sumber.", evidence_ids=[1])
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
            self.assertIn("Lihat kutipan sumber. [1]", out["result"]["notes"])
            agent.explain.assert_called_once()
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
            agent.decide.side_effect = ProviderUnavailable("offline")
            for preview in (plan, None):
                with self.subTest(preview=preview):
                    failure = http.post("/api/ask", headers=auth, json=payload | {"preview_plan": preview})
                    self.assertEqual(failure.status_code, 503, failure.text)
                    self.assertEqual(failure.json()["code"], "provider_unavailable")
                    self.assertNotIn("result", failure.json())
            with (
                patch.object(service, "run", side_effect=EvidenceQueryError("offline")),
                self.assertLogs(service.logger, "ERROR"),
            ):
                unavailable = http.post("/api/ask", headers=auth, json=payload)
            self.assertEqual(unavailable.status_code, 503)
            self.assertIn("Indeks", unavailable.json()["detail"])

"""Exercise the same JSON/HTTP contract that Pages and the VM UI use."""

import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from . import app as service


class WebTest(unittest.TestCase):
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
            patch.dict(os.environ, INTERVIEW_CODE="test-only"),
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
            patch.dict(os.environ, GEMINI_API_KEY="", INTERVIEW_CODE="test-only"),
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
                    "preview_plan": doc,
                    "question": "Buka sumber [1]",
                    "trail": out["trail"],
                },
            )
            self.assertEqual(response.json()["routing"]["source"], "previous_evidence")
            self.assertEqual(http.get("/").status_code, 200)
            self.assertEqual(http.get("/.env").status_code, 404)

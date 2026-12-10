"""Engine-required HTTP contracts. All SDK calls are replaced with local fakes."""
import hashlib
import os
import tempfile
from pathlib import Path
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from . import app as service, gemini, uploads
from .engine import ProviderInvalidResponse, ProviderUnavailable
from .store import EvidenceStore


class EngineAPITest(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="test-only", GEMINI_API_KEY="mock"))
        self.store = EvidenceStore(None)
        self.addCleanup(self.store.close)
        uploads.initialize(self.store)
        self.enterContext(patch.object(service.app.state, "uploads", self.store, create=True))
        gemini.readiness.reset()
        self.addCleanup(gemini.readiness.reset)
        self.real_probe = gemini.probe_provider
        self.probe = self.enterContext(patch.object(gemini, "probe_provider"))
        self.http = TestClient(service.app)
        self.addCleanup(self.http.close)
        self.headers = {"Authorization": "Bearer test-only", "X-Chat-Token": "1" * 64}

    def test_missing_configuration_guards_reads_and_writes_but_not_cleanup(self):
        doc = "a" * 64
        with patch.dict(os.environ, GEMINI_API_KEY="   "):
            for route, payload in [
                ("/api/ready", None), ("/api/uploads", None), ("/api/uploads/library", None),
                ("/api/uploads/read", {"doc": doc}), ("/api/uploads/original", {"doc": doc}),
                ("/api/uploads/markdown", {"doc": doc}), ("/api/uploads/visual", {"doc": doc, "ordinal": 0}),
                ("/api/uploads/ask", {"question": "Hello", "cloud": False}),
                ("/api/timeseries", {}), ("/api/ask", {}),
            ]:
                with self.subTest(route=route):
                    self.assertEqual(self.http.post(route, json=payload).status_code, 401)
                    response = self.http.post(route, headers=self.headers, json=payload)
                    self.assertEqual(response.status_code, 503, response.text)
                    self.assertEqual(response.json()["code"], "engine_not_configured")
            status = self.http.get("/api/status").json()
            self.assertFalse(status["model"])
            self.assertTrue(status["uploads"] and status["indexed"] and status["requiresCode"])
            self.assertEqual(self.http.post("/api/uploads/library", headers={"Authorization": "Bearer test-only"}).status_code, 400)
            self.assertEqual(self.http.post("/api/uploads/clear", headers=self.headers).json(), {"cleared": True})
        self.probe.assert_not_called()

    def test_missing_engine_can_clear_only_the_authorized_conversation(self):
        owners = [hashlib.sha256((token * 64).encode()).hexdigest() for token in ("1", "2")]
        for owner in owners:
            uploads.save(self.store, owner, "note.txt", b"Private original", False)
        with patch.dict(os.environ, GEMINI_API_KEY=""):
            self.assertEqual(self.http.post("/api/uploads/clear").status_code, 401)
            self.assertEqual(self.http.post("/api/uploads/clear", headers=self.headers).status_code, 200)
            for table in ("attachment", "passage"):
                self.assertEqual(self.store.query("SELECT VALUE scope FROM " + table), [owners[1]])
        self.probe.assert_not_called()

    def test_graceful_restart_preserves_data_but_discards_cached_readiness(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(service, "database", Path(folder) / "db"):
            for boot in (1, 2):
                with TestClient(service.app) as session:
                    result = session.post("/api/uploads/library", headers=self.headers)
                    self.assertEqual(result.status_code, 200, result.text)
                    self.assertEqual(self.probe.call_count, boot)
                    if boot == 1:
                        owner = hashlib.sha256(self.headers["X-Chat-Token"].encode()).hexdigest()
                        uploads.save(service.app.state.uploads, owner, "note.txt", b"Persistent", False)
                    else:
                        self.assertEqual([r["name"] for r in result.json()], ["note.txt"])
                self.assertIsNone(service.app.state.uploads)

    def test_explicit_optout_never_invokes_provider(self):
        for route, kwargs in [
            ("/api/uploads", {"headers": self.headers | {"X-Use-Google": "0"}, "content": b"hello"}),
            ("/api/uploads/ask", {"headers": self.headers, "json": {"question": "Hello", "cloud": False}}),
        ]:
            self.assertEqual(self.http.post(route, **kwargs).status_code, 409)
        self.probe.assert_not_called()

    def test_readiness_is_authenticated_cached_and_retryable(self):
        self.assertEqual(self.http.post("/api/ready?probe=true").status_code, 401)
        self.probe.assert_not_called()
        self.assertEqual(self.http.post("/api/ready", headers=self.headers).json(), {"ready": True, "probed": False})
        self.assertEqual(self.http.post("/api/uploads/library", headers=self.headers).json(), [])
        self.probe.assert_called_once()
        self.assertEqual(self.http.post("/api/ready?probe=true", headers=self.headers).json(), {"ready": True, "probed": True})
        self.probe.side_effect = ProviderUnavailable("sensitive SDK detail")
        failed = self.http.post("/api/ready?probe=true", headers=self.headers)
        self.assertEqual(failed.status_code, 503)
        self.assertNotIn("sensitive", failed.text)
        self.assertEqual(self.http.post("/api/uploads/library", headers=self.headers).json()["code"], "provider_unavailable")
        self.assertTrue(self.http.get("/api/status").json()["model"])
        self.assertEqual(self.probe.call_count, 3)

    def test_probe_sends_only_bounded_metadata_request_and_closes_client(self):
        probe = self.probe
        # Exercise the actual SDK adapter, replacing only its transport client.
        probe.side_effect = self.real_probe
        with patch.object(gemini.genai, "Client") as factory:
            client = factory.return_value.__enter__.return_value
            response = self.http.post("/api/ready?probe=true", headers=self.headers)
            self.assertEqual(response.status_code, 200, response.text)
            client.models.list.assert_called_once()
            self.assertEqual(client.models.list.call_args.kwargs["config"].page_size, 1)
            options = factory.call_args.kwargs["http_options"]
            self.assertEqual((options.timeout, options.retry_options.attempts), (5000, 1))
            client.models.generate_content.assert_not_called()
            client.decisions.create.assert_not_called()
            factory.return_value.__exit__.assert_called_once()

    def test_failed_upload_does_not_commit_or_overwrite_and_can_retry(self):
        data = b"name,total\nEast,3\n"
        headers = self.headers | {"X-Filename": "regions.csv"}
        def before(table):
            return self.store.query("SELECT * FROM " + table)

        with patch.object(uploads, "embed", side_effect=ProviderUnavailable()):
            failure = self.http.post("/api/uploads", headers=headers, content=data)
            self.assertEqual(failure.status_code, 503)
            self.assertEqual(failure.json()["code"], "provider_unavailable")
            self.assertEqual(before("attachment"), [])
            self.assertEqual(before("passage"), [])
        with patch.object(uploads, "embed", side_effect=lambda texts: [[0.01] * uploads.DIM for _ in texts]):
            response = self.http.post("/api/uploads", headers=headers, content=data)
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(response.json()["model"], uploads.MODEL)
        self.store.query("UPDATE attachment SET extraction_version=0")
        prior = before("attachment"), before("passage")
        with patch.object(uploads, "embed", side_effect=ProviderInvalidResponse()):
            failure = self.http.post("/api/uploads", headers=headers, content=data)
            self.assertEqual(failure.status_code, 502)
            self.assertEqual(failure.json()["code"], "provider_invalid_response")
        self.assertEqual((before("attachment"), before("passage")), prior)

    def test_one_decision_error_does_not_disable_other_chats(self):
        for exc, code in [(ProviderUnavailable(), 503), (ProviderInvalidResponse(), 502)]:
            with self.subTest(code=code), patch.object(uploads, "decide_upload", side_effect=exc):
                failed = self.http.post("/api/uploads/ask", headers=self.headers, json={"question": "Hello"})
                self.assertEqual(failed.status_code, code)
                self.assertEqual(failed.json()["code"], exc.code)
                self.assertNotIn("evidence", failed.json())
                other = self.headers | {"X-Chat-Token": "2" * 64}
                self.assertEqual(self.http.post("/api/uploads/library", headers=other).json(), [])
        self.assertEqual(self.probe.call_count, 2)

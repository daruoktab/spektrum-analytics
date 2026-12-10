"""HTTP access boundary and launcher checks. No database, network, or real secrets."""

import io
import os
import sys
import unittest
from contextlib import redirect_stderr
from unittest.mock import Mock, patch

from fastapi.testclient import TestClient

from . import app as service
from . import serve


GATEWAY = {"SPEKTRUM_ACCESS_MODE": "gateway", "SPEKTRUM_ACCESS_CODE": "proxy-test"}
BEARER = {"Authorization": "Bearer proxy-test"}
SPOOF = {"Forwarded": 'for="[::1]";proto=https', "X-Forwarded-For": "127.0.0.1",
         "X-Real-IP": "::1", "X-Forwarded-Host": "gateway.example"}


class GatewayTest(unittest.TestCase):
    def setUp(self):
        super().setUp()
        self.enterContext(patch.dict(os.environ, GATEWAY, clear=True))

    def client(self, host="127.0.0.1"):
        app = service.create_app()
        # No lifespan: install a fake store without opening local files.
        app.state.uploads = Mock()
        app.state.uploads.query.return_value = []
        app.dependency_overrides[service.require_engine] = lambda: None
        http = TestClient(app, client=(host, 1234), base_url="https://gateway.example")
        self.addCleanup(http.close)
        return http

    def check_denied(self, http, headers, status):
        for method, route in [("GET", "/api/status"), ("POST", "/api/ready"),
                              ("POST", "/api/uploads/library")]:
            with self.subTest(method=method, route=route):
                response = http.request(method, route, headers=headers)
                self.assertEqual(response.status_code, status, response.text)
                self.assertNotIn("requiresCode", response.json())
                self.assertNotIn("accessMode", response.json())
                self.assertNotIn("proxy-test", response.text)

    def test_loopback_and_exactly_one_bearer_required(self):
        for peer in ["127.0.0.1", "::1"]:
            with self.subTest(peer=peer):
                http = self.client(peer)
                for headers in [{}, SPOOF, {"Authorization": "Basic proxy-test"},
                                {"Authorization": "Bearer wrong"},
                                [("Authorization", "Bearer proxy-test"), ("Authorization", "Bearer wrong")]]:
                    self.check_denied(http, headers, 401)
                response = http.get("/api/status", headers=BEARER)
                self.assertEqual(response.status_code, 200)
                self.assertFalse(response.json()["requiresCode"])
                self.assertEqual(response.json()["accessMode"], "gateway")
                self.assertEqual(response.headers["Cache-Control"], "no-store")
                with patch.object(service, "check_provider"):
                    self.assertEqual(http.post("/api/ready", headers=BEARER).status_code, 200)
                with patch.object(service.uploads, "check_provider"):
                    route = "/api/uploads/library"
                    self.assertEqual(http.post(route, headers=BEARER).status_code, 400)
                    response = http.post(route, headers=BEARER | {"X-Chat-Token": "a" * 64})
                    self.assertEqual(response.status_code, 200)
                    self.assertEqual(response.json(), [])

    def test_non_loopback_and_spoofed_headers_rejected_even_with_secret(self):
        for peer in ["198.51.100.1", "2001:db8::1", "localhost"]:
            with self.subTest(peer=peer):
                self.check_denied(self.client(peer), BEARER | SPOOF, 403)

    def test_gateway_checks_unsafe_origin_before_dispatch(self):
        with patch.dict(os.environ, PAGES_ORIGIN="https://pages.example"):
            http = self.client()
            with patch.object(service, "check_provider") as probe:
                for origin in ["null", "https://foreign.example", "http://gateway.example"]:
                    headers = BEARER | {"Origin": origin, "X-Forwarded-Host": "foreign.example"}
                    self.assertEqual(http.post("/api/ready", headers=headers).status_code, 403)
                probe.assert_not_called()
                for headers in [BEARER, BEARER | {"Origin": "https://gateway.example"},
                                BEARER | {"Origin": "https://pages.example"}]:
                    self.assertEqual(http.post("/api/ready", headers=headers).status_code, 200)
                self.assertEqual(probe.call_count, 3)

    def test_default_mode_keeps_browser_code_and_local_access(self):
        del os.environ["SPEKTRUM_ACCESS_MODE"]
        remote = self.client("198.51.100.1")
        self.assertTrue(remote.get("/api/status").json()["requiresCode"])
        self.assertNotIn("accessMode", remote.get("/api/status").json())
        self.assertEqual(remote.post("/api/ready").status_code, 401)
        with patch.object(service, "check_provider"):
            self.assertEqual(remote.post("/api/ready", headers=BEARER).status_code, 200)
            del os.environ["SPEKTRUM_ACCESS_CODE"]
            self.assertFalse(remote.get("/api/status").json()["requiresCode"])
            self.assertEqual(remote.post("/api/ready", headers=SPOOF).status_code, 403)
            self.assertEqual(self.client().post("/api/ready").status_code, 200)

    def test_invalid_config_and_listener_rejected_before_serving(self):
        for settings in [{"SPEKTRUM_ACCESS_MODE": "auto"},
                         {"SPEKTRUM_ACCESS_MODE": "gateway", "INTERVIEW_CODE": "legacy"},
                         GATEWAY | {"SPEKTRUM_ACCESS_CODE": "   "}]:
            with (self.subTest(settings=list(settings)), patch.dict(os.environ, settings, clear=True),
                  self.assertRaises(ValueError)):
                service.create_app()
        with patch.object(serve, "load_dotenv"), patch.object(serve.uvicorn, "run") as run:
            for host in ["0.0.0.0", "::", "198.51.100.1", "localhost"]:
                with (self.subTest(host=host), patch.object(sys, "argv", ["serve", "--host", host]),
                      redirect_stderr(io.StringIO()), self.assertRaises(SystemExit)):
                    serve.main()
            run.assert_not_called()
            for host in ["127.0.0.1", "::1"]:
                with patch.object(sys, "argv", ["serve", "--vm", "--host", host]):
                    serve.main()
                    self.assertEqual(run.call_args.kwargs["host"], host)
                    self.assertIs(run.call_args.kwargs["proxy_headers"], False)

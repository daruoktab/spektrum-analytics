"""Cross-origin browser contract. No real tunnel, storage, model or credentials."""
import os
import unittest
from unittest.mock import Mock, patch

from starlette.applications import Starlette
from starlette.testclient import TestClient

from .access import configure_pages_cors, pages_origin
from .test_web import mock_online_engine


class PagesTest(unittest.TestCase):
    def test_origin_is_not_a_url_pattern(self):
        self.assertEqual(pages_origin('https://owner.github.io'), 'https://owner.github.io')
        for invalid in ['*', 'https://*.github.io', 'http://example.com',
                        'https://owner.github.io/', 'https://owner.github.io/demo',
                        'https://user@owner.github.io', 'https://example.com?code=x',
                        'https://example.com#fragment', 'https://a.example,https://b.example']:
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                pages_origin(invalid)

    def test_status_and_upload_preflight(self):
        origin = 'https://owner.github.io'
        hosted = Starlette()
        configure_pages_cors(hosted, origin)
        route = '/api/uploads/library'
        pre = {'Origin': origin, 'Access-Control-Request-Method': 'POST',
               'Access-Control-Request-Headers': 'authorization,content-type,x-chat-token,x-filename,x-use-google,ngrok-skip-browser-warning'}
        with TestClient(hosted) as http:
            for path, method in [('/api/status', 'GET'), (route, 'POST')]:
                resp = http.options(path, headers=pre | {'Access-Control-Request-Method': method})
                self.assertEqual(resp.status_code, 200, resp.text)
                self.assertEqual(resp.headers['access-control-allow-origin'], origin)
                self.assertIn('ngrok-skip-browser-warning', resp.headers['access-control-allow-headers'].lower())
                self.assertNotIn('access-control-allow-credentials', resp.headers)
            bad = http.options(route, headers=pre | {'Origin': 'https://other.github.io'})
            self.assertEqual(bad.status_code, 400)
            self.assertNotIn('access-control-allow-origin', bad.headers)

    def test_protected_post(self):
        from . import app as service

        origin = 'https://owner.github.io'
        hosted = Starlette()
        configure_pages_cors(hosted, origin)
        hosted.mount('/', service.app)
        route = '/api/uploads/library'
        send = {'Origin': origin, 'ngrok-skip-browser-warning': '1',
                'Content-Type': 'application/json', 'X-Chat-Token': 'a' * 64}
        store = Mock()
        store.query.return_value = []
        with (patch.dict(os.environ, SPEKTRUM_ACCESS_CODE='test-only'),
              patch.object(service.app.state, 'uploads', store, create=True), TestClient(hosted) as http):
            self.assertTrue(http.get('/api/status', headers={'Origin': origin}).json()['requiresCode'])
            for opts in [{}, {'Authorization': 'Bearer wrong'}]:
                resp = http.post(route, headers=send | opts)
                self.assertEqual(resp.status_code, 401)
                self.assertEqual(resp.headers['access-control-allow-origin'], origin)
            store.query.assert_not_called()
            with mock_online_engine() as probe:
                response = http.post(route, headers=send | {'Authorization': 'Bearer test-only'})
                self.assertEqual(response.status_code, 200, response.text)
                self.assertEqual(response.json(), [])
                probe.assert_called_once_with()
            store.query.assert_called_once()

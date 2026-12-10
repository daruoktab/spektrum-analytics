"""Provider cache and configuration policies; stdlib only, no provider requests."""
import os
import unittest
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import Mock, patch

from .engine import EngineNotConfigured, ProviderInvalidResponse, ProviderUnavailable, ReadinessCache, require_engine


class ReadinessTest(unittest.TestCase):
    def setUp(self):
        self.now = 100
        self.cache = ReadinessCache(lambda: self.now)
        self.probe = Mock()

    def check(self, key="test", **kwargs):
        self.cache.check(key, self.probe, **kwargs)

    def test_missing_and_blank_configuration(self):
        for env in ({}, {"GEMINI_API_KEY": ""}, {"GEMINI_API_KEY": " \t"}):
            with self.subTest(env=env), patch.dict(os.environ, env, clear=True), self.assertRaises(EngineNotConfigured):
                require_engine()

    def test_concurrent_cold_checks_share_one_request(self):
        with ThreadPoolExecutor(max_workers=8) as pool:
            list(pool.map(lambda _: self.check(), range(32)))
        self.probe.assert_called_once_with()

    def test_key_rotation_refresh_expiry_and_restart(self):
        self.check()
        self.now += 29
        self.check()
        self.probe.assert_called_once()
        self.now += 1
        self.check()
        self.check(refresh=True)
        self.check("rotated")
        self.cache.reset()
        self.check("rotated")
        self.assertEqual(self.probe.call_count, 5)

    def test_model_failure_only_expires_success(self):
        self.check()
        self.cache.invalidate_positive()
        self.check()
        self.assertEqual(self.probe.call_count, 2)
        self.check()
        self.assertEqual(self.probe.call_count, 2)

    def test_only_failed_probe_creates_short_negative_cache(self):
        self.probe.side_effect = ProviderUnavailable()
        with self.assertRaises(ProviderUnavailable):
            self.check()
        self.cache.invalidate_positive()
        self.probe.side_effect = None
        self.now += 4
        with self.assertRaises(ProviderUnavailable):
            self.check(refresh=True)
        self.probe.assert_called_once()
        self.now += 1
        self.check()
        self.assertEqual(self.probe.call_count, 2)

    def test_invalid_response_is_not_cached_as_outage(self):
        self.probe.side_effect = ProviderInvalidResponse()
        with self.assertRaises(ProviderInvalidResponse):
            self.check()
        self.probe.side_effect = None
        self.check()
        self.assertEqual(self.probe.call_count, 2)

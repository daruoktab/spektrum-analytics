"""Provider adapter tests with no corpus, keys, or network requests."""

import unittest
from json import JSONDecodeError

from httpx2 import RequestError

from .engine import ProviderInvalidResponse, ProviderUnavailable
from .gemini import provider_operation


class ProviderBoundaryTest(unittest.TestCase):
    def test_transport_failure_does_not_return_provider_details(self):
        with self.assertRaises(ProviderUnavailable) as captured, provider_operation():
            raise RequestError("upstream-only detail")
        self.assertNotIn("upstream-only detail", str(captured.exception))

    def test_invalid_structured_response_is_distinct_from_unavailability(self):
        with self.assertRaises(ProviderInvalidResponse) as captured, provider_operation():
            raise JSONDecodeError("unexpected provider content", "not json", 0)
        self.assertNotIn("unexpected provider content", str(captured.exception))

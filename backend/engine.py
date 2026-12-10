"""Configuration and bounded, process-local provider metadata readiness."""

import os
import time
from threading import Lock


class ProviderUnavailable(RuntimeError):
    """Request-local provider failure; never changes process-wide readiness."""

    status = 503
    code = "provider_unavailable"
    detail = "Gemini tidak dapat menyelesaikan permintaan. Coba lagi nanti."


class EngineNotConfigured(ProviderUnavailable):
    code = "engine_not_configured"
    detail = "Mesin agen belum dikonfigurasi."


class ProviderInvalidResponse(ProviderUnavailable):
    status = 502
    code = "provider_invalid_response"
    detail = "Respons Gemini tidak valid atau tidak dapat diverifikasi."


def model_enabled():
    return bool(os.getenv("GEMINI_API_KEY", "").strip())


def require_engine():
    if not model_enabled():
        raise EngineNotConfigured()


class ReadinessCache:
    def __init__(self, clock=time.monotonic):
        self.clock = clock
        self.lock = Lock()
        self.reset()

    def reset(self):
        with self.lock:
            self.key, self.ok, self.until = None, False, 0.0

    def invalidate_positive(self):
        # One model's failure is not proof of a provider-wide outage.
        with self.lock:
            if self.ok:
                self.until = 0.0

    def check(self, key, probe, *, refresh=False):
        # Serialize cold probes; negative results come only from provider metadata.
        with self.lock:
            if self.key == key and self.clock() < self.until:
                if not self.ok:
                    raise ProviderUnavailable()
                if not refresh:
                    return
            try:
                probe()
            except ProviderInvalidResponse:
                raise
            except ProviderUnavailable:
                self.key, self.ok, self.until = key, False, self.clock() + 5
                raise
            self.key, self.ok, self.until = key, True, self.clock() + 30

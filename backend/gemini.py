import logging
import os
from contextlib import contextmanager
from json import JSONDecodeError

from google import genai
from google.genai import errors, types

from pydantic import BaseModel, Field, ValidationError

try:
    from google.genai._interactions import APIError as DecisionsAPIError
    from google.genai._interactions import APIResponseValidationError as DecisionsValidationError
except ImportError:
    DecisionsAPIError = errors.APIError
    DecisionsValidationError = ValidationError
from httpx2 import RequestError

from .engine import (
    ProviderInvalidResponse,
    ProviderUnavailable,
    ReadinessCache,
    require_engine,
)

logger = logging.getLogger(__name__)


class Interpretation(BaseModel):
    commentary: str = Field(max_length=2800)
    evidence_ids: list[int] = Field(max_length=4)


def probe_provider():
    # Bounded provider metadata check. No generation, user data, or automatic retries.
    with provider_operation("readiness"), genai.Client(
        api_key=os.environ["GEMINI_API_KEY"].strip(),
        http_options=types.HttpOptions(timeout=5000, retry_options=types.HttpRetryOptions(attempts=1)),
    ) as api:
        api.models.list(config=types.ListModelsConfig(page_size=1))


@contextmanager
def provider_operation(operation=None):
    try:
        yield
    except (
        errors.APIError,
        DecisionsAPIError,
        RequestError,
        ValidationError,
        JSONDecodeError,
    ) as error:
        if operation:
            detail = (
                error.error_count()
                if isinstance(error, ValidationError)
                else getattr(error, "code", None)
                or getattr(error, "status_code", None)
            )
            logger.warning(
                "Gemini %s failed (%s, detail %s)",
                operation,
                type(error).__name__,
                detail,
            )
        status = getattr(error, "status_code", None) or getattr(error, "code", None)
        invalid = isinstance(error, (ValidationError, JSONDecodeError, DecisionsValidationError)) or (
            isinstance(status, int) and 400 <= status < 500 and status not in {401, 403, 408, 429}
        )
        failure = ProviderInvalidResponse if invalid else ProviderUnavailable
        raise failure(failure.detail) from error


readiness = ReadinessCache()


def check_provider(*, refresh=False):
    require_engine()
    readiness.check(os.environ["GEMINI_API_KEY"].strip(), probe_provider, refresh=refresh)


def close_clients():
    readiness.reset()

"""Access code configuration shared by the API and its launcher."""

import ipaddress
import os
from urllib.parse import urlsplit


def access_code():
    configured = os.getenv("SPEKTRUM_ACCESS_CODE")
    return os.getenv("INTERVIEW_CODE") if configured is None else configured


def access_mode():
    """Validate the explicitly selected deployment mode before serving requests."""
    mode = os.getenv("SPEKTRUM_ACCESS_MODE", "code")
    if mode not in {"code", "gateway"}:
        raise ValueError("SPEKTRUM_ACCESS_MODE must be code or gateway.")
    if mode == "gateway" and not os.getenv("SPEKTRUM_ACCESS_CODE", "").strip():
        raise ValueError("Gateway mode requires a nonblank SPEKTRUM_ACCESS_CODE.")
    return mode


def is_loopback(host):
    """Only accept numeric loopback peers; never resolve client-supplied names."""
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        return False


def pages_origin(value):
    """Require one exact HTTPS web origin, not a Pages project URL or wildcard."""
    message = "PAGES_ORIGIN must be one exact HTTPS origin (no path, wildcard or credentials)."
    try:
        url = urlsplit(value)
        url.port  # validate port syntax and range
    except ValueError:
        raise ValueError(message) from None
    if (
        url.scheme != "https"
        or not url.hostname
        or value != f"https://{url.netloc}"
        or any(c in value for c in "@*\\,%")
        or any(c.isspace() for c in value)
    ):
        raise ValueError(message)
    return value


def configure_pages_cors(application, origin):
    from starlette.middleware.cors import CORSMiddleware

    application.add_middleware(
        CORSMiddleware,
        allow_origins=[pages_origin(origin)],
        allow_methods=["GET", "POST"],
        allow_headers=[
            "Authorization", "Content-Type", "X-Chat-Token", "X-Filename",
            "X-Use-Google", "ngrok-skip-browser-warning",
        ],
    )

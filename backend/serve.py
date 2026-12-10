"""Launch the local application or its access-protected service."""

import argparse
import ipaddress
from pathlib import Path

import uvicorn
from dotenv import load_dotenv

from .access import access_code, access_mode


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument(
        "--vm",
        action="store_true",
        help="Require an access code even behind a loopback reverse proxy",
    )
    args = parser.parse_args()
    load_dotenv(Path(__file__).resolve().parents[1] / ".env")
    try:
        mode = access_mode()
        loopback = ipaddress.ip_address(args.host).is_loopback
    except ValueError as error:
        parser.error(str(error))
    if mode == "gateway" and not loopback:
        parser.error("Gateway mode must listen on a loopback IP address.")
    if (args.vm or not loopback) and not (access_code() or "").strip():
        parser.error("Set SPEKTRUM_ACCESS_CODE before exposing the API.")
    uvicorn.run(
        "backend.app:app",
        host=args.host,
        port=args.port,
        proxy_headers=False,
        workers=1,
    )


if __name__ == "__main__":
    main()

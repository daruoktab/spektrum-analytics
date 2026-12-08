"""Launch local demo or protected VM service."""

import argparse
import ipaddress
import os
from pathlib import Path

import uvicorn
from dotenv import load_dotenv

from .build import INDEX, build


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument(
        "--vm",
        action="store_true",
        help="Require an interview access code even behind a loopback reverse proxy",
    )
    args = parser.parse_args()
    load_dotenv(Path(__file__).resolve().parents[1] / ".env")
    if (args.vm or not ipaddress.ip_address(args.host).is_loopback) and not os.getenv(
        "INTERVIEW_CODE"
    ):
        parser.error("Set INTERVIEW_CODE before exposing the API.")
    if not (INDEX / "evidence.json").is_file():
        print("Membangun snapshot dari fakta dan kutipan publik di repo.")
        build(None, None, INDEX / "evidence.json", public=True)
    uvicorn.run("backend.app:app", host=args.host, port=args.port, proxy_headers=False)


if __name__ == "__main__":
    main()

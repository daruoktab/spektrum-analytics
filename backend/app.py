import hmac
import logging
import os
from contextlib import ExitStack, asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse

from . import uploads
from .access import access_code, configure_pages_cors
from .engine import ProviderUnavailable, model_enabled, require_engine
from .gemini import check_provider, close_clients as close_gemini_clients, readiness
from .public_assets import PUBLIC_DIR, ROOT, public_paths, regular_file
from .store import EvidenceQueryError, EvidenceStore

load_dotenv(ROOT / ".env")
database = Path(os.getenv("SPEKTRUM_DB") or ROOT / "data/index/spektrum.surrealkv")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app):
    # Keep the previous upload storage location without ever opening its sibling.
    location = Path(os.path.abspath(database.with_name(database.name + "-uploads")))
    if location.resolve() != location:
        raise RuntimeError("The upload database path must not be redirected.")
    location.parent.mkdir(parents=True, exist_ok=True)
    with ExitStack() as resources:
        resources.callback(uploads.close_clients)
        resources.callback(close_gemini_clients)
        attachment_store = EvidenceStore(location)
        resources.callback(attachment_store.close)
        uploads.initialize(attachment_store)
        app.state.uploads = attachment_store
        try:
            yield
        finally:
            app.state.uploads = None


def provider_failure(_request, error):
    if error.code == "provider_unavailable":
        readiness.invalidate_positive()
    return JSONResponse(status_code=error.status, content={"detail": error.detail, "code": error.code})


def status(request: Request):
    available = getattr(request.app.state, "uploads", None) is not None
    return {
        "model": model_enabled(),
        "uploads": available,
        "indexed": available,
        "engine": "SurrealDB embedded",
        "build": "agent-workspace-v3",
        "requiresCode": bool(access_code()),
    }


def authorize(request: Request):
    code = access_code()
    if code:
        if not hmac.compare_digest(
            request.headers.get("authorization", "").encode(),
            ("Bearer " + code).encode(),
        ):
            raise HTTPException(401, "Kode akses tidak valid.")
    elif (
        request.client is None
        or request.client.host not in {"127.0.0.1", "::1"}
        or request.headers.get("origin")
        not in {None, "http://" + request.headers.get("host", "")}
    ):
        raise HTTPException(403, "Tetapkan SPEKTRUM_ACCESS_CODE untuk akses jaringan.")


def ready(request: Request, probe: bool = False):
    if getattr(request.app.state, "uploads", None) is None:
        raise HTTPException(503, "Indeks lampiran belum tersedia.")
    check_provider(refresh=probe)
    return {"ready": True, "probed": probe}


async def evidence_unavailable(_request, error):
    logger.error("Kueri indeks bukti gagal", exc_info=error)
    return JSONResponse(
        status_code=503,
        content={"detail": "Indeks bukti tidak dapat menyelesaikan permintaan."},
    )


def asset_handler(root, asset):
    def serve():
        try:
            return FileResponse(regular_file(root, PUBLIC_DIR / asset))
        except (OSError, ValueError, RuntimeError) as error:
            raise HTTPException(404) from error

    return serve


def create_app(*, public_root=ROOT):
    application = FastAPI(
        title="Spektrum", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan
    )
    if origin := os.getenv("PAGES_ORIGIN"):
        if not (access_code() or "").strip():
            raise RuntimeError("Set SPEKTRUM_ACCESS_CODE before enabling Pages access.")
        configure_pages_cors(application, origin)

    application.add_exception_handler(ProviderUnavailable, provider_failure)
    application.add_exception_handler(EvidenceQueryError, evidence_unavailable)
    application.add_api_route("/api/status", status, methods=["GET"])
    application.add_api_route(
        "/api/ready", ready, methods=["POST"], dependencies=[Depends(authorize), Depends(require_engine)]
    )
    application.include_router(uploads.router, dependencies=[Depends(authorize)])

    # Register literal routes only. No directory, fallback, or user-controlled path.
    public_root = Path(public_root).absolute()
    for asset in public_paths(public_root, required=False):
        handler = asset_handler(public_root, asset)
        application.add_api_route("/" + asset.as_posix(), handler, methods=["GET", "HEAD"])
        if asset.as_posix() == "index.html":
            application.add_api_route("/", handler, methods=["GET", "HEAD"])
    return application


app = create_app()

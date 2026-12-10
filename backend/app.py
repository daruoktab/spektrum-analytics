import hmac
import logging
import os
from contextlib import ExitStack, asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse

from . import uploads
from .access import access_code, access_mode, configure_pages_cors, is_loopback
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
    gateway = request.app.state.access_mode == "gateway"
    if gateway:
        authorize(request)
    result = {
        "model": model_enabled(),
        "uploads": available,
        "indexed": available,
        "engine": "SurrealDB embedded",
        "build": "agent-workspace-v3",
        "requiresCode": not gateway and bool(access_code()),
        "historyReferenceLimit": uploads.MAX_HISTORY_REFERENCES,
    }
    if gateway:
        result["accessMode"] = "gateway"
        return JSONResponse(result, headers={"Cache-Control": "no-store"})
    return result


def authorize(request: Request):
    gateway = request.app.state.access_mode == "gateway"
    if gateway:
        # backend.serve disables proxy_headers: this is the actual socket peer.
        if request.client is None or not is_loopback(request.client.host):
            raise HTTPException(403, "Gateway connection required.")
        code = os.getenv("SPEKTRUM_ACCESS_CODE")
        if not (code or "").strip():
            raise HTTPException(503, "Gateway is not configured.")
    else:
        code = access_code()
    if code:
        values = request.headers.getlist("authorization")
        if len(values) != 1 or not hmac.compare_digest(
            values[0].encode(), ("Bearer " + code).encode()
        ):
            if gateway:
                raise HTTPException(401, "Gateway authentication required.")
            raise HTTPException(401, "Kode akses tidak valid.")
    elif (
        request.client is None
        or request.client.host not in {"127.0.0.1", "::1"}
        or request.headers.get("origin")
        not in {None, "http://" + request.headers.get("host", "")}
    ):
        raise HTTPException(403, "Tetapkan SPEKTRUM_ACCESS_CODE untuk akses jaringan.")

    if gateway and request.method not in {"GET", "HEAD", "OPTIONS"}:
        # CORS controls reading responses; simple cross-origin POSTs still reach us.
        origins = request.headers.getlist("origin")
        hosts = request.headers.getlist("host")
        allowed = {request.app.state.pages_origin}
        if len(hosts) == 1:
            allowed.add("https://" + hosts[0])
        if origins and (len(origins) != 1 or origins[0] not in allowed):
            raise HTTPException(403, "Gateway request origin is not allowed.")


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
    application.state.access_mode = access_mode()
    application.state.pages_origin = os.getenv("PAGES_ORIGIN") or None
    if origin := application.state.pages_origin:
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

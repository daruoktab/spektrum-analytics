import hmac
import logging
import os
from contextlib import ExitStack, asynccontextmanager
from pathlib import Path
from threading import Lock

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from . import timeseries, uploads
from .access import access_code, configure_pages_cors
from .agent import run
from .gemini import (
    DecisionAgent,
    ProviderUnavailable,
    check_provider,
    model_enabled,
    readiness,
    require_engine,
)
from .gemini import close_clients as close_gemini_clients
from .schema import Ask
from .store import EvidenceQueryError, EvidenceStore
from .tools import DOCUMENTS, ROOT, SOURCES, EvidenceMismatch, read

load_dotenv(ROOT / ".env")
database = Path(os.getenv("SPEKTRUM_DB") or ROOT / "data/index/spektrum.surrealkv")
seed = ROOT / "data/index/evidence.json"
logger = logging.getLogger(__name__)
corpus_lock = Lock()


@asynccontextmanager
async def lifespan(app):
    database.parent.mkdir(parents=True, exist_ok=True)
    with ExitStack() as resources:
        resources.callback(uploads.close_clients)
        resources.callback(close_gemini_clients)
        attachment_store = EvidenceStore(database.with_name(database.name + "-uploads"))
        resources.callback(attachment_store.close)
        app.state.store = None
        app.state.uploads = None
        try:
            uploads.initialize(attachment_store)
            app.state.uploads = attachment_store
            app.state.require_corpus = require_store
            yield
        finally:
            store = app.state.store
            app.state.store = app.state.uploads = app.state.require_corpus = None
            if store is not None:
                store.close()


app = FastAPI(title="Spektrum", docs_url=None, redoc_url=None, lifespan=lifespan)
raw = ROOT / "data/raw/idx"
files = {
    name: raw / name
    for name in set(DOCUMENTS) | {s["filename"] for s in SOURCES.values()}
}
for entry in read("telkom-library.json"):
    name = entry["file"]
    if entry.get("original") and Path(name).name == name:
        files.setdefault(name, ROOT / "data/raw/telkom" / name)


if origin := os.getenv("PAGES_ORIGIN"):
    if not (access_code() or "").strip():
        raise RuntimeError("Set SPEKTRUM_ACCESS_CODE before enabling Pages access.")
    configure_pages_cors(app, origin)


@app.exception_handler(ProviderUnavailable)
def provider_failure(_request, error):
    if error.code == "provider_unavailable":
        readiness.invalidate_positive()
    return JSONResponse(status_code=error.status, content={"detail": error.detail, "code": error.code})


@app.get("/api/status")
def status():
    return {
        "model": model_enabled(),
        "uploads": getattr(app.state, "uploads", None) is not None,
        "indexed": getattr(app.state, "uploads", None) is not None,
        "engine": "SurrealDB embedded",
        "build": "agent-workspace-v3",
        "requiresCode": bool(access_code()),
    }


@app.get("/evidence/{name}", dependencies=[Depends(require_engine)])
def evidence(name: str):
    if name not in files or not files[name].is_file():
        raise HTTPException(404)
    return FileResponse(files[name])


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


@app.post("/api/ready", dependencies=[Depends(authorize), Depends(require_engine)])
def ready(probe: bool = False):
    if getattr(app.state, "uploads", None) is None:
        raise HTTPException(503, "Indeks lampiran belum tersedia.")
    check_provider(refresh=probe)
    return {"ready": True, "probed": probe}


def require_store():
    # The optional reference API loads its own snapshot on first use.
    with corpus_lock:
        if app.state.store is None:
            if not SOURCES or not DOCUMENTS or not timeseries.DATA.is_file():
                raise HTTPException(503, "Korpus referensi lokal belum tersedia.")
            if not seed.is_file():
                from .build import build

                build(None, None, seed, public=True)
            store = EvidenceStore(database)
            try:
                store.load(seed)
            except Exception:
                store.close()
                raise
            app.state.store = store
        return app.state.store


@app.post("/api/timeseries", dependencies=[Depends(authorize), Depends(require_engine)])
def series(window: timeseries.Window):
    check_provider()
    return timeseries.read_series(require_store(), window)


@app.post("/api/ask", dependencies=[Depends(authorize), Depends(require_engine)])
def ask(payload: Ask):
    check_provider()
    store = require_store()
    series_answer = timeseries.chat_series(store, payload)
    if series_answer is not None:
        return series_answer
    decision_agent = DecisionAgent()
    try:
        return run(payload, decision_agent, store, require_agent=True)
    finally:
        decision_agent.close()


@app.exception_handler(EvidenceQueryError)
@app.exception_handler(EvidenceMismatch)
async def evidence_unavailable(_request, error):
    logger.error("Kueri indeks bukti gagal", exc_info=error)
    return JSONResponse(
        status_code=503,
        content={"detail": "Indeks bukti tidak dapat menyelesaikan permintaan."},
    )


app.include_router(uploads.router, dependencies=[Depends(authorize)])
app.mount("/", StaticFiles(directory=ROOT / "docs", html=True), name="portfolio")

import hmac
import json
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path
from threading import Lock
from types import SimpleNamespace

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from . import timeseries, uploads
from .access import access_code
from .agent import run
from .gemini import DecisionAgent, ProviderUnavailable
from .gemini import close_clients as close_gemini_clients
from .schema import Ask
from .store import EvidenceQueryError, EvidenceStore
from .tools import DOCUMENTS, ROOT, SOURCES, EvidenceMismatch

load_dotenv(ROOT / ".env")
database = Path(os.getenv("SPEKTRUM_DB") or ROOT / "data/index/spektrum.surrealkv")
seed = ROOT / "data/index/evidence.json"
logger = logging.getLogger(__name__)
corpus_lock = Lock()


@asynccontextmanager
async def lifespan(app):
    database.parent.mkdir(parents=True, exist_ok=True)
    attachment_store = EvidenceStore(database.with_name(database.name + "-uploads"))
    try:
        uploads.initialize(attachment_store)
        app.state.uploads = attachment_store
        app.state.store = None
        app.state.require_corpus = require_store
        yield
    finally:
        store = getattr(app.state, "store", None)
        if store is not None:
            store.close()
        app.state.store = None
        app.state.uploads = None
        attachment_store.close()
        close_gemini_clients()
        uploads.close_clients()


app = FastAPI(title="Spektrum", docs_url=None, redoc_url=None, lifespan=lifespan)
raw = ROOT / "data/raw/idx"
files = {
    name: raw / name
    for name in set(DOCUMENTS) | {s["filename"] for s in SOURCES.values()}
}
for entry in json.loads((ROOT / "docs/data/telkom-library.json").read_bytes()):
    name = entry["file"]
    if entry.get("original") and Path(name).name == name:
        files.setdefault(name, ROOT / "data/raw/telkom" / name)


def configure_pages_cors(application, origin):
    application.add_middleware(
        CORSMiddleware,
        allow_origins=[origin],
        allow_methods=["GET", "POST"],
        allow_headers=[
            "Authorization",
            "Content-Type",
            "X-Chat-Token",
            "X-Filename",
            "X-Use-Google",
        ],
    )


if origin := os.getenv("PAGES_ORIGIN"):
    configure_pages_cors(app, origin)


def model_enabled():
    return bool(os.getenv("GEMINI_API_KEY"))


@app.get("/api/status")
def status():
    return {
        "model": model_enabled(),
        "indexed": getattr(app.state, "uploads", None) is not None,
        "engine": "SurrealDB embedded",
        "requiresCode": bool(access_code()),
    }


@app.get("/evidence/{name}")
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


def require_store():
    # The optional reference API loads its own snapshot on first use.
    with corpus_lock:
        if app.state.store is None:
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


@app.post("/api/timeseries", dependencies=[Depends(authorize)])
def series(window: timeseries.Window):
    return timeseries.read_series(require_store(), window)


@app.post("/api/ask", dependencies=[Depends(authorize)])
def ask(payload: Ask):
    store = require_store()
    series_answer = timeseries.chat_series(store, payload)
    if series_answer is not None:
        return series_answer
    fallback = False
    if model_enabled():
        decision_agent = DecisionAgent()
        try:
            return run(payload, decision_agent, store)
        except ProviderUnavailable as error:
            if not payload.preview_plan:
                raise HTTPException(502, str(error)) from error
            fallback = True
        finally:
            decision_agent.close()

    def local_decision(ask):
        if ask.preview_plan is None:
            raise HTTPException(
                503, "Mode lokal memerlukan rencana analisis dari pratinjau."
            )
        return ask.preview_plan

    agent = SimpleNamespace(
        decide=local_decision,
        explain=None,
        routing={"source": "local_rules"},
    )
    out = run(payload, agent, store)
    if fallback:
        out["routing"]["fallback"] = "gemini_unavailable"
        out["result"]["notes"].append(
            "Gemini tidak tersedia. Jawaban memakai aturan lokal dan bukti terindeks."
        )
    return out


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

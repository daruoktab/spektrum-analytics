import hmac
import json
import os
from contextlib import asynccontextmanager
from pathlib import Path
from types import SimpleNamespace

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import timeseries, uploads
from .agent import run
from .gemini import DecisionAgent
from .schema import Ask
from .store import EvidenceStore
from .tools import DOCUMENTS, ROOT, SOURCES

load_dotenv(ROOT / ".env")
database = Path(os.getenv("SPEKTRUM_DB") or ROOT / "data/index/spektrum.surrealkv")
seed = ROOT / "data/index/evidence.json"


@asynccontextmanager
async def lifespan(app):
    database.parent.mkdir(parents=True, exist_ok=True)
    store = EvidenceStore(database)
    try:
        store.load(seed)
        app.state.store = store
        attachment_store = EvidenceStore(database.with_name(database.name + "-uploads"))
        try:
            uploads.initialize(attachment_store)
            app.state.uploads = attachment_store
            yield
        finally:
            attachment_store.close()
    finally:
        app.state.store = None
        store.close()


app = FastAPI(title="Spektrum", docs_url=None, redoc_url=None, lifespan=lifespan)
raw = ROOT / "data/raw/idx"
files = {name: raw / name for name in set(DOCUMENTS) | {s["filename"] for s in SOURCES.values()}}
for entry in json.loads((ROOT / "docs/data/telkom-library.json").read_bytes()):
    name = entry["file"]
    if entry.get("original") and Path(name).name == name:
        files.setdefault(name, ROOT / "data/raw/telkom" / name)
if origin := os.getenv("PAGES_ORIGIN"):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[origin],
        allow_methods=["POST"],
        allow_headers=[
            "Authorization",
            "Content-Type",
            "X-Chat-Token",
            "X-Filename",
            "X-Use-Google",
        ],
    )


@app.get("/api/status")
def status():
    return {
        "model": bool(os.getenv("MODEL_ID") and os.getenv("GEMINI_API_KEY")),
        "indexed": getattr(app.state, "store", None) is not None,
        "engine": "SurrealDB embedded",
        "requiresCode": bool(os.getenv("INTERVIEW_CODE")),
        "files": sorted(name for name, path in files.items() if path.is_file()),
    }


@app.get("/evidence/{name}")
def evidence(name: str):
    if name not in files or not files[name].is_file():
        raise HTTPException(404)
    return FileResponse(files[name])


def authorize(request: Request):
    code = os.getenv("INTERVIEW_CODE")
    if code:
        if not hmac.compare_digest(
            request.headers.get("authorization", "").encode(),
            ("Bearer " + code).encode(),
        ):
            raise HTTPException(401, "Kode interview tidak cocok.")
    elif (
        request.client is None
        or request.client.host not in {"127.0.0.1", "::1"}
        or request.headers.get("origin")
        not in {None, "http://" + request.headers.get("host", "")}
    ):
        raise HTTPException(403, "Aktifkan INTERVIEW_CODE untuk akses jaringan.")


@app.post("/api/timeseries", dependencies=[Depends(authorize)])
def series(window: timeseries.Window):
    return timeseries.read_series(app.state.store, window)


@app.post("/api/ask", dependencies=[Depends(authorize)])
def ask(payload: Ask):
    if not getattr(app.state, "store", None):
        raise HTTPException(503, "Database bukti belum tersedia.")
    series_answer = timeseries.chat_series(app.state.store, payload)
    if series_answer is not None:
        return series_answer
    if status()["model"]:
        agent = DecisionAgent()
    elif payload.preview_plan:
        agent = SimpleNamespace(
            decide=lambda ask: ask.preview_plan,
            explain=None,
            routing={"source": "local_rules"},
        )
    else:
        raise HTTPException(
            503, "Mode lokal memerlukan rencana analisis dari pratinjau."
        )
    try:
        return run(payload, agent, app.state.store)
    except Exception as error:
        raise HTTPException(
            502,
            "Permintaan tidak dapat diselesaikan; periksa konfigurasi model, kuota, dan indeks.",
        ) from error


app.include_router(uploads.router, dependencies=[Depends(authorize)])
app.mount("/", StaticFiles(directory=ROOT / "docs", html=True), name="portfolio")

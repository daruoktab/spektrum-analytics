import hmac
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .agent import run
from .gemini import DecisionAgent
from .schema import Ask
from .tools import DOCUMENTS, ROOT, SOURCES

load_dotenv(ROOT / ".env")
app = FastAPI(title="Spektrum", docs_url=None, redoc_url=None)
database = Path(os.getenv("SPEKTRUM_DB") or ROOT / "data/index/spektrum.sqlite")
raw = ROOT / "data/raw/idx"
files = set(DOCUMENTS) | {s["filename"] for s in SOURCES.values()}
if origin := os.getenv("PAGES_ORIGIN"):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[origin],
        allow_methods=["POST"],
        allow_headers=["Authorization", "Content-Type"],
    )


@app.get("/api/status")
def status():
    return {
        "model": bool(os.getenv("MODEL_ID") and os.getenv("GEMINI_API_KEY")),
        "indexed": database.is_file(),
        "requiresCode": bool(os.getenv("INTERVIEW_CODE")),
        "files": [n for n in sorted(files) if (raw / n).is_file()],
    }


@app.get("/evidence/{name}")
def evidence(name: str):
    if name not in files or not (raw / name).is_file():
        raise HTTPException(404)
    return FileResponse(raw / name)


@app.post("/api/ask")
def ask(payload: Ask, request: Request):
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
    if not database.is_file():
        raise HTTPException(503, "Database bukti belum tersedia.")
    if not status()["model"]:
        raise HTTPException(503, "Konfigurasi Gemini belum tersedia.")
    try:
        return run(payload, DecisionAgent(), database)
    except Exception as error:
        raise HTTPException(
            502,
            "Permintaan tidak dapat diselesaikan; periksa konfigurasi model, kuota, dan indeks.",
        ) from error


app.mount("/", StaticFiles(directory=ROOT / "docs", html=True), name="portfolio")

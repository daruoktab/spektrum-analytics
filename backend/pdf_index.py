"""Extract native PDF pages and OCR sparse pages with OS tools, outside the API."""

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

from .build import DOCS, INDEX, RAW, ROOT


def execute(args):
    return subprocess.run(
        args,
        check=True,
        stdout=subprocess.PIPE,
        encoding="utf8",
        errors="replace",
        timeout=180,
    ).stdout


def extract_pdf(path, use_ocr):
    poppler = os.getenv("PDFTOTEXT") or shutil.which("pdftotext")
    git_poppler = Path("C:/Program Files/Git/ucrt64/bin/pdftotext.exe")
    if sys.platform == "win32" and not os.getenv("PDFTOTEXT") and git_poppler.exists():
        poppler = str(git_poppler)
    if not poppler:
        raise RuntimeError("Install Poppler or set PDFTOTEXT.")
    pages = execute([poppler, "-layout", "-enc", "UTF-8", str(path), "-"]).split("\f")
    if pages and not pages[-1].strip():
        pages.pop()
    for page, body in enumerate(pages, 1):
        method = "text"
        if len(body.split()) < 5 and use_ocr:
            with tempfile.TemporaryDirectory() as folder:
                prefix = str(Path(folder) / "page")
                execute(
                    [
                        "pdftoppm",
                        "-f",
                        str(page),
                        "-l",
                        str(page),
                        "-singlefile",
                        "-r",
                        "160",
                        "-png",
                        str(path),
                        prefix,
                    ]
                )
                if sys.platform == "win32":
                    body = execute(
                        [
                            "powershell.exe",
                            "-NoProfile",
                            "-ExecutionPolicy",
                            "Bypass",
                            "-File",
                            str(ROOT / "scripts/ocr-page.ps1"),
                            prefix + ".png",
                        ]
                    )
                else:
                    body = execute(
                        [
                            "tesseract",
                            prefix + ".png",
                            "stdout",
                            "-l",
                            os.getenv("OCR_LANG", "eng"),
                        ]
                    )
                method = "ocr"
        yield page, body.split(), method


def index(raw, output, use_ocr):
    chunks = []
    coverage: list[dict[str, Any]] = []
    documents = {
        p["filename"]: p for p in json.loads((DOCS / "passages.json").read_text())
    }
    for name, doc in documents.items():
        info = {"file": name, "pages": 0, "withoutText": [], "ocrPages": []}
        for page, words, method in extract_pdf(raw / name, use_ocr):
            info["pages"] = page
            if len(words) < 5:
                info["withoutText"].append(page)
                continue
            if method == "ocr":
                info["ocrPages"].append(page)
            for start in range(0, len(words), 140):
                chunks.append(
                    {
                        "ticker": doc["ticker"],
                        "file": name,
                        "page": page,
                        "extraction": method,
                        "body": " ".join(words[start : start + 165]),
                    }
                )
                if start + 165 >= len(words):
                    break
        coverage.append(info)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(
        "w", encoding="utf8", dir=output.parent, delete=False
    ) as tmp:
        json.dump({"chunks": chunks, "coverage": coverage}, tmp, ensure_ascii=False)
    os.replace(tmp.name, output)
    print(f"{len(chunks)} chunks; {sum(d['pages'] for d in coverage)} pages")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--raw", type=Path, default=RAW)
    parser.add_argument("--output", type=Path, default=INDEX / "pages.json")
    parser.add_argument("--ocr", action="store_true")
    args = parser.parse_args()
    index(args.raw, args.output, args.ocr)

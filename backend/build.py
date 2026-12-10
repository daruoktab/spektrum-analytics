"""Build a portable SurrealDB seed from IDX workbooks and PDF chunks."""

import argparse
import hashlib
import io
import json
import os
import tempfile
from datetime import date
from decimal import Decimal
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data/raw/idx"
INDEX = ROOT / "data/index"
DOCS = ROOT / "data/reference"
LABELS = {
    "Sales and revenue": "revenue",
    "Total profit (loss)": "profit",
    "Total profit (loss) before tax": "profit_before_tax",
    "Total comprehensive income": "comprehensive_income",
    "Total assets": "assets",
    "Total liabilities": "liabilities",
    "Total equity": "equity",
}


def fiscal_columns(headers, periods, sheet):
    names = (
        ("CurrentYearInstant", "PriorEndYearInstant")
        if sheet == "3210000"
        else ("CurrentYearDuration", "PriorYearDuration")
    )
    if set(headers) != set(names):
        raise ValueError(f"Unknown fiscal columns on sheet {sheet}: {headers}")
    return [(col, periods[names.index(name)]) for col, name in enumerate(headers, 1)]


def extract(source, raw):
    path = raw / source["filename"]
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != source["sha256"].lower():
        raise ValueError(f"Unexpected workbook revision: {path.name}")
    return extract_facts(source, io.BytesIO(data))


def extract_facts(source, stream):
    book = load_workbook(stream, read_only=True, data_only=True)
    try:
        meta = {r[0]: r[1] for r in book["1000000"].values if len(r) > 1}
        if "IDR" not in str(meta["Mata uang pelaporan"]):
            raise ValueError("Unsupported currency")
        unit = str(
            meta[
                "Pembulatan yang digunakan dalam penyajian jumlah dalam laporan keuangan"
            ]
        )
        divisor = 1000 if "Million" in unit else 1 if "Billion" in unit else None
        if not divisor:
            raise ValueError("Unsupported reporting unit")
        periods = [
            date.fromisoformat(str(meta["Tanggal akhir periode " + p])[:10]).year
            for p in ("berjalan", "sebelumnya")
        ]
        if periods != [2025, 2024]:
            raise ValueError(f"Unexpected report dates: {periods}")
        facts = {}
        for sheet in ("3210000", "3311000", "3312000"):
            if sheet not in book:
                continue
            rows = iter(book[sheet].values)
            for _ in range(4):
                header = next(rows)
            columns = fiscal_columns(header[1:3], periods, sheet)
            for rn, row in enumerate(rows, 5):
                if len(row) < 4 or row[3] not in LABELS:
                    continue
                label = row[3]
                for col, year in columns:
                    value = row[col]
                    if not isinstance(value, (int, float)):
                        continue
                    key = (year, LABELS[label])
                    if key in facts:
                        raise ValueError(f"Ambiguous {sheet} row {rn}: {key}")
                    facts[key] = (
                        source["ticker"],
                        year,
                        LABELS[label],
                        float(Decimal(str(value)) / divisor),
                        value,
                        sheet,
                        f"{'BC'[col - 1]}{rn}",
                        label,
                        "IDR million" if divisor == 1000 else "IDR billion",
                    )
        if len(facts) != 14:
            raise ValueError(
                f"{source['filename']}: expected 14 unique facts, found {len(facts)}"
            )
        return facts.values()
    finally:
        book.close()


def build(raw, chunk_file, output, public=False):
    output.parent.mkdir(parents=True, exist_ok=True)
    sources = json.loads((DOCS / "sources.json").read_bytes())
    documents = {
        d["filename"]: d for d in json.loads((DOCS / "passages.json").read_bytes())
    }
    fields = (
        "ticker",
        "year",
        "metric",
        "value",
        "raw",
        "sheet",
        "cell",
        "label",
        "sourceUnit",
    )
    if public:
        facts = [
            dict({k: r[k] for k in fields}, file=r["sourceFile"])
            for r in json.loads((DOCS / "financials.json").read_bytes())
        ]
        excerpts = json.loads((DOCS / "public-excerpts.json").read_bytes())
        passages = [
            {
                "ticker": r["ticker"],
                "file": r["filename"],
                "page": r["page"],
                "body": r["excerpt"],
                "extraction": r["extraction"],
            }
            for r in excerpts
        ]
    else:
        facts = [
            dict(zip(fields, row, strict=True), file=s["filename"])
            for s in sources
            for row in extract(s, raw)
        ]
        passages = json.loads(chunk_file.read_bytes())["chunks"]
    records = [
        {"file": s["filename"], "ticker": s["ticker"], "kind": "xlsx", "url": s["url"]}
        for s in sources
    ]
    records.extend(
        {
            "file": d["filename"],
            "ticker": d["ticker"],
            "kind": "pdf",
            "url": d["url"],
            "publicationYear": d["publicationYear"],
        }
        for d in documents.values()
    )
    chunks = []
    for ordinal, row in enumerate(passages):
        doc = documents[row["file"]]
        if row["ticker"] != doc["ticker"] or row["page"] < 1 or not row["body"].strip():
            raise ValueError("Invalid PDF chunk")
        chunks.append(
            dict(row, ordinal=ordinal, publicationYear=doc["publicationYear"])
        )
    seed = {
        "edition": "public-excerpts" if public else "full",
        "issuers": [{"ticker": s["ticker"], "company": s["company"]} for s in sources],
        "documents": records,
        "facts": facts,
        "chunks": chunks,
    }
    fd, name = tempfile.mkstemp(dir=output.parent, suffix=".json")
    try:
        with os.fdopen(fd, "w", encoding="utf8") as file:
            json.dump(seed, file, ensure_ascii=False, separators=(",", ":"))
        os.replace(name, output)
    finally:
        Path(name).unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--raw", type=Path, default=RAW)
    parser.add_argument("--chunks", type=Path, default=INDEX / "pages.json")
    parser.add_argument("--output", type=Path, default=INDEX / "evidence.json")
    parser.add_argument(
        "--public",
        action="store_true",
        help="Use the published facts and shortened PDF excerpts in this checkout.",
    )
    args = parser.parse_args()
    build(args.raw, args.chunks, args.output, args.public)
    print(args.output)

"""Build a portable read-only SQLite database from IDX workbooks and PDF chunks."""

import argparse
import hashlib
import json
import os
import sqlite3
import tempfile
from datetime import date
from decimal import Decimal
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data/raw/idx"
INDEX = ROOT / "data/index"
DOCS = ROOT / "docs/data"
LABELS = {
    "Sales and revenue": "revenue",
    "Total profit (loss)": "profit",
    "Total profit (loss) before tax": "profit_before_tax",
    "Total comprehensive income": "comprehensive_income",
    "Total assets": "assets",
    "Total liabilities": "liabilities",
    "Total equity": "equity",
}


def extract(source, raw):
    path = raw / source["filename"]
    if (
        hashlib.sha256(path.read_bytes()).hexdigest().lower()
        != source["sha256"].lower()
    ):
        raise ValueError(f"Unexpected workbook revision: {path.name}")
    book = load_workbook(path, read_only=True, data_only=True)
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
            for rn, row in enumerate(book[sheet].values, 1):
                if len(row) < 4 or row[3] not in LABELS:
                    continue
                label = row[3]
                for col, year in enumerate(periods, 1):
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
                f"{path.name}: expected 14 unique facts, found {len(facts)}"
            )
        return facts.values()
    finally:
        book.close()


def build(raw, chunk_file, output):
    output.parent.mkdir(parents=True, exist_ok=True)
    index = json.loads(chunk_file.read_text(encoding="utf8"))
    sources = json.loads((DOCS / "sources.json").read_text())
    documents = {
        d["filename"]: d for d in json.loads((DOCS / "passages.json").read_text())
    }
    fd, name = tempfile.mkstemp(dir=output.parent, suffix=".sqlite")
    os.close(fd)
    tmp = Path(name)
    try:
        db = sqlite3.connect(tmp)
        try:
            db.executescript("""CREATE TABLE facts(ticker TEXT,year INTEGER,metric TEXT,value REAL,raw REAL,sheet TEXT,cell TEXT,label TEXT,sourceUnit TEXT,PRIMARY KEY(ticker,year,metric));
            CREATE VIRTUAL TABLE pages USING fts5(body,ticker UNINDEXED,file UNINDEXED,page UNINDEXED,extraction UNINDEXED,publicationYear UNINDEXED);""")
            for source in sources:
                db.executemany(
                    "INSERT INTO facts VALUES(?,?,?,?,?,?,?,?,?)", extract(source, raw)
                )
            for chunk in index["chunks"]:
                doc = documents[chunk["file"]]
                if chunk["ticker"] != doc["ticker"] or chunk["page"] < 1:
                    raise ValueError("Invalid PDF identity")
                db.execute(
                    "INSERT INTO pages VALUES(?,?,?,?,?,?)",
                    (
                        chunk["body"],
                        doc["ticker"],
                        doc["filename"],
                        chunk["page"],
                        chunk["extraction"],
                        doc["publicationYear"],
                    ),
                )
            db.commit()
        finally:
            db.close()
        os.replace(tmp, output)
    finally:
        tmp.unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--raw", type=Path, default=RAW)
    parser.add_argument("--chunks", type=Path, default=INDEX / "pages.json")
    parser.add_argument("--output", type=Path, default=INDEX / "spektrum.sqlite")
    args = parser.parse_args()
    build(args.raw, args.chunks, args.output)
    print(args.output)

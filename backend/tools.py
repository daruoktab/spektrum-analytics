import json
import re
import sqlite3
from pathlib import Path

from .schema import METRICS, Ask, Plan

ROOT = Path(__file__).resolve().parents[1]


def read(name):
    return json.loads((ROOT / "docs/data" / name).read_text(encoding="utf8"))


SOURCES = {s["ticker"]: s for s in read("sources.json")}
DOCUMENTS = {d["filename"]: d for d in read("passages.json")}
STOP = {
    "apa",
    "apakah",
    "bagaimana",
    "berapa",
    "yang",
    "dan",
    "dari",
    "untuk",
    "menurut",
    "dokumen",
    "dalam",
    "tentang",
    "paparan",
    "publik",
    "mengapa",
    "kenapa",
    "pada",
    "dengan",
    "kalau",
    "hitung",
    "jelaskan",
    "berubah",
    "manajemen",
}
ALIASES = {
    "pendapatan": "revenue",
    "menara": "tower",
    "jaringan": "network",
    "laba": "profit",
    "energi": "energy",
    "pelanggan": "subscribers",
}


def fmt(n):
    return (
        f"{n:,.3f}".rstrip("0")
        .rstrip(".")
        .translate(str.maketrans({",": ".", ".": ","}))
    )


class EvidenceTools:
    def __init__(self, path):
        self.connection = sqlite3.connect(
            path.resolve().as_uri() + "?mode=ro", uri=True
        )
        self.connection.row_factory = sqlite3.Row
        self.connection.execute("PRAGMA query_only=ON")
        self.trace = []

    def select(self, sql, params):
        rows = list(map(dict, self.connection.execute(sql, params)))
        self.trace.append({"sql": sql, "params": params, "rows": len(rows)})
        return rows

    def financial(self, p: Plan):
        if p.intent == "ranking":
            clause, params = (
                "year=? AND metric=? ORDER BY value DESC,ticker",
                [p.year, p.metric],
            )
        elif p.intent == "peer":
            clause, params = (
                "ticker IN (?,?) AND year=? AND metric=? ORDER BY ticker",
                [p.ticker, p.peer, p.year, p.metric],
            )
        elif p.intent == "overview":
            clause, params = (
                "ticker=? AND year=? AND metric=?",
                [p.ticker, p.year, p.metric],
            )
        else:
            clause, params = (
                "ticker=? AND year IN (?,?) AND metric=? ORDER BY year",
                [p.ticker, p.year - 1, p.year, p.metric],
            )
        return self.select("SELECT * FROM facts WHERE " + clause, params)

    def search(self, ask: Ask, p: Plan):
        if p.document_tool == "page":
            return self.select(
                "SELECT file,page,body,extraction,publicationYear FROM pages WHERE ticker=? AND page=? ORDER BY rowid LIMIT 4",
                [p.ticker, p.page],
            )
        query = ask.question
        if re.match(r"^(kalau|untuk|bagaimana dengan)\b", query, re.IGNORECASE):
            query = ask.previousQuestion + " " + query
        terms = [
            w
            for w in re.findall(r"[a-z0-9]+", query.lower())
            if len(w) > 2 and w not in STOP and w.upper() not in SOURCES
        ]
        if p.intent == "investigate":
            terms += METRICS[p.metric].lower().split()
        words = list(dict.fromkeys(t for w in terms for t in (w, ALIASES.get(w)) if t))[
            :18
        ]
        if not words:
            return []
        expr = " OR ".join('"' + w + '"' for w in words)
        sql = "SELECT file,page,body,extraction,publicationYear FROM pages WHERE pages MATCH ? AND ticker=?"
        params = [expr, p.ticker]
        if p.intent == "investigate":
            sql += " AND publicationYear>=?"
            params.append(p.year)
        rows = self.select(sql + " ORDER BY bm25(pages) LIMIT 12", params)
        hits = {}
        for row in rows:
            hits.setdefault((row["file"], row["page"]), row)
            if len(hits) == 4:
                break
        return list(hits.values())


def financial_answer(p, rows, result):
    label = METRICS[p.metric]
    for r in rows:
        s = SOURCES[r["ticker"]]
        result["citations"].append(
            {
                "title": f"{r['ticker']} · FY{r['year']} · {r['sheet']}!{r['cell']}",
                "file": s["filename"],
                "url": s["url"],
                "body": f"{r['label']} · {fmt(r['raw'])} {r['sourceUnit']}",
            }
        )
    if p.intent in {"ranking", "peer", "overview"}:
        result["text"] = f"{label} FY{p.year} (Rp miliar)."
        result["items"] = [[r["ticker"], fmt(r["value"])] for r in rows]
    elif len(rows) == 2:
        a, b = rows
        delta = round(b["value"] - a["value"], 6)
        result["text"] = f"{label} {p.ticker} berubah sebesar Rp {fmt(delta)} miliar."
        result["items"] = [[f"FY{r['year']}", fmt(r["value"])] for r in rows] + [
            ["Selisih (Rp miliar)", fmt(delta)]
        ]
        if a["value"] > 0:
            result["items"].append(
                ["Perubahan relatif", fmt(delta * 100 / a["value"]) + "%"]
            )
    else:
        result["text"] = "Data periode pembanding belum tersedia."

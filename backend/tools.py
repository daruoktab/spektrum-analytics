import json
import re
from pathlib import Path

from .retrieval import fuse, lexical_vector
from .schema import METRICS, Ask, Plan

ROOT = Path(__file__).resolve().parents[1]


def read(name):
    try:
        return json.loads((ROOT / "data/reference" / name).read_text(encoding="utf8"))
    except FileNotFoundError:
        return []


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


class EvidenceMismatch(ValueError):
    """Indexed provenance does not match the source manifest."""


def document_source(file):
    document = DOCUMENTS.get(file)
    if document is None:
        raise EvidenceMismatch("PDF lineage does not match the document manifest")
    return document


def fmt(n):
    return (
        f"{n:,.3f}".rstrip("0")
        .rstrip(".")
        .translate(str.maketrans({",": ".", ".": ","}))
    )


class EvidenceTools:
    def __init__(self, store):
        self.store = store
        self.trace = []

    def select(self, sql, params):
        rows = self.store.query(sql, params)
        display = {k: v for k, v in params.items() if k != "vector"}
        self.trace.append({"sql": sql, "params": display, "rows": len(rows)})
        return rows

    def financial(self, p: Plan):
        if p.intent == "ranking" and p.ranking_basis == "change":
            return self.select(
                "SELECT ticker,year,value,raw,sheet,cell,label,sourceUnit, ->sourced_from->document.file AS files, "
                "array::first(->previous_period->fact.{year,value,raw,sheet,cell,label,sourceUnit,ticker,files: ->sourced_from->document.file}) AS prior, "
                "value - array::first(->previous_period->fact.value) AS delta FROM fact "
                "WHERE year=$year AND metric=$metric AND array::len(->previous_period->fact)>0 ORDER BY delta DESC, ticker",
                {"year": p.year, "metric": p.metric},
            )
        filters = ["year IN $years", "metric=$metric"]
        years = [p.year]
        params = {"metric": p.metric}
        order = "year"
        if p.intent == "ranking":
            order = "value DESC, ticker"
        else:
            filters.append("ticker IN $issuers")
            params["issuers"] = [p.ticker, p.peer] if p.intent == "peer" else [p.ticker]
            if p.intent == "peer":
                order = "ticker"
            if p.intent in {"compare", "investigate"}:
                years.append(p.year - 1)
        params["years"] = years
        fields = "ticker,metric,year,value,raw,sheet,cell,label,sourceUnit, ->sourced_from->document.file AS files"
        return self.select(
            f"SELECT {fields} FROM fact WHERE "
            + " AND ".join(filters)
            + " ORDER BY "
            + order,
            params,
        )

    def catalog(self, ticker):
        params = {"ticker": ticker}
        files = self.select(
            "SELECT file, array::len(array::distinct(->contains_chunk->chunk.page)) AS n FROM (SELECT VALUE ->published->document FROM ONLY type::record('issuer',$ticker)) WHERE kind='pdf'",
            params,
        )
        metrics = self.select(
            "SELECT metric,math::min(year) AS first,math::max(year) AS last FROM fact WHERE ticker=$ticker GROUP BY metric ORDER BY metric",
            params,
        )
        return files, metrics

    def search(self, ask: Ask, p: Plan, file=None):
        fields = "file,page,body,extraction,publicationYear,ordinal"
        if p.document_tool == "page":
            return self.select(
                "LET $target = IF $file = '' { "
                "(SELECT file,publicationYear FROM document WHERE ticker=$ticker AND kind='pdf' "
                "ORDER BY publicationYear DESC, file LIMIT 1)[0].file "
                "} ELSE { $file }; "
                f"SELECT {fields} FROM chunk WHERE ticker=$ticker AND page=$page AND file=$target ORDER BY ordinal LIMIT 4",
                {"ticker": p.ticker, "page": p.page, "file": file or ""},
            )
        query = ask.question
        if re.match(r"^(kalau|untuk|bagaimana dengan)\b", query, re.IGNORECASE):
            query = ask.previousQuestion + " " + query
        terms = [
            w
            for w in re.findall(r"[a-z0-9]+", query.lower())
            if len(w) > 2 and w not in STOP and w.upper() not in SOURCES
        ]
        financial_context = p.intent == "investigate" or (
            ask.trail.excel
            and re.search(r"\b(tadi|itu|tersebut|angkanya)\b", ask.question.lower())
        )
        if financial_context:
            terms += METRICS[p.metric].lower().split()
        words = list(dict.fromkeys(t for w in terms for t in (w, ALIASES.get(w)) if t))[
            :18
        ]
        if not words:
            return []
        # Traverse the issuer's documents before ranking excerpts. A document link
        # establishes provenance, never a causal link between a KPI and a passage.
        prefix = "LET $files = (SELECT VALUE ->published->document.file FROM ONLY type::record('issuer',$ticker)); "
        scope = "file IN $files AND publicationYear >= $earliest"
        params = {"ticker": p.ticker, "earliest": p.year if financial_context else 0}
        conditions, scores = [], []
        for i, word in enumerate(words):
            conditions.append(f"body @{i}@ $w{i}")
            scores.append(f"search::score({i})")
            params[f"w{i}"] = word
        lexical = self.select(
            prefix
            + f"SELECT {fields}, "
            + " + ".join(scores)
            + " AS score FROM chunk WHERE "
            + scope
            + " AND ("
            + " OR ".join(conditions)
            + ") ORDER BY score DESC, ordinal LIMIT 12",
            params,
        )
        vector = lexical_vector(" ".join(words))
        vector_rows = self.select(
            prefix
            + f"SELECT {fields}, vector::distance::knn() AS distance FROM chunk WHERE "
            + scope
            + " AND features <|12,64|> $vector ORDER BY distance, ordinal LIMIT 12",
            {"ticker": p.ticker, "earliest": params["earliest"], "vector": vector},
        )
        return fuse(lexical, vector_rows, words)


def financial_answer(p, rows, result):
    label = METRICS[p.metric]
    citations = (
        [fact for row in rows for fact in (row["prior"], row)]
        if p.ranking_basis == "change"
        else rows
    )
    for r in citations:
        s = SOURCES.get(r["ticker"])
        if s is None or r["files"] != [s["filename"]]:
            raise EvidenceMismatch("Workbook lineage does not match issuer manifest")
        result["citations"].append(
            {
                "title": f"{r['ticker']} · FY{r['year']} · {r['sheet']}!{r['cell']}",
                "file": s["filename"],
                "url": s["url"],
                "body": f"{r['label']} · {fmt(r['raw'])} {r['sourceUnit']}",
            }
        )
    if p.ranking_basis == "change":
        result["text"] = (
            f"Perubahan nominal {label.lower()} FY{p.year - 1}–FY{p.year}, dari kenaikan terbesar ke penurunan terbesar (Rp miliar)."
            if rows
            else "Data periode pembanding belum tersedia."
        )
        result["items"] = [[r["ticker"], fmt(r["delta"])] for r in rows]
    elif p.intent in {"ranking", "peer", "overview"}:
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

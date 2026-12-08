"""Quarter-end mobile ARPU as reported in Telkom's public presentation."""

import re
from datetime import date
from pathlib import Path

from pydantic import BaseModel, Field, model_validator

DATA = Path(__file__).resolve().parents[1] / "docs/data/arpu-telkomsel.json"

SCHEMA = """
DEFINE TABLE operating_series SCHEMAFULL;
DEFINE FIELD title ON operating_series TYPE string;
DEFINE FIELD unit ON operating_series TYPE string;
DEFINE FIELD source ON operating_series TYPE object FLEXIBLE;
DEFINE FIELD report ON operating_series TYPE record<document>;
DEFINE TABLE observation SCHEMAFULL;
DEFINE FIELD series ON observation TYPE record<operating_series>;
DEFINE FIELD observed_at ON observation TYPE datetime;
DEFINE FIELD value ON observation TYPE float;
DEFINE INDEX series_date ON observation FIELDS series,observed_at UNIQUE;
"""

LOAD = """
LET $series = operating_series:telkomsel_mobile_arpu;
LET $report = type::record('document', $arpu.source.file);
IF !record::exists($report) { THROW 'ARPU source missing from document catalog'; };
CREATE $series SET title=$arpu.title, unit=$arpu.unit, source=$arpu.source, report=$report;
FOR $point IN $arpu.observations {
    LET $at = <datetime>$point.date;
    CREATE type::record('observation', [$series,$at])
        SET series=$series, observed_at=$at, value=<float>$point.value;
};
"""

RANGE_SQL = """
SELECT observed_at, value FROM observation
WHERE series=operating_series:telkomsel_mobile_arpu
    AND observed_at >= <datetime>$start AND observed_at <= <datetime>$end
ORDER BY observed_at ASC
""".strip()


class Window(BaseModel):
    start: date = Field(default=date(2025, 1, 1))
    end: date = Field(default=date(2026, 12, 31))

    @model_validator(mode="after")
    def chronological(self):
        if self.start > self.end:
            raise ValueError(
                "Tanggal awal harus mendahului atau sama dengan tanggal akhir."
            )
        return self


def read_series(store, window):
    meta = store.query(
        "SELECT title,unit,source FROM ONLY operating_series:telkomsel_mobile_arpu"
    )
    params = window.model_dump(mode="json")
    rows = store.query(RANGE_SQL, params)
    return {
        **meta,
        "observations": [
            {"date": row["observed_at"].date().isoformat(), "value": row["value"]}
            for row in rows
        ],
        "trace": [{"sql": RANGE_SQL, "params": params, "rows": len(rows)}],
    }


VOCABULARY = {
    "arpu",
    "telkomsel",
    "tlkm",
    "mobile",
    "seluler",
    "segmen",
    "bagaimana",
    "berapa",
    "tampilkan",
    "tunjukkan",
    "tren",
    "trend",
    "perkembangan",
    "perubahan",
    "nilai",
    "data",
    "riwayat",
    "per",
    "kuartal",
    "triwulan",
    "kuartalan",
    "pada",
    "di",
    "dari",
    "ke",
    "sampai",
    "hingga",
    "dan",
    "tahun",
    "periode",
    "untuk",
    "2025",
    "2026",
}


def parse_question(question):
    words = set(re.split(r"[\s?,.!–—-]+", question.lower())) - {""}
    if not re.search(r"\barpu\b", question, re.IGNORECASE) or (
        words & {"paparan", "dokumen", "kutipan", "halaman", "sumber"}
        and not words & {"tren", "trend", "perkembangan"}
    ):
        return None
    named = "telkomsel" in words or ("tlkm" in words and words & {"mobile", "seluler"})
    return words, bool(named and words.issubset(VOCABULARY))


def chat_series(store, ask):
    question = ask.question
    follow = re.fullmatch(
        r"kalau\s+(?:tahun\s+)?(2025|2026)\s*[?.!]?", question.strip(), re.IGNORECASE
    )
    if follow and (previous := parse_question(ask.previousQuestion)) and previous[1]:
        question = f"Tren ARPU Telkomsel tahun {follow[1]}"
    parsed = parse_question(question)
    if parsed is None:
        return None
    words, supported = parsed
    result = {"items": [], "notes": [], "citations": []}
    trail = ask.trail.model_dump(exclude_none=True)
    trace = []
    if not supported:
        result["text"] = (
            "Seri yang tersedia adalah ARPU segmen mobile Telkomsel per kuartal, "
            "dari Q2 2025 sampai Q2 2026. Coba “Bagaimana tren ARPU Telkomsel tahun 2025?”"
        )
        plan = {"intent": "unknown", "series": "telkomsel_mobile_arpu"}
    else:
        years = sorted(int(y) for y in words & {"2025", "2026"}) or [2025, 2026]
        window = Window(start=date(years[0], 1, 1), end=date(years[-1], 12, 31))
        series = read_series(store, window)
        trace = series["trace"]
        points, unit = series["observations"], series["unit"]
        for point in points:
            observed = date.fromisoformat(point["date"])
            quarter = (observed.month - 1) // 3 + 1
            value = f"{point['value']:.1f}".replace(".", ",")
            result["items"].append([f"Q{quarter} {observed.year}", f"{value} {unit}"])
        result["text"] = (
            "Observasi ARPU segmen mobile Telkomsel pada periode yang dipilih."
        )
        if len(points) > 1:
            delta = round(points[-1]["value"] - points[0]["value"], 1)
            change = f"{abs(delta):.1f}".replace(".", ",")
            movement = "tetap"
            if delta:
                direction = "naik" if delta > 0 else "turun"
                movement = f"{direction} {change} {unit}"
            result["text"] = (
                f"ARPU segmen mobile Telkomsel {movement} dari {result['items'][0][0]} ke {result['items'][-1][0]}."
            )
        source = series["source"]
        result["citations"] = [
            {
                **source,
                "title": f"[1] {source['title']} · hlm. {source['page']}",
                "body": f"Grafik ARPU segmen mobile, {unit}.",
            }
        ]
        trail["pages"] = [
            {"ticker": "TLKM", "file": source["file"], "page": source["page"]}
        ]
        plan = {
            "intent": "timeseries",
            "series": "telkomsel_mobile_arpu",
            **window.model_dump(mode="json"),
        }
    return {
        "plan": plan,
        "result": result,
        "trace": trace,
        "trail": trail,
        "routing": {"source": "timeseries"},
    }

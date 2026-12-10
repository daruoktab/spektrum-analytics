"""Quarter-end mobile ARPU as reported in Telkom's public presentation."""

import re
from dataclasses import dataclass
from datetime import date
from pathlib import Path

from pydantic import BaseModel, Field, model_validator

DATA = Path(__file__).resolve().parents[1] / "data/reference/arpu-telkomsel.json"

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


QUESTION_WORDS = """
    arpu telkomsel telkom tlkm mobile seluler segmen bagaimana gimana berapa apa
    apakah tampilkan tunjukkan perlihatkan lihat cek nilai data angka riwayat naik
    kenaikan turun penurunan meningkat menurun tumbuh pertumbuhan per kuartal triwulan kuartalan pada
    di dari ke sampai hingga dan tahun periode untuk selama sepanjang antara yang
    dengan tentang mengenai menurut berdasarkan sesuai publik resmi asli aslinya kok karena jelaskan
    jelasin ringkas boleh bolehkah bisa minta tolong mohon bantu coba kasih tahu
    ingin mau saya aku penasaran dong sih ya yah nih deh aja saja dulu halo hai terima makasih
"""
DOCUMENT_TERMS = {
    "paparan",
    "presentasi",
    "dokumen",
    "kutipan",
    "halaman",
    "hlm",
    "sumber",
    "sumbernya",
}
TREND_TERMS = {"tren", "trend", "trennya", "perkembangan", "perubahan", "berubah"}
CAUSE_TERMS = {
    "kenapa",
    "mengapa",
    "penyebab",
    "alasan",
    "faktor",
    "menyebabkan",
    "mendorong",
}
VOCABULARY = set(QUESTION_WORDS.split()) | DOCUMENT_TERMS | TREND_TERMS | CAUSE_TERMS
YEAR = re.compile(r"\b(?:19|20)\d{2}\b")
QUARTER = re.compile(
    r"\bq[ -]?(\d+)(?!\d)|\b(?:kuartal|triwulan)\s+(?:ke[ -]?)?"
    r"(\d+|iv|iii|ii|i|pertama|kedua|ketiga|keempat)\b"
)
QUARTER_NUMBERS = {
    "i": 1,
    "ii": 2,
    "iii": 3,
    "iv": 4,
    "pertama": 1,
    "kedua": 2,
    "ketiga": 3,
    "keempat": 4,
}
YEARS = (2025, 2026)
AVAILABILITY = (
    "Halaman 10 Public Expose Live TLKM 2026 menampilkan ARPU segmen mobile "
    "Telkomsel dari Q2 2025 sampai Q2 2026."
)
CAUSE_ANSWER = (
    "Halaman 10 Public Expose Live TLKM 2026 menampilkan grafik ARPU segmen "
    "mobile Telkomsel. Untuk menjawab penyebab perubahannya, diperlukan "
    "penjelasan manajemen atau bukti pendukung."
)


@dataclass(frozen=True)
class ArpuRequest:
    years: tuple[int, ...]
    quarter: int | None
    causal: bool
    error: str = ""

    @property
    def supported(self):
        return not self.error


def parse_question(question):
    question = question.lower()
    if not re.search(r"\barpu\b", question):
        return None
    question = re.sub(
        r"\bpublic expose(?: live)? tlkm 2026\b", "paparan telkomsel", question
    )
    question = re.sub(r"\b(?:halaman|hlm)\.?\s*10\b", "halaman", question)
    words = set(re.findall(r"[a-z0-9]+", question))
    causal = bool(words & CAUSE_TERMS)
    if words & DOCUMENT_TERMS and not (causal or words & TREND_TERMS):
        return None
    years = tuple(sorted({int(year) for year in YEAR.findall(question)}))
    remaining = YEAR.sub(" ", question)
    quarters = [number or ordinal for number, ordinal in QUARTER.findall(remaining)]
    quarter = None
    if len(quarters) == 1:
        label = quarters[0]
        quarter = int(label) if label.isdigit() else QUARTER_NUMBERS[label]
    remaining = QUARTER.sub(" ", remaining)
    unknown = set(re.findall(r"[a-z0-9]+", remaining)) - VOCABULARY
    named = "telkomsel" in words or (
        words & {"tlkm", "telkom"} and words & {"mobile", "seluler"}
    )
    error = ""
    if not named or unknown or "%" in question:
        error = "scope"
    elif (
        any(year not in YEARS for year in years)
        or (quarters and (len(years) != 1 or quarter not in (1, 2, 3, 4)))
        or re.search(r"\bper\s+tahun\b", question)
    ):
        error = "period"
    return ArpuRequest(years, quarter, causal, error)


def request_window(request):
    years = request.years or YEARS
    if request.quarter is None:
        return Window(start=date(years[0], 1, 1), end=date(years[-1], 12, 31))
    quarter = request.quarter
    return Window(
        start=date(years[0], 3 * quarter - 2, 1),
        end=date(years[0], 3 * quarter, (31, 30, 30, 31)[quarter - 1]),
    )


def chat_series(store, ask):
    question = ask.question
    follow = re.fullmatch(
        r"(?:kalau|kalo)\s+(?:tahun\s+)?((?:19|20)\d{2})(?:\s+(?:ya|dong))?\s*[?.!]?",
        question.strip(),
        re.IGNORECASE,
    )
    if (
        follow
        and (previous := parse_question(ask.previousQuestion))
        and previous.supported
    ):
        intent = "Kenapa" if previous.causal else "Tren"
        question = f"{intent} ARPU Telkomsel tahun {follow[1]}"
    parsed = parse_question(question)
    if parsed is None:
        return None
    result = {"items": [], "notes": [], "citations": []}
    trail = ask.trail.model_dump(exclude_none=True)
    trace = []
    if not parsed.supported:
        if parsed.error == "period":
            result["text"] = (
                f"Periode yang diminta belum tersedia atau belum lengkap. {AVAILABILITY}"
            )
        else:
            result["text"] = (
                f"{AVAILABILITY} Coba “Bagaimana tren ARPU Telkomsel tahun 2025?”"
            )
        plan = {"intent": "unknown", "series": "telkomsel_mobile_arpu"}
    else:
        window = request_window(parsed)
        series = read_series(store, window)
        trace = series["trace"]
        points, unit = series["observations"], series["unit"]
        if not points:
            result["text"] = (
                f"Kuartal yang diminta belum memiliki observasi. {AVAILABILITY}"
            )
        elif parsed.causal:
            result["text"] = CAUSE_ANSWER
        else:
            for point in points:
                observed = date.fromisoformat(point["date"])
                quarter = (observed.month - 1) // 3 + 1
                value = f"{point['value']:.1f}".replace(".", ",")
                result["items"].append(
                    [f"Q{quarter} {observed.year}", f"{value} {unit}"]
                )
            result["text"] = (
                f"ARPU segmen mobile Telkomsel pada {result['items'][0][0]}."
            )
        if len(points) > 1 and not parsed.causal:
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
            "intent": "timeseries" if points else "unknown",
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

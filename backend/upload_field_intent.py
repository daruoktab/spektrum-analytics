"""Pure intent and source-label matching for document metadata queries."""

import re
from dataclasses import dataclass


# Field intent describes what the user wants verified, not a particular workbook's labels.
METADATA_FIELDS = {
    "date": r"(?:\b(?:dates?|tanggal|tgl)\b|\b(?:reporting|financial|fiscal|pelaporan)\s+period\b|\bperiode\s+(?:pelaporan|laporan)\b|\b(?:period|year)[ -]end\b|\bcut[ -]?off\b|\bas[ -]of\s+(?:when|date)\b|\bper\s+kapan\b|\b(?:awal|akhir)\s+periode\b|\bperiode\s+(?:berjalan|sebelumnya|pembanding|buku)\b)",
    "currency": r"\b(?:currenc(?:y|ies)|mata\s+uang|valuta|denomination)\b",
    "unit": r"\b(?:satuan|units?\s+of\s+(?:measure(?:ment)?|presentation)|(?:reporting|display|presentation|measurement)\s+units?|(?:reporting|financial|presentation)\s+scale|skala|pembulatan|rounding|in\s+(?:thousands|millions|billions)\b|dalam\s+(?:ribuan|jutaan|miliaran)\b)\b",
    "entity": r"\b(?:entit(?:as|y|ies)|(?:nama|identitas)\s+(?:lengkap\s+)?(?:perusahaan|organisasi|badan\s+usaha|emiten)|(?:company|corporate|legal|registered|issuer|organization|organisation)(?:['’]s)?\s+name|name\s+of\s+(?:the\s+)?(?:company|organization|issuer)|who\s+(?:is\s+the\s+issuer|issued|filed)|siapa\s+(?:penerbit|emiten)|which\s+(?:company|organisation|organization)\b)\b",
    "reporting_scope": r"\b(?:scope of (?:consolidation|reporting)|(?:reporting|consolidation|consolidated) scope|(?:cakupan|lingkup|lingkungan|status) (?:konsolidasi|pelaporan)|basis of consolidation|consolidated (?:or|versus) (?:separate|standalone)|konsolidasi atau tersendiri)\b",
    "entity_code": r"\b(?:ticker(?:\s+symbol)?|(?:issuer|stock)\s+(?:code|symbol)|kode\s+(?:emiten|saham))\b",
}
VERIFY_FIELDS = re.compile(
    r"\b(?:verify|verification|verif\w*|check|recheck|double[ -]?check|cross[ -]?check|confirm|"
    r"correct(?:ion|ing|ed)?|sebenarnya|betulkan|koreksi|ralat|pastikan|konfirmasi|"
    r"validasi|(?:di)?cek\s+ulang|cek|periksa(?:\s+ulang)?|yang\s+benar)\b", re.I,
)
METADATA_OVERVIEW = re.compile(r"\b(?:meta[ -]?data|document\s+properties|identitas\s+(?:laporan|dokumen)|report\s+profile)\b", re.I)
FIELD_TARGET = re.compile(
    r"\b(?:what|when|which|who|apa|siapa|kapan|mana|sebutkan|tulis(?:kan)?|"
    r"cantumkan|beri(?:kan)?|tunjuk(?:kan)?|identify|state|show|list|give|tell|find)\b|\?", re.I,
)
_REQUEST = (
    r"(?:who|what|when|which|where|why|how|does|do|did|is|are|give|show|list|"
    r"siapa|apa(?:kah)?|kapan|mana|mengapa|bagaimana|sebutkan|tunjukkan|berikan)"
)
_REQUEST_JOIN = re.compile(r",?\s+\b(?:and|dan|serta)\s+(?=" + _REQUEST + r"\b)", re.I)


@dataclass(frozen=True)
class FieldIntent:
    fields: frozenset[str]
    verify: bool
    overview: bool


def field_intent(question):
    fields = frozenset(kind for kind, pattern in METADATA_FIELDS.items() if re.search(pattern, question, re.I))
    return FieldIntent(fields, bool(VERIFY_FIELDS.search(question)), bool(METADATA_OVERVIEW.search(question)))


def split_joined_requests(question):
    """Keep compound requests separate while retaining context before the first one."""
    return _REQUEST_JOIN.split(question)


def asks_beyond_fields(question):
    """Identify an independent request that a metadata answer would omit."""
    requests = [
        clause for sentence in re.split(r"[.!?;]\s+", question)
        for clause in split_joined_requests(sentence)
        if re.match(r"\s*" + _REQUEST + r"\b", clause, re.IGNORECASE)
    ]
    field_requests = [bool(field_intent(clause).fields) for clause in requests]
    return any(field_requests) and not all(field_requests)


FIELD_WORDS = re.compile(r"[^\W_]+", re.UNICODE)
FIELD_STOP = frozenset(
    "a an and as at be by can correct document does file for from i in is it of on or our please "
    "report show me that the this to use verify was were what which with you your true actually "
    "ada adalah atau apa apakah atas benar berkas bisa cek coba dalam dan dari di dipakai dokumen "
    "ini itu kan ke koreksi laporan mana memakai mohon periksa pada sebelumnya sesuai sumber tadi "
    "tersebut tolong tulis untuk ulang validasi verifikasi yang".split()
)
LABEL_VALUE = re.compile(r"^\s*(?:[-*]\s+)?\**([^|:=\n]{2,100}?)\**\s*[:=]\s*\**(.{1,240})$", re.M)
TABLE_FIELD = re.compile(r"^\s*\|\s*([^|\n]{2,100}?)\s*\|\s*([^|\n]{1,240}?)\s*\|\s*$", re.M)
DATE_ROLE = {
    "current": re.compile(r"\b(?:current|present|berjalan|kini|tahun ini)\b", re.I),
    "prior": re.compile(r"\b(?:prior|previous|preceding|comparative|pembanding|sebelumnya|tahun lalu)\b", re.I),
}
PAIRED_DATE = re.compile(r"\b(?:both|two|pair\s+of|kedua|dua|masing-masing)\s+(?:(?:reporting|period[ -]end|akhir)\s+)?(?:dates?|tanggal|periode)\b", re.I)
FIELD_LABELS = {
    "date": {"period", "periode", "as of", "reported on", "published on"},
    "currency": {"currency code", "kode mata uang"},
    "unit": {"unit", "units", "scale", "denominasi", "presentation units"},
    "entity": {"company", "organization", "organisation", "issuer", "perusahaan", "penerbit", "emiten"},
}


def field_words(text):
    return {word for word in FIELD_WORDS.findall(text.casefold()) if len(word) > 1} - FIELD_STOP


def row_fields(row):
    metadata = row.get("metadata") or {}
    if metadata.get("kind") == "xlsx_metadata":
        return [
            cell | {"sheet": metadata.get("sheet", "")}
            for cell in metadata.get("cells", [])
            if cell.get("label") and cell.get("value") not in (None, "")
        ]
    body = row.get("body", "")
    lines = LABEL_VALUE.findall(body)
    if not row.get("tabular"):
        lines += TABLE_FIELD.findall(body)
    return [
        {"kind": "field", "label": label.strip(" *"), "value": value.strip(" *")}
        for label, value in lines
        if field_intent(label).fields or any(label.casefold().strip() in group for group in FIELD_LABELS.values())
    ]


# A field list is not a calculation or an explanation of a change. This flag
# controls completeness only; it never supplies a metric, unit or answer.
ADDITIONAL_ANALYSIS = re.compile(
    r"\b(?:hitung(?:lah|kan)?|calculate|compute|reconcile|rekonsiliasi|selisih|persentase|perubahan|"
    r"kenaikan|penurunan|percentage|difference|growth|how much|mengapa|kenapa|why|penyebab|"
    r"(?:total|nilai|jumlah|berapa)\s+(?:pendapatan|beban|biaya|penjualan|aset|liabilitas)|"
    r"(?:revenue|sales|cost|profit)\s+(?:amount|figure|total|change))\b", re.I,
)


def paired_dates(query, intent):
    if "date" not in intent.fields:
        return frozenset()
    roles = frozenset(role for role, pattern in DATE_ROLE.items() if pattern.search(query))
    if len(roles) == 2 or PAIRED_DATE.search(query):
        return frozenset(DATE_ROLE)
    return roles


def date_roles(cell):
    return {role for role, pattern in DATE_ROLE.items() if pattern.search(cell["label"])} | {cell.get("period")}


def field_kinds(cell):
    label = cell["label"]
    return field_intent(label).fields | {cell.get("kind")} | {
        kind for kind, aliases in FIELD_LABELS.items() if label.casefold().strip() in aliases
    }


def rank_field_passages(rows, query, *, intent=None):
    """Return exact labeled fields first; values, filenames and prior citations are not field labels."""
    intent = intent or field_intent(query)
    words = field_words(query)
    if not (intent.fields or intent.verify or intent.overview):
        return {}
    roles = paired_dates(query, intent)
    ranks = {}
    for key, row in rows.items():
        matches = []
        for cell in row_fields(row):
            label = cell["label"]
            label_words = field_words(label)
            overlap = len(words & label_words)
            requested = field_kinds(cell) & intent.fields
            exact = bool(label_words and label_words <= words)
            # Do not substitute a different field merely because it appears in the same passage.
            if intent.fields and not requested:
                continue
            if not (requested or intent.overview or (intent.verify and exact)):
                continue
            period_match = len(date_roles(cell) & roles) if "date" in requested else 0
            score = (bool(requested), exact, period_match, overlap, bool(cell.get("value_cell")))
            matches.append((score, cell))
        if matches:
            ranks[key] = (
                max(score for score, _ in matches),
                [cell for _, cell in sorted(matches, key=lambda m: m[0], reverse=True)],
            )
    return dict(sorted(ranks.items(), key=lambda item: item[1][0], reverse=True))


FIELD_PROSE = {
    "date": re.compile(r"\b(?:period\s+ended|year\s+ended|as\s+of|berakhir\s+pada)\s+(?:\d|[A-Z][a-z]+\s+\d)", re.I),
    "currency": re.compile(r"\b(?:presented|reported|expressed|disajikan|dilaporkan)\s+(?:in|dalam)\s+(?:[A-Z]{3}\b|rupiah|dollars?|euros?|pounds?|yen)", re.I),
    "unit": re.compile(r"\b(?:presented|reported|expressed|disajikan|dilaporkan)\s+(?:in|dalam)\s+(?:thousands?|millions?|billions?|ribuan|jutaan|miliaran|ribu|juta|miliar)\b", re.I),
    "entity": re.compile(r"\b(?:filed by|prepared by|issued by|disusun oleh|diterbitkan oleh)\s+[^\W\d_]", re.I),
}


def field_context_passages(rows, query, intent):
    """Allow direct prose, not topical/semantic neighbors, when fields aren't labeled."""
    candidates = {}
    for key, row in rows.items():
        if row.get("tabular") or (row.get("metadata") or {}).get("accounting_check"):
            continue
        body = row.get("body", "")
        hits = sum(bool(pattern.search(body)) for field, pattern in FIELD_PROSE.items() if field in intent.fields)
        if hits:
            candidates[key] = (hits, len(field_words(query) & field_words(body)))
    return sorted(candidates, key=candidates.get, reverse=True)

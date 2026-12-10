"""Verify a segment revenue bridge against positioned text in its original PDF."""

import re
from contextlib import closing
from decimal import ROUND_HALF_UP, Decimal

import pypdfium2 as pdfium

from .document_plot import NUMBER, _numbers, _phrases, _words
from .pdf_runtime import PDFIUM_LOCK
from .prompts import format_annual_number

GROSS = r"(?:gross revenue|pendapatan bruto)"
NET = r"(?:consolidated revenue|pendapatan konsolidasian)"
INTERNAL = r"(?:inter[- ]?segment(?: revenues?)?|antar[- ]?segmen)"
ROWS = (GROSS, NET, INTERNAL)
HALF = re.compile(r"\b([12]H)\s*(?:20)?(\d{2})\b", re.IGNORECASE)
UNIT = re.compile(
    r"(?:revenue|pendapatan)\s*\(\s*(?:rp|idr)\s*(bn|billion|miliar|mn|million|juta)\s*\)",
    re.IGNORECASE,
)
SHARE = re.compile(r"\b(?:porsi|proporsi|share|proportion)\b", re.IGNORECASE)
ROUNDING = re.compile(
    r"\b(?:to|ke)\s+(\w+)\s+(?:decimal(?: places?)?|desimal)\b", re.IGNORECASE
)
PRECISION = {
    "zero": 0,
    "nol": 0,
    "one": 1,
    "satu": 1,
    "two": 2,
    "dua": 2,
    "three": 3,
    "tiga": 3,
    "four": 4,
    "empat": 4,
}


def _read_rows(words, labels, width):
    lines = [
        [
            word
            for word in words
            if label.r < word.l < word.r <= width
            and abs(word.y - label.y) <= label.h * 0.45
        ]
        for label in labels
    ]
    amounts = [
        sorted(
            (word for word in line if NUMBER.fullmatch(word.text)),
            key=lambda word: word.x,
        )
        for line in lines
    ]
    gross, net, internal = amounts
    if (
        not 2 <= len(gross) <= 20
        or len(net) != len(gross) + 1
        or len(internal) != len(net)
    ):
        return None
    for total, elimination in zip(net, internal, strict=True):
        if abs(total.r - elimination.r) > min(total.h, elimination.h) * 0.6:
            return None
    for before, after in zip(gross, net[1:], strict=True):
        if abs(before.r - after.r) > min(before.h, after.h) * 0.6:
            return None
    values = [
        _numbers(amount, line) for amount, line in zip(amounts, lines, strict=True)
    ]
    if any(value is None for value in values):
        return None
    decimals = [[Decimal(value) for value in row] for row in values if row]
    if any(
        value.adjusted() > 19 or value.as_tuple().exponent < -6
        for row in decimals for value in row
    ):
        return None
    return decimals, gross


def _segment(question, headings, columns, header):
    matches = []
    for index, column in enumerate(columns):
        left = (
            (columns[index - 1].x + column.x) / 2 if index else column.x - header.h * 3
        )
        right = (
            (column.x + columns[index + 1].x) / 2
            if index + 1 < len(columns)
            else column.x + header.h * 4
        )
        candidates = [
            phrase
            for phrase in headings
            if left < phrase.x < right
            and header.y - 4 * header.h < phrase.y < header.y - 0.6 * header.h
            and re.fullmatch(r"[^\W_][\w/\s&.'-]*", phrase.text)
            and any(char.isalpha() for char in phrase.text)
        ]
        # A multiword heading may be split across separate font runs.
        if candidates:
            top = min(phrase.y for phrase in candidates)
            label = " ".join(
                phrase.text
                for phrase in sorted(candidates, key=lambda item: item.x)
                if phrase.y - top <= header.h * 0.5
            )
            if re.search(r"\b" + re.escape(label) + r"\b", question, re.IGNORECASE):
                matches.append((index + 1, label))
    return matches[0] if len(matches) == 1 else None


def _bridge(page, question, periods):
    words = _words(page)
    headings = _phrases(words)
    height = page.get_height()
    page_periods = {
        match.groups()
        for phrase in headings
        if phrase.y < height * 0.2
        for match in HALF.finditer(phrase.text.upper())
    }
    if periods and page_periods != periods:
        return
    for header in headings:
        unit = UNIT.fullmatch(header.text)
        if not unit:
            continue
        labels = [
            [
                phrase
                for phrase in headings
                if header.y < phrase.y <= header.y + header.h * 12
                and abs(phrase.l - header.l) <= header.h
                and re.fullmatch(pattern, phrase.text, re.IGNORECASE)
            ]
            for pattern in ROWS
        ]
        if any(len(options) != 1 for options in labels):
            continue
        ordered = [options[0] for options in labels]
        if not ordered[0].y < ordered[1].y < ordered[2].y:
            continue
        if not (numbers := _read_rows(words, ordered, page.get_width())):
            continue
        (gross, net, internal), columns = numbers
        requested_share = bool(SHARE.search(question))
        segment = (
            _segment(question, headings, columns, header) if requested_share else None
        )
        if internal[0] < 0 or (
            requested_share and (
                not segment or internal[0] <= 0
                or sum(internal[1:]) != internal[0]
                or not 0 <= internal[segment[0]] <= internal[0]
            )
        ):
            continue
        billions = unit[1].casefold() in {"bn", "billion", "miliar"}
        scale = re.search(
            r"\b(?:in|dalam|satuan)\s+(?:(?:rp|idr)\s+)?(billions?|miliar|millions?|juta)\b",
            question,
            re.IGNORECASE,
        )
        if scale and (
            (scale[1].casefold() in {"billion", "billions", "miliar"}) != billions
        ):
            continue
        yield gross, net[0], internal, segment, billions


def _render(bridge, lang, precision):
    gross, net, internal, segment, billions = bridge
    fmt = lambda number: format_annual_number(number, lang)
    total = sum(gross)
    calculated = total - internal[0]
    residual = calculated - net
    terms = " + ".join(map(fmt, gross))
    if lang == "en":
        unit = "IDR billion" if billions else "IDR million"
        lines = [
            f"Gross segment revenue ({unit}): {terms} = {fmt(total)}.",
            f"After inter-segment elimination: {fmt(total)} − {fmt(internal[0])} = {fmt(calculated)}.",
            f"Reported consolidated revenue: {fmt(net)}. Calculated minus reported: {fmt(residual)}.",
        ]
    else:
        unit = "Rp miliar" if billions else "Rp juta"
        lines = [
            f"Jumlah pendapatan bruto segmen ({unit}): {terms} = {fmt(total)}.",
            f"Setelah eliminasi antarsegmen: {fmt(total)} − {fmt(internal[0])} = {fmt(calculated)}.",
            f"Pendapatan konsolidasian yang dilaporkan {fmt(net)}. Selisih hasil hitung dengan laporan {fmt(residual)}.",
        ]
    if segment:
        index, label = segment
        share = (internal[index] * 100 / internal[0]).quantize(
            Decimal(1).scaleb(-precision), rounding=ROUND_HALF_UP
        )
        percent = f"{share:.{precision}f}"
        if lang != "en":
            percent = percent.replace(".", ",")
        if lang == "en":
            lines.append(
                f"{label}'s share of inter-segment revenue: {fmt(internal[index])} / {fmt(internal[0])} = {percent}%."
            )
        else:
            lines.append(
                f"Porsi {label} dalam pendapatan antarsegmen: {fmt(internal[index])} / {fmt(internal[0])} = {percent}%."
            )
    return "\n".join(lines)


def verify_pdf_reconciliation(store, params, question, rows, names, lang):
    """Read a uniquely matched disclosure, preserving the original passage citation."""
    if (
        len(names) != 1
        or not all(
            re.search(r"\b" + pattern + r"\b", question, re.IGNORECASE)
            for pattern in ROWS
        )
        or not re.search(
            r"\b(?:rekonsiliasi\w*|reconcil\w*|jumlahkan|sum|subtract|kurangi)\b",
            question,
            re.IGNORECASE,
        )
        or re.search(r"\b(?:mengapa|why|prediksi|forecast|usd|eur|gbp)\b|[$€£]", question, re.IGNORECASE)
    ):
        return None
    periods = {match.groups() for match in HALF.finditer(question.upper())}
    if len(periods) > 1 or re.search(
        r"\b(?:FY\s*[\d-]+|[1-4]Q\s*\d+|Q[1-4]\s*\d+|20\d{2})\b",
        HALF.sub("", question),
        re.IGNORECASE,
    ):
        return None
    rounding = ROUNDING.search(question)
    numeral = rounding[1].casefold() if rounding else "two"
    precision = (
        int(numeral) if re.fullmatch(r"[0-4]", numeral) else PRECISION.get(numeral)
    )
    if precision is None:
        return None
    doc = next(iter(names))
    if doc not in params["docs"] or not names[doc].lower().endswith(".pdf"):
        return None
    pages = {}
    for row in rows:
        page = re.match(r"^Halaman (\d+)\b", row["location"])
        if (
            row["doc"] == doc
            and page
            and row["method"] in {"Markdown", "teks", "tabel"}
            and all(
                re.search(
                    r"(?im)^\s*\|?\s*" + pattern + r"(?:\s{2,}|\s*\|)", row["body"]
                )
                for pattern in ROWS
            )
        ):
            pages.setdefault(int(page[1]), row)
    if not pages:
        return None
    records = store.query(
        "SELECT original FROM attachment WHERE scope=$scope AND doc=$doc AND expires_at > time::now()",
        {"scope": params["scope"], "doc": doc},
    )
    if not records or not isinstance(data := records[0].get("original"), bytes):
        return None
    matches = []
    try:
        with PDFIUM_LOCK, closing(pdfium.PdfDocument(data)) as pdf:
            for number, row in pages.items():
                if 1 <= number <= len(pdf):
                    with closing(pdf[number - 1]) as page:
                        matches.extend((row, bridge) for bridge in _bridge(page, question, periods))
    except (pdfium.PdfiumError, ValueError, IndexError, OverflowError):
        return None
    if len(matches) != 1:
        return None
    row, bridge = matches[0]
    evidence = {
        key: row[key] for key in ("doc", "location", "body", "method", "ordinal")
    }
    return {
        "text": _render(bridge, lang, precision) + " [1]",
        "used": [1],
        "evidence": [evidence | {"id": 1, "name": names[row["doc"]]}],
    }

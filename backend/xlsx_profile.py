"""Recognize source-addressed worksheet metadata and fiscal tables from cell content."""

import re
from datetime import date, datetime, time
from decimal import Decimal
from itertools import chain, pairwise

from openpyxl.utils import get_column_letter


_YEAR = r"[1-9][0-9]{3}"
_PERIOD = re.compile(rf"(?:(?:fy|fiscal year|tahun(?: fiskal| buku)?|year ended)[ \t:.-]*)?({_YEAR})", re.I)
_DATE_YEAR = re.compile(rf"(?<!\d)({_YEAR})(?!\d)")
_DATE_LIKE = re.compile(rf"(?:{_YEAR}[-/.]\d{{1,2}}[-/.]\d{{1,2}}(?:[ T\d:.+Z-]*)?|\d{{1,2}}[-/.]\d{{1,2}}[-/.]{_YEAR}|\d{{1,2}}\s+[^\W\d_]+\s+{_YEAR})", re.I)
_CURRENT = re.compile(r"\b(?:current|berjalan|kini|ini)\b")
_PRIOR = re.compile(r"\b(?:prior|previous|preceding|sebelumnya|lalu)\b")
_DATE_LABEL = re.compile(r"\b(?:date|tanggal|period end|year end|akhir periode|akhir tahun buku)\b")
_START = re.compile(r"\b(?:start|beginning|commencement|awal|mulai)\b")
_CURRENCY_LABEL = re.compile(r"\b(?:currency|mata uang|valuta)\b")
_UNIT_LABEL = re.compile(r"\b(?:unit of (?:presentation|measure(?:ment)?)|reporting units?|presentation units?|units? reported in|units?|rounding|scale|denomination|skala|pembulatan|satuan)\b")
_ENTITY_LABEL = re.compile(r"(?:company|issuer|entity|reporting entity|nama (?:entitas|emiten|perusahaan)(?: pelapor)?|(?:company|issuer|entity|reporting entity) name|name of (?:the )?(?:company|issuer|entity|reporting entity)|entitas pelapor)")
_ENTITY_CODE = re.compile(r"(?:ticker(?: symbol)?|stock (?:code|symbol)|issuer code|kode (?:saham|emiten))")
_SECTION = re.compile(r"(?:workbook |report |document |financial |sheet )?(?:metadata|general information|report information|report details|reporting information|informasi umum|informasi laporan|informasi entitas|rincian laporan)")
_UNITS = {
    "trillion": ("trillion", 1_000_000_000_000), "triliun": ("trillion", 1_000_000_000_000),
    "billion": ("billion", 1_000_000_000), "miliar": ("billion", 1_000_000_000),
    "milyar": ("billion", 1_000_000_000), "million": ("million", 1_000_000),
    "juta": ("million", 1_000_000), "thousand": ("thousand", 1_000),
    "ribu": ("thousand", 1_000), "unit": ("unit", 1), "satuan": ("unit", 1),
}
_CURRENCY_ALIASES = {
    "rp": "IDR", "idr": "IDR", "rupiah": "IDR", "usd": "USD", "us$": "USD",
    "us dollar": "USD", "us dollars": "USD", "eur": "EUR", "€": "EUR", "euro": "EUR",
    "gbp": "GBP", "£": "GBP", "pound sterling": "GBP", "jpy": "JPY", "yen": "JPY",
    "cny": "CNY", "yuan": "CNY", "sgd": "SGD", "s$": "SGD", "aud": "AUD", "a$": "AUD",
    "cad": "CAD", "myr": "MYR", "ringgit": "MYR", "hkd": "HKD", "hk$": "HKD",
}
_FIELD = re.compile(r"[^\W\d_][\w /().,&'’\-–—]{0,139}")
_LABEL_HEADER = re.compile(r"(?:metric|measure|account|description|item(?: description)?|label|line item|uraian|akun|pos|keterangan|metrik|english|indonesian|bahasa indonesia)")
_ACCOUNTING_ROLES = {
    "total assets": "assets", "total aset": "assets", "total liabilities": "liabilities",
    "total liabilitas": "liabilities", "total equity": "equity", "total ekuitas": "equity",
    "total profit (loss)": "profit", "profit (loss) attributable to parent entity": "parent",
    "profit (loss) attributable to non-controlling interests": "nci", "cash and cash equivalents": "position",
    "total net increase (decrease) in cash and cash equivalents": "net",
    "cash and cash equivalents cash flows, beginning of the period": "open",
    "effect of exchange rate changes on cash and cash equivalents": "fx",
    "cash and cash equivalent of deconsolidated subsidiaries": "decon",
    "other increase (decrease) in cash and cash equivalents": "other",
    "cash and cash equivalents cash flows, end of the period": "close",
}


def _key(value):
    value = re.sub(r"(?<=[a-z])(?=[A-Z])", " ", str(value))
    return " ".join(re.sub(r"[_:：]+", " ", value).casefold().split())


def _clean(value):
    if isinstance(value, datetime) and value.time() == time():
        return value.date().isoformat()
    return str(value).strip()


def _ref(column, row):
    return f"{get_column_letter(column)}{row}"


def _role(key):
    current, prior = bool(_CURRENT.search(key)), bool(_PRIOR.search(key))
    return ("current" if current else "prior") if current != prior else None


def _classify(label):
    key = _key(label)
    if re.fullmatch(r"(?:scope of (?:consolidation|reporting)|(?:reporting|consolidation|consolidated) scope|(?:cakupan|lingkup|lingkungan|ruang lingkup|status) (?:konsolidasi|pelaporan)|basis of consolidation)", key):
        return "reporting_scope"
    if _DATE_LABEL.search(key):
        return "date"
    if _UNIT_LABEL.search(key):
        return "unit"
    if _CURRENCY_LABEL.search(key):
        return "currency"
    if _ENTITY_LABEL.fullmatch(key):
        return "entity"
    if _ENTITY_CODE.fullmatch(key):
        return "entity_code"
    return None


def _currency(value):
    key = _key(value)
    if key in _CURRENCY_ALIASES:
        return _CURRENCY_ALIASES[key]
    candidates = {
        code for name, code in _CURRENCY_ALIASES.items()
        if re.search(rf"(?<!\w){re.escape(name)}(?!\w)", key)
    }
    if not candidates and re.fullmatch(r"[A-Z]{3}", str(value).strip()):
        return str(value).strip()
    return next(iter(candidates)) if len(candidates) == 1 else None


def _unit(value):
    key = _key(value)
    tokens = re.findall(r"[^\W\d_]+", key)
    matches = {_UNITS.get(token, _UNITS.get(token.removesuffix("s"))) for token in tokens}
    matches.discard(None)
    return next(iter(matches)) if len(matches) == 1 else None


def _year(value):
    match = _PERIOD.fullmatch(str(value).strip())
    if match:
        return int(match[1])
    if isinstance(value, date):
        return value.year
    if _DATE_LIKE.fullmatch(str(value).strip()):
        match = _DATE_YEAR.search(str(value))
        return int(match[1]) if match else None
    return None


def _metadata_field(sheet, row, label_col, label, value_col, value, general=False):
    if not _FIELD.fullmatch(label):
        return None
    kind = _classify(label)
    if not kind and not general:
        return None
    if isinstance(value, bool) or value is None:
        return None
    display = _clean(value)
    if not display or len(display) > 1000:
        return None
    if kind == "date" and not _year(value):
        return None
    if kind == "currency" and not _currency(value):
        return None
    # An explicit unit field also describes nonmonetary units (kg, barrels, etc.).
    if kind == "unit" and (not isinstance(value, str) or len(display) > 120):
        return None
    if kind in {"entity", "entity_code"} and not isinstance(value, str):
        return None
    field = {
        "kind": kind or "field", "label": label, "value": display,
        "label_cell": _ref(label_col, row), "value_cell": _ref(value_col, row),
        "sheet": sheet,
    }
    if kind == "date" and (role := _role(_key(label))) and not _START.search(_key(label)):
        field.update(period=role, year=_year(value))
    return field


def worksheet_metadata(sheet, rows):
    """Scan physical occupied cells, including rows beyond tabular indexing limits."""
    section_row = None
    # One-row lookahead distinguishes adjacent table headings (e.g. a unit
    # column followed by another metric) from a label and its declared value.
    rows = iter(rows)
    pending = next(rows, None)
    for following in chain(rows, (None,)):
        if pending is None:
            break
        row, cells = pending
        pending = following
        next_cells = following[1] if following and following[0] == row + 1 else {}
        values = [(c, cell["value"]) for c, cell in sorted(cells.items()) if cell["value"] is not None and str(cell["value"]).strip()]
        if not values:
            continue
        if len(values) == 1 and _SECTION.fullmatch(_key(values[0][1])):
            section_row = row
            continue
        if section_row is not None and (row - section_row > 3 or len(values) > 2):
            section_row = None
        in_section = section_row is not None
        candidates = []
        for col, value in values:
            if isinstance(value, str) and (parts := re.split(r"[:：]\s*", value.strip(), maxsplit=1)) and len(parts) == 2:
                candidates.append((col, parts[0].strip(), col, parts[1], in_section))
        if len(values) == 2:
            (label_col, label), (value_col, value) = values
            if isinstance(label, str):
                candidates.append((label_col, label.strip().rstrip(":："), value_col, value, in_section))
        elif len(values) <= 12:
            # Multiple metadata pairs can share one row; require a semantic key for each pair.
            for (label_col, label), (value_col, value) in pairwise(values):
                if isinstance(label, str) and not _classify(str(value)):
                    candidates.append((label_col, label.strip().rstrip(":："), value_col, value, False))
        found = set()
        for label_col, label, value_col, value, general in candidates:
            if (label_col, value_col) in found:
                continue
            if (label_col != value_col and not in_section and len(values) >= 2
                    and all(isinstance(v,str) for _,v in values)
                    and any(next_cells.get(c, {}).get('data_type') in {'n','d','b'} for c in (label_col,value_col))
                    and next_cells.get(label_col) and next_cells.get(value_col)
                    and not _classify(str(next_cells[label_col].get('value','')))):
                continue
            field = _metadata_field(sheet, row, label_col, label, value_col, value, general)
            if field is not None:
                found.add((label_col, value_col))
                yield field
        if section_row is not None:
            section_row = row if found else None


def metadata_blocks(fields):
    lines, records, size = [], [], 0
    for field in fields:
        sheet = field["sheet"]
        label_at = f"{sheet}!{field['label_cell']}"
        value_at = f"{sheet}!{field['value_cell']}"
        anchors = value_at if label_at == value_at else f"{label_at}, {value_at}"
        value = " ".join(field["value"].split())
        line = f"{field['label']}: {value} (sel {anchors})"
        if size + len(line) + 1 > 1550 and lines:
            yield _metadata_block(lines, records)
            lines, records, size = [], [], 0
        lines.append(line)
        records.append(field)
        size += len(line) + 1
    if lines:
        yield _metadata_block(lines, records)


def _metadata_block(lines, records):
    sheet = records[0]["sheet"]
    refs = list(dict.fromkeys(ref for f in records for ref in (f["label_cell"], f["value_cell"])))
    where = ", ".join(refs) if len(refs) <= 6 else f"{refs[0]} … {refs[-1]}"
    return (
        f"Sheet {sheet} · metadata · sel {where}", "\n".join(lines), "teks", None,
        {"kind": "xlsx_metadata", "sheet": sheet, "cells": records.copy()},
    )


def fiscal_context(sheet, metadata):
    """Only use consensus, preferring worksheet declarations to workbook-wide ones."""
    def resolve(project):
        found = [(project(field), field) for field in metadata]
        found = [(value, field) for value, field in found if value is not None]
        local = [(value, f) for value, f in found if f["sheet"] == sheet]
        pool = local or found
        return pool[0] if pool and len({value for value, _ in pool}) == 1 else (None, None)

    years = {role: resolve(lambda f: f.get("year") if f.get("period") == role else None)
             for role in ("current", "prior")}
    currency, currency_source = resolve(lambda f: _currency(f["value"]) if f["kind"] in {"currency", "unit"} else None)
    scale, scale_source = resolve(lambda f: _unit(f["value"]) if f["kind"] == "unit" else None)
    entity, entity_source = resolve(lambda f: f["value"] if f["kind"] == "entity" else None)
    if entity is None:
        entity, entity_source = resolve(lambda f: f["value"] if f["kind"] == "entity_code" else None)
    return {
        "years": years, "currency": currency, "scale": scale, "entity": entity,
        "sources": {key: f for key, f in (("currency", currency_source), ("unit", scale_source), ("entity", entity_source)) if f},
    }


def _period_headers(cells, years):
    explicit = {column: _year(cell["value"]) for column, cell in cells.items()}
    explicit_years = {year for year in explicit.values() if year}
    result = {}
    for column, cell in sorted(cells.items()):
        value = cell["value"]
        year, source = explicit[column], None
        if year is None and value is not None:
            key = _key(value)
            role = _role(key)
            if role and re.search(r"\b(?:fy|year|period|duration|instant|tahun|periode)\b", key):
                year, source = years[role]
        if year is not None:
            result[column] = (year, _clean(value), source)
    # A second corroborating year and a row-label column are required. A fiscal
    # label may accompany plain numeric/datetime headers, but ordinary data rows
    # accidentally containing four-digit amounts are not new period headers.
    is_header = any(_LABEL_HEADER.fullmatch(_key(c["value"])) for col, c in cells.items() if col not in result)
    explicit_text = any(isinstance(cells[col]["value"], str) or cells[col]["data_type"] == "d" for col in result)
    if len({p[0] for p in result.values()}) != len(result) or len(result) < 2:
        return {}
    if len(explicit_years) > 1 and not (is_header or explicit_text or len(result) == len(cells)):
        return {}
    return result


def _raw_number(cell):
    raw = cell.get("value")
    return str(raw) if cell.get("data_type") == "n" and type(raw) in (int, float) and Decimal(str(raw)).is_finite() else None


def fiscal_rows(sheet, rows, profile):
    """Yield candidates from explicit period headers and source-labelled numeric rows."""
    if not profile["currency"] or not profile["scale"]:
        return
    periods, missed = {}, 0
    for row, cells in rows.items():
        header = _period_headers(cells, profile["years"])
        if header:
            header_row, periods, missed = row, header, 0
            continue
        if not periods:
            continue
        labels = [(col, cell["value"].strip()) for col, cell in sorted(cells.items())
                  if col not in periods and isinstance(cell["value"], str) and _FIELD.fullmatch(cell["value"].strip())]
        values = {col: _raw_number(cells.get(col, {})) for col in periods}
        if labels and (any(value is not None for value in values.values())
                       or any(_key(text) in _ACCOUNTING_ROLES for _, text in labels)):
            missed = 0
            # Period columns and the exact source labels remain separable from
            # unrelated blank/intervening physical columns.
            yield sheet, row, header_row, periods, labels, values, cells, profile
        else:
            missed += 1
            if missed == 3:
                periods = {}


def fiscal_block(candidate):
    sheet, row, header_row, periods, labels, values, _, profile = candidate
    cols = [col for col, value in values.items() if value is not None]
    if len(cols) < 2:
        return None
    left, right = min(cols), max(cols)
    currency = profile["currency"]
    scale, factor = profile["scale"]
    unit = f"{currency} {scale}"
    title = " · ".join(dict.fromkeys([*([profile["entity"]] if profile["entity"] else []), *(label for _, label in labels)]))
    refs = [_ref(left, row), _ref(right, row)]
    ref = ":".join(refs)
    cell_list = ", ".join(_ref(col, row) for col in cols)
    loc = f"Sheet {sheet} · sel {cell_list}"
    name = f"Sheet {sheet} · {labels[0][1]} ({ref})"
    header, raw_values = [""] * (right - left + 1), [""] * (right - left + 1)
    cell_types, evidence = {}, []
    normalized = currency == "IDR"
    column_heading = "| Tahun fiskal | Nilai sumber | Sel sumber | Header sumber |"
    divider = "| --- | --- | --- | --- |"
    if normalized:
        column_heading += " Nilai (Rp miliar) |"
        divider += " --- |"
    lines = [title, f"Satuan sumber: {unit}", "", column_heading, divider]
    for col in cols:
        year, original, source = periods[col]
        raw, cell, header_cell = values[col], _ref(col, row), _ref(col, header_row)
        header[col - left], raw_values[col - left] = f"{year} ({original})", raw
        cell_types[f"0:{col - left}"] = "number"
        record = {"year": year, "source_header": original, "header_cell": header_cell, "cell": cell, "column": col}
        if normalized:
            record["value_rp_billion"] = str(Decimal(raw) * Decimal(factor) / Decimal(1_000_000_000))
        if source:
            record["period_source"] = {"sheet": source["sheet"], "cell": source["value_cell"]}
        evidence.append(record)
        escaped = original.replace("|", "&#124;").replace("\n", " ")
        line = f"| {year} | {raw} | {sheet}!{cell} | {sheet}!{header_cell}: {escaped} |"
        if normalized:
            line += f" {record['value_rp_billion']} |"
        lines.append(line)
    grid = {"table": name, "sheet": sheet, "ref": ref, "title": f"{title} · Satuan sumber: {unit}",
            "source_unit": unit, "header": header, "fiscal_periods": evidence, "first": row,
            "first_column": left, "header_row": header_row, "rows": [raw_values], "cell_types": cell_types,
            "summary_rows": [], "fiscal_label": labels[0][1], "fiscal_aliases": [label for _, label in labels],
            "fiscal_label_cells": [_ref(col, row) for col, _ in labels],
            "fiscal_metadata": profile["sources"]}
    if profile["entity"]:
        grid["fiscal_entity"] = profile["entity"]
    return loc, "\n".join(lines), "tabel", grid


def accounting_operands(candidates):
    """Use the same verified coordinates, headers and amounts for accounting checks."""
    for sheet, row, header_row, periods, labels, values, cells, profile in candidates:
        roles = {_ACCOUNTING_ROLES[_key(text)]: text for _, text in labels if _key(text) in _ACCOUNTING_ROLES}
        if len(roles) != 1:
            continue
        role, label = next(iter(roles.items()))
        unit = f"{profile['currency']} {profile['scale'][0]}"
        for col, (year, original, _) in periods.items():
            cell = cells.get(col, {})
            yield unit, (year, role, {
                "sheet": sheet, "ref": _ref(col, row), "row": row, "header": original,
                "header_ref": _ref(col, header_row), "label_en": label, "label_id": labels[0][1],
                "value": values[col], "blank": cell.get("value") is None and not cell.get("has_formula"),
            })

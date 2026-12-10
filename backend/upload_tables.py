"""Exact, whole-column operations on native rows of uploaded tables."""

import re
from collections import defaultdict
from decimal import Decimal, InvalidOperation, localcontext

from openpyxl.utils import get_column_letter

from . import prompts

_SUMMARY_LABEL = re.compile(
    r"(?:sub[\s-]*total(?:\s+.+)?|grand[\s-]+total|total|jumlah(?:\s+keseluruhan)?|rata[\s-]+rata)\s*:?",
    re.IGNORECASE,
)
_CURRENCY_UNITS = {
    "rp": "IDR",
    "rp.": "IDR",
    "idr": "IDR",
    "us$": "USD",
    "usd": "USD",
    "€": "EUR",
    "eur": "EUR",
    "£": "GBP",
    "gbp": "GBP",
}
_CURRENCY = "|".join(
    re.escape(symbol) for symbol in sorted(_CURRENCY_UNITS, key=len, reverse=True)
)
_GROUP_SPACE = " \u00a0\u202f"
_TEXT_NUMBER = re.compile(
    rf"(?P<sign>[+-])?\s*+(?:(?P<prefix>{_CURRENCY})\s*+)?"
    rf"(?P<after_prefix>[+-])?\s*+"
    rf"(?P<number>[0-9.,]+(?:[{_GROUP_SPACE}][0-9.,]+)*)"
    rf"\s*+(?P<suffix>{_CURRENCY}|%)?",
    re.IGNORECASE,
)
_DISPLAY_UNITS = {
    "number": "{}",
    "IDR": "Rp {}",
    "USD": "USD {}",
    "EUR": "EUR {}",
    "GBP": "GBP {}",
    "percent": "{}%",
}


def is_summary_row(grid, offset, row, *, measure, label=None):
    if offset in grid.get("summary_rows", ()):
        return True
    # Text-only tables have no totals-row metadata. A generic "Total X" is
    # not a summary marker; it can be an ordinary product, place, or entity.
    if label is None:
        candidates = (str(v).strip() for i, v in enumerate(row) if i != measure and v is not None)
        value = next((v for v in candidates if v and not _TEXT_NUMBER.fullmatch(v)), "")
    else:
        value = str(row[label]).strip() if label < len(row) else ""
    return _SUMMARY_LABEL.fullmatch(value) is not None


def grid_coordinates(grid, offset, index):
    """Return (row, column, address), or refuse malformed sheet coordinates."""
    first = grid.get("first")
    sheet = grid.get("sheet")
    left = grid.get("first_column", 1 if sheet is None else None)
    if type(first) is not int or first < 1 or type(left) is not int or left < 1:
        return None
    row, column = first + offset, left + index
    if not (1 <= row <= 1048576 and 1 <= column <= 16384):
        return None
    if sheet is not None and (not isinstance(sheet, str) or not sheet):
        return None
    address = f"{get_column_letter(column)}{row}"
    return row, column, f"{sheet}!{address}" if sheet else address


def _locale_patterns():
    for thousands, decimal in ((".", ","), (",", ".")):
        grouping = rf"(?:{re.escape(thousands)}[0-9]{{3}})+"
        space_grouping = rf"(?:[{_GROUP_SPACE}][0-9]{{3}})+"
        whole = rf"(?:[0-9]+|[1-9][0-9]{{0,2}}(?:{grouping}|{space_grouping}))"
        fractional = rf"{re.escape(decimal)}[0-9]+"
        yield (
            re.compile(rf"(?:{whole}(?:{fractional})?|{fractional})"),
            str.maketrans(
                {decimal: ".", thousands: None, **dict.fromkeys(_GROUP_SPACE)}
            ),
        )


_LOCALE_PATTERNS = tuple(_locale_patterns())


def _text_value(cell):
    # Both locales are supported, but the value must have just one interpretation.
    cell = cell.replace("−", "-")
    accounting = cell.startswith("(") and cell.endswith(")")
    if accounting:
        cell = cell[1:-1].strip()
    match = _TEXT_NUMBER.fullmatch(cell)
    if not match:
        return None
    sign, prefix, after_prefix, number, suffix = match.groups()
    if (
        (prefix and suffix)
        or (after_prefix and (not prefix or sign))
        or (accounting and (sign or after_prefix))
    ):
        return None
    unit = (prefix or suffix or "").casefold()
    unit = "percent" if unit == "%" else _CURRENCY_UNITS.get(unit, "number")
    values = {
        Decimal(number.translate(translation))
        for pattern, translation in _LOCALE_PATTERNS
        if pattern.fullmatch(number)
    }
    if len(values) != 1:
        return None
    value = values.pop()
    if accounting or (sign or after_prefix) == "-":
        value = value.copy_negate()
    return value, unit


def _cell_value(cell, kind):
    if kind is None:
        return _text_value(cell)
    if kind not in _DISPLAY_UNITS:
        return None
    try:
        number = Decimal(cell)
    except InvalidOperation:
        return None
    if not number.is_finite():
        return None
    if kind == "percent":
        # The workbook stores a fraction while textual percent values are displayed.
        number = number.scaleb(2)
    return number, kind


def _calculate(operation, values):
    if operation == "minimum":
        return min(values)
    if operation in {"maksimum", "maximum"}:
        return max(values)
    with localcontext() as context:
        # Keep the sum exact even when inputs have different numbers of decimal digits.
        width = max(v.adjusted() for v in values) - min(
            v.as_tuple().exponent for v in values
        )
        context.prec = max(context.prec, width + 1 + len(str(len(values))))
        total = sum(values, Decimal(0))
        return (
            total / len(values)
            if (operation.startswith("rata") or operation == "average")
            else total
        )


def _format_result(value, unit):
    formatted = format(value if value else abs(value), "f")
    if "." in formatted:
        formatted = formatted.rstrip("0").rstrip(".")
    return _DISPLAY_UNITS[unit].format(formatted)


def _problem(name, table, row, problem_key, lang=prompts.DEFAULT_LANGUAGE):
    return {
        "text": prompts.table_problem_text(name, table, row, problem_key, lang),
        "used": [],
        "evidence": [],
    }


def aggregate(question, blocks, names):
    match = re.fullmatch(
        r"(?:berapa(?:kah)?\s+|hitung(?:kan)?\s+)?(total|jumlah|rata[- ]rata|minimum|maksimum)\s+(?:pada\s+)?kolom\s+(.+?)[?!.]*",
        question.strip(),
        re.IGNORECASE,
    )
    if not match:
        return None
    op, label = match.groups()
    return aggregate_column(op, label, blocks, names)


def aggregate_column(op, label, blocks, names, lang=prompts.DEFAULT_LANGUAGE):
    lang = prompts.normalize_language(lang)
    operation = op.casefold()
    label = label.strip().strip("'\x22").casefold()
    tables = defaultdict(list)
    for block in blocks:
        grid = block.get("grid") or {}
        headers = [str(v).strip().casefold() for v in grid.get("header", [])]
        if headers.count(label) == 1:
            tables[block["doc"], grid["table"]].append(
                (grid, headers.index(label), block.get("ordinal"))
            )
    evidence = []
    results = []
    for (doc, table), parts in tables.items():
        values = []
        unit = None
        skipped_summary = 0
        skipped_empty = 0
        ordered_parts = sorted(parts, key=lambda part: part[0]["first"])
        for grid, idx, _ in ordered_parts:
            kinds = grid.get("cell_types", {})
            for offset, row in enumerate(grid["rows"]):
                if is_summary_row(grid, offset, row, measure=idx):
                    skipped_summary += 1
                    continue
                kind = kinds.get(f"{offset}:{idx}")
                cell = row[idx] if idx < len(row) else None
                cell = str(cell).strip() if cell is not None else ""
                row_number = grid["first"] + offset
                if kind == "unavailable":
                    return _problem(
                        names[doc],
                        table,
                        row_number,
                        "unavailable_formula",
                        lang,
                    )
                if not cell and kind is None:
                    skipped_empty += 1
                    continue
                parsed = _cell_value(cell, kind)
                if parsed is None:
                    return _problem(
                        names[doc],
                        table,
                        row_number,
                        "ambiguous_number",
                        lang,
                    )
                number, current_unit = parsed
                if unit is not None and current_unit != unit:
                    return _problem(
                        names[doc],
                        table,
                        row_number,
                        "mixed_units",
                        lang,
                    )
                unit = current_unit
                values.append(number)
        if not values and not skipped_summary:
            continue
        n = len(evidence) + 1
        formatted = (
            _format_result(_calculate(operation, values), unit) if values else None
        )
        texts = prompts.table_aggregation_texts(
            op=op,
            label=label,
            doc_name=names[doc],
            table=table,
            first=ordered_parts[0][0]["first"],
            last=max(g["first"] + len(g["rows"]) - 1 for g, _, _ in parts),
            value_count=len(values),
            skipped_summary=skipped_summary,
            skipped_empty=skipped_empty,
            formatted=formatted,
            evidence_id=n,
            lang=lang,
        )
        evidence.append(
            {
                "id": n,
                "doc": doc,
                "name": names[doc],
                "location": texts["location"],
                "method": texts["method"],
                **({"ordinal": ordered_parts[0][2]} if ordered_parts[0][2] is not None else {}),
                "body": texts["body"],
            }
        )
        results.append(texts["result"])
    return {
        "text": "\n".join(results) or prompts.table_column_not_found_text(lang),
        "used": list(range(1, len(evidence) + 1)),
        "evidence": evidence,
    }

"""Exact, whole-column operations on native rows of uploaded tables."""

import re
from collections import defaultdict
from decimal import Decimal, InvalidOperation, localcontext

_SUMMARY_LABEL = re.compile(
    r"^(?:sub[\s-]*total|grand[\s-]+total|total|jumlah|rata[\s-]+rata)\b",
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
    if operation == "maksimum":
        return max(values)
    with localcontext() as context:
        # Keep the sum exact even when inputs have different numbers of decimal digits.
        width = max(v.adjusted() for v in values) - min(
            v.as_tuple().exponent for v in values
        )
        context.prec = max(context.prec, width + 1 + len(str(len(values))))
        total = sum(values, Decimal(0))
        return total / len(values) if operation.startswith("rata") else total


def _format_result(value, unit):
    formatted = format(value if value else abs(value), "f")
    if "." in formatted:
        formatted = formatted.rstrip("0").rstrip(".")
    return _DISPLAY_UNITS[unit].format(formatted)


def _problem(name, table, row, message):
    return {
        "text": f"{name} · {table} · baris {row}. {message}",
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


def aggregate_column(op, label, blocks, names):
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
            summary_rows = set(grid.get("summary_rows", ()))
            for offset, row in enumerate(grid["rows"]):
                if offset in summary_rows or any(
                    _SUMMARY_LABEL.match(str(value).strip())
                    for i, value in enumerate(row)
                    if i != idx
                ):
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
                        "Rumus Excel belum memiliki hasil tersimpan. Buka berkas di Excel, hitung ulang rumus, lalu simpan dan unggah kembali.",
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
                        "Kolom mengandung nilai nonnumerik atau format angka ambigu. Gunakan satuan dan pemisah desimal yang jelas pada sumber.",
                    )
                number, current_unit = parsed
                if unit is not None and current_unit != unit:
                    return _problem(
                        names[doc],
                        table,
                        row_number,
                        "Kolom berisi satuan campuran. Samakan satuan pada sumber agar nilai dapat dihitung.",
                    )
                unit = current_unit
                values.append(number)
        if not values and not skipped_summary:
            continue
        n = len(evidence) + 1
        counts = (
            f"{len(values)} nilai numerik pada kolom {label}, "
            f"{skipped_summary} baris ringkasan dan {skipped_empty} sel kosong dilewati."
        )
        if values:
            formatted = _format_result(_calculate(operation, values), unit)
            body = f"{counts} {op.capitalize()} = {formatted}."
        else:
            formatted = "tidak ada nilai pada baris detail"
            body = f"{counts} Tidak ada nilai pada baris detail."
        first_grid, _, first_ordinal = ordered_parts[0]
        first = first_grid["first"]
        last = max(g["first"] + len(g["rows"]) - 1 for g, _, _ in parts)
        evidence.append(
            {
                "id": n,
                "doc": doc,
                "name": names[doc],
                "location": f"{table} · baris {first}–{last}",
                "method": "agregasi tabel",
                **({"ordinal": first_ordinal} if first_ordinal is not None else {}),
                "body": body,
            }
        )
        results.append(
            f"{names[doc]} · {table}: {formatted} [{n}] "
            f"({len(values)} nilai dihitung, {skipped_summary} baris ringkasan dilewati)"
        )
    return {
        "text": "\n".join(results)
        or "Kolom angka yang diminta belum ditemukan. Periksa berkas yang dipilih dan gunakan nama kolom yang tertera di tabel.",
        "used": list(range(1, len(evidence) + 1)),
        "evidence": evidence,
    }

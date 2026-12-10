"""Deterministic comparison of two fiscal periods in a profiled workbook."""

import re
from decimal import Decimal, InvalidOperation

from . import prompts

FISCAL_COMPARE = "fiscal_compare"
_FISCAL_YEAR = re.compile(r"\b(?:FY[ \t-]*)?((?:19|20)\d{2})\b", re.IGNORECASE)
_UNITS = {"IDR billion": ("miliar", "IDR billion"), "IDR million": ("juta", "IDR million")}


def fiscal_choices(store, params, question):
    years = tuple(sorted({int(year) for year in _FISCAL_YEAR.findall(question)}))
    if len(years) != 2 or not params["docs"]:
        return {}
    rows = store.query(
        "SELECT doc,ordinal,grid.table AS name,grid.title AS title,grid.fiscal_periods AS periods "
        "FROM passage WHERE scope=$scope AND doc IN $docs AND grid.fiscal_periods IS NOT NONE "
        "ORDER BY doc,ordinal",
        params,
    )
    return {
        f"g{i}": row | {"years": years}
        for i, row in enumerate(rows)
        if isinstance(row.get("periods"), list)
        and len(row["periods"]) == 2
        and {p.get("year") for p in row["periods"] if isinstance(p, dict)} == set(years)
    }


def read_fiscal_cells(store, params, names, selection):
    """Read and verify the native fiscal pair shared by comparisons and charts."""
    doc = selection["doc"]
    if doc not in names or doc not in params["docs"]:
        return None
    rows = store.query(
        "SELECT doc,ordinal,location,body,method,grid FROM passage "
        "WHERE scope=$scope AND doc=$doc AND ordinal=$ordinal",
        {"scope": params["scope"], "doc": doc, "ordinal": selection["ordinal"]},
    )
    if len(rows) != 1:
        return None
    source = rows[0]
    grid = source.get("grid") or {}
    cells = grid.get("rows") or []
    periods = grid.get("fiscal_periods") or []
    unit_names = _UNITS.get(grid.get("source_unit"))
    sheet = grid.get("sheet")
    if (
        not unit_names
        or not sheet
        or grid.get("table") != selection["name"]
        or len(cells) != 1
        or len(cells[0]) != 2
        or len(periods) != 2
    ):
        return None
    by_year = {}
    for index, (period, raw) in enumerate(zip(periods, cells[0], strict=True)):
        if (
            not isinstance(period, dict)
            or period.get("cell") != f"{'BC'[index]}{grid.get('first')}"
            or (grid.get("cell_types") or {}).get(f"0:{index}") != "number"
        ):
            return None
        try:
            value = Decimal(str(raw))
        except InvalidOperation:
            return None
        if not value.is_finite():
            return None
        by_year[period.get("year")] = (value, period["cell"])
    first_year, last_year = selection["years"]
    if set(by_year) != {first_year, last_year}:
        return None
    return source, by_year


def fiscal_comparison(store, params, names, selection, *, lang):
    verified = read_fiscal_cells(store, params, names, selection)
    if verified is None:
        return None
    source, by_year = verified
    grid = source["grid"]
    doc, sheet = selection["doc"], grid["sheet"]
    first_year, last_year = selection["years"]
    unit_names = _UNITS[grid["source_unit"]]
    start, start_cell = by_year[first_year]
    end, end_cell = by_year[last_year]
    change = end - start
    english = prompts.normalize_language(lang) == "en"
    unit = unit_names[int(english)]

    def display(value):
        return prompts.format_annual_number(value, lang)

    def amount(value):
        return f"{display(value)} {unit}" if english else f"Rp{display(value)} {unit}"

    direction = ("up" if change > 0 else "down") if english else ("naik" if change > 0 else "turun")
    movement = f"{direction} {amount(abs(change))}" if change else ("unchanged" if english else "tetap")
    if start > 0:
        rate = round(abs(change) * 100 / start, 2)
        movement += (
            (" (less than 0.01%)" if english else " (kurang dari 0,01%)")
            if change and not rate
            else f" ({display(rate)}%)"
        )
    else:
        movement += (
            "; percentage change is not reported because the starting value is zero or negative"
            if english
            else "; persentase perubahan tidak ditampilkan karena nilai awal nol atau negatif"
        )
    title = source["body"].splitlines()[0]
    heading = "Source values" if english else "Nilai sumber"
    change_label = "Change" if english else "Perubahan"
    text = (
        f"**{title}**\n\n"
        f"{heading} [1]:\n\n"
        f"- FY{first_year}: {amount(start)} (`{sheet}!{start_cell}`).\n"
        f"- FY{last_year}: {amount(end)} (`{sheet}!{end_cell}`).\n\n"
        f"**{change_label} FY{first_year} → FY{last_year}:** {movement}. [1]"
    )
    evidence = {key: value for key, value in source.items() if key != "grid"}
    return {"text": text, "used": [1], "evidence": [evidence | {"id": 1, "name": names[doc]}]}

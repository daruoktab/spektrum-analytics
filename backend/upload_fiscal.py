"""Deterministic comparison of two fiscal periods in a profiled workbook."""

import re
from decimal import Decimal, InvalidOperation

from openpyxl.utils.cell import column_index_from_string

from . import prompts
from .upload_tables import grid_coordinates

FISCAL_COMPARE = "fiscal_compare"
_FISCAL_YEAR = re.compile(r"\b(?:FY[ \t-]*)?((?:19|20)\d{2})\b", re.IGNORECASE)
_FISCAL_RANGE = re.compile(
    r"\b(?:FY[ \t-]*)?((?:19|20)\d{2})\s*(?:to|through|hingga|sampai|ke|[-–—])\s*"
    r"(?:FY[ \t-]*)?((?:19|20)\d{2})\b", re.I,
)
_UNITS = {"IDR billion": ("miliar", "IDR billion"), "IDR million": ("juta", "IDR million")}


def _periods_by_year(periods):
    if not isinstance(periods, list) or len(periods) < 2:
        return None
    years = {}
    for period in periods:
        if not isinstance(period, dict):
            return None
        year = period.get("year")
        if type(year) is not int or year in years:
            return None
        years[year] = period
    return years


def fiscal_choices(store, params, question, *, allow_series=False):
    requested = {int(year) for year in _FISCAL_YEAR.findall(question)}
    if allow_series:
        for first, last in _FISCAL_RANGE.findall(question):
            requested.update(range(min(int(first), int(last)), max(int(first), int(last)) + 1))
    years = tuple(sorted(requested))
    if len(years) < 2 or (not allow_series and len(years) != 2) or not params["docs"]:
        return {}
    rows = store.query(
        "SELECT doc,ordinal,grid.table AS name,grid.title AS title,grid.fiscal_periods AS periods, "
        "grid.fiscal_entity AS entity,grid.fiscal_label AS label,grid.fiscal_aliases AS aliases "
        "FROM passage WHERE scope=$scope AND doc IN $docs AND grid.fiscal_periods IS NOT NONE "
        "ORDER BY doc,ordinal",
        params,
    )
    return {
        f"g{i}": row | {"years": years}
        for i, row in enumerate(rows)
        if (periods := _periods_by_year(row.get("periods"))) and set(years) <= periods.keys()
    }


def read_fiscal_cells(store, params, names, selection):
    """Read and verify the native fiscal cells shared by comparisons and charts."""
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
    rows = grid.get("rows") or []
    periods = _periods_by_year(grid.get("fiscal_periods"))
    years = selection["years"]
    sheet = grid.get("sheet")
    left = grid.get("first_column")
    if (
        grid.get("source_unit") not in _UNITS
        or not isinstance(sheet, str) or not sheet
        or type(left) is not int
        or grid.get("table") != selection["name"]
        or len(rows) != 1
        or not periods
        or not set(years) <= periods.keys()
    ):
        return None
    by_year, seen_columns = {}, set()
    for year, period in periods.items():
        cell = period.get("cell")
        match = re.fullmatch(r"([A-Z]{1,3})([1-9][0-9]*)", cell) if isinstance(cell, str) else None
        if not match:
            return None
        column = column_index_from_string(match[1])
        index = column - left
        coordinates = grid_coordinates(grid, 0, index)
        if (column in seen_columns or not 0 <= index < len(rows[0]) or not coordinates
                or coordinates[2] != f"{sheet}!{cell}"
                or ("column" in period and (type(period["column"]) is not int or period["column"] != column))):
            return None
        if "header_cell" in period:
            header = grid.get("header_row")
            if type(header) is not int or not 1 <= header < coordinates[0] or period["header_cell"] != f"{match[1]}{header}":
                return None
        seen_columns.add(column)
        if year not in years:
            continue
        if (grid.get("cell_types") or {}).get(f"0:{index}") != "number":
            return None
        try:
            value = Decimal(str(rows[0][index]))
        except InvalidOperation:
            return None
        if not value.is_finite():
            return None
        by_year[year] = (value, cell, column)
    return source, by_year


def fiscal_comparison(store, params, names, selection, *, lang):
    if len(selection["years"]) != 2:
        return None
    verified = read_fiscal_cells(store, params, names, selection)
    if verified is None:
        return None
    source, by_year = verified
    grid = source["grid"]
    doc, sheet = selection["doc"], grid["sheet"]
    first_year, last_year = selection["years"]
    unit_names = _UNITS[grid["source_unit"]]
    start, start_cell, _ = by_year[first_year]
    end, end_cell, _ = by_year[last_year]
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

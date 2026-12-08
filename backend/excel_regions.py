"""Split a worksheet's occupied cells into source-addressed table and text regions."""

import re
from dataclasses import dataclass
from itertools import chain, groupby

from openpyxl.packaging.relationship import get_dependents, get_rels_path
from openpyxl.utils.cell import get_column_letter, range_boundaries
from openpyxl.worksheet.table import Table
from openpyxl.xml.functions import fromstring

MAX_ROWS = 3000
MAX_COLUMNS = 100
MAX_TABLES = 120
_NUMBER = re.compile(r"[+-]?\d+(?:[.,]\d+)*(?:[Ee][+-]?\d+)?%?")
_NOTE = re.compile(
    r"(?:catatan|sumber|batasan|keterangan|metodologi|notes?|source|limitations?)\s*[:：]",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class TableRegion:
    top: int
    bottom: int
    left: int
    right: int
    name: str = ""
    headers: tuple[str, ...] = ()
    has_header_row: bool = True
    totals_rows: int = 0
    title_rows: tuple[int, ...] = ()
    note_rows: tuple[int, ...] = ()

    @property
    def ref(self):
        first = f"{get_column_letter(self.left)}{self.top}"
        last = f"{get_column_letter(self.right)}{self.bottom}"
        return first if first == last else f"{first}:{last}"

    def overlaps(self, other):
        return (
            self.left <= other.right
            and other.left <= self.right
            and self.top <= other.bottom
            and other.top <= self.bottom
        )


def native_tables(archive, worksheet_path):
    path = get_rels_path(worksheet_path)
    try:
        dependencies = get_dependents(archive, path)
    except KeyError:
        return []
    relations = [
        rel
        for rel in dependencies.find(Table._rel_type)
        if rel.TargetMode != "External"
    ]
    if len(relations) > MAX_TABLES:
        raise ValueError("Lembar kerja melebihi batas 120 tabel Excel.")
    regions = []
    for rel in relations:
        try:
            content = archive.read(rel.target)
        except KeyError as error:
            raise ValueError("Relasi tabel Excel tidak memiliki data.") from error
        table = Table.from_tree(fromstring(content))
        left, top, right, bottom = range_boundaries(table.ref)
        if None in (left, top, right, bottom) or not (
            1 <= left <= right <= 16384 and 1 <= top <= bottom <= 1048576
        ):
            raise ValueError(f"Rentang tabel Excel tidak valid: {table.ref}.")
        if right - left >= MAX_COLUMNS or bottom - top >= MAX_ROWS:
            raise ValueError(
                f"Tabel Excel {table.ref} melebihi batas 3.000 baris atau 100 kolom."
            )
        has_header_row = table.headerRowCount != 0
        totals_rows = table.totalsRowCount or int(table.totalsRowShown is True)
        region = TableRegion(
            top,
            bottom,
            left,
            right,
            name=table.displayName,
            headers=tuple(column.name for column in table.tableColumns),
            has_header_row=has_header_row,
            totals_rows=max(0, min(totals_rows, bottom - top + 1 - has_header_row)),
        )
        if any(region.overlaps(prior) for prior in regions):
            raise ValueError(
                f"Tabel Excel {table.ref} bertumpang tindih dengan tabel lain."
            )
        regions.append(region)
    return sorted(regions, key=lambda region: (region.top, region.left))


def _label(cell):
    value = cell["value"]
    return (
        cell["data_type"] == "s"
        and isinstance(value, str)
        and not _NUMBER.fullmatch(value.strip())
    )


def _note(cells):
    if len(cells) != 1:
        return False
    cell = next(iter(cells.values()))
    value = cell["value"]
    return _label(cell) and (
        bool(_NOTE.match(value.strip())) or len(value.strip()) >= 85
    )


def _header(entries, start):
    for index in range(start, min(start + 5, len(entries))):
        row, cells = entries[index]
        labels = {column for column, cell in cells.items() if _label(cell)}
        following = [
            data
            for physical, data in entries[index + 1 : index + 5]
            if physical - row <= 8
        ]
        if len(cells) >= 2 and len(labels) * 2 > len(cells):
            if any(len(cells.keys() & data.keys()) >= 2 for data in following):
                return index
            break
        if len(cells) != 1 or not labels or _note(cells):
            break
        column = next(iter(labels))
        if (
            following
            and all(set(data) == {column} for data in following)
            and any(
                data[column]["data_type"] == "n" or data[column].get("has_formula")
                for data in following
            )
        ):
            return index
    return None


def _vertical_regions(rows):
    entries = sorted(rows.items())
    starts = []
    for index, (row, _) in enumerate(entries):
        if index and row == entries[index - 1][0] + 1:
            continue
        header = _header(entries, index)
        if header is None:
            continue
        if starts:
            previous = starts[-1][1]
            if header <= previous:
                continue
            labels = [cell["value"] for _, cell in sorted(entries[header][1].items())]
            earlier = [
                cell["value"] for _, cell in sorted(entries[previous][1].items())
            ]
            typed_data = any(
                cell["data_type"] in {"n", "b", "d", "e"} or cell.get("has_formula")
                for _, cells in entries[header + 1 : header + 5]
                for cell in cells.values()
            )
            # A gap inside fully textual data can be a missing row rather than
            # a new section. Require additional evidence before splitting it.
            if not (header > index or labels == earlier or typed_data):
                continue
        starts.append((index, header))

    regions = []
    for order, (start, header) in enumerate(starts):
        end = starts[order + 1][0] if order + 1 < len(starts) else len(entries)
        note_rows = {row for row, cells in entries[header + 1 : end] if _note(cells)}
        data = [
            (row, cells) for row, cells in entries[header:end] if row not in note_rows
        ]
        if len(data) < 2:
            continue
        columns = {column for _, cells in data for column in cells}
        regions.append(
            TableRegion(
                data[0][0],
                data[-1][0],
                min(columns),
                max(columns),
                title_rows=tuple(row for row, _ in entries[start:header]),
                note_rows=tuple(sorted(note_rows)),
            )
        )
    return regions


def inferred_tables(rows):
    columns = sorted({column for cells in rows.values() for column in cells})
    bands = [
        {column for _, column in group}
        for _, group in groupby(enumerate(columns), key=lambda item: item[1] - item[0])
    ]
    if len(bands) < 2:
        return _vertical_regions(rows)
    band_for = {column: index for index, band in enumerate(bands) for column in band}
    band_rows = [{} for _ in bands]
    for row, cells in rows.items():
        for column, value in cells.items():
            band_rows[band_for[column]].setdefault(row, {})[column] = value
    candidates = [_vertical_regions(contents) for contents in band_rows]
    tables_in_bands = [
        any(region.right > region.left for region in regions) for regions in candidates
    ]
    if sum(tables_in_bands) >= 2 or (
        any(tables_in_bands)
        and all(
            found or all(_note(cells) for cells in contents.values())
            for found, contents in zip(tables_in_bands, band_rows)
        )
    ):
        return [region for regions in candidates for region in regions]
    # An empty internal column may belong to one table. Require independent
    # headers and data before splitting at the gap.
    return _vertical_regions(rows)


def take_table(rows, region):
    table = {}
    notes = set(region.note_rows)
    for row in chain(region.title_rows, range(region.top, region.bottom + 1)):
        if row not in rows or row in notes:
            continue
        cells = rows[row]
        for column in list(cells):
            if region.left <= column <= region.right:
                table.setdefault(row, {})[column] = cells.pop(column)
        if not cells:
            del rows[row]
    return table


def text_blocks(location, rows):
    """Keep exact cell labels in searchable text, including very long cells."""
    lines = []
    positions = []
    size = 0

    def block():
        physical_rows, physical_columns = zip(*positions)
        region = TableRegion(
            min(physical_rows),
            max(physical_rows),
            min(physical_columns),
            max(physical_columns),
        )
        return f"{location} · sel {region.ref}", "\n".join(lines), "teks"

    for row, cells in sorted(rows.items()):
        for column, cell in sorted(cells.items()):
            ref = f"{get_column_letter(column)}{row}"
            value = cell["value"]
            text = str(value) if value is not None else "Rumus tanpa hasil tersimpan"
            for start in range(0, len(text), 1400):
                line = f"{ref}: {text[start : start + 1400]}"
                if lines and size + len(line) + 1 > 1600:
                    yield block()
                    lines, positions, size = [], [], 0
                lines.append(line)
                positions.append((row, column))
                size += len(line) + 1
    if lines:
        yield block()

"""Native document blocks and traceable Markdown table windows for uploads."""

import csv
import hashlib
import io
import re
import shutil
import subprocess
import tempfile
from codecs import BOM_UTF8, BOM_UTF16_BE, BOM_UTF16_LE
from functools import lru_cache
from html import unescape
from html.parser import HTMLParser
from itertools import islice
from pathlib import Path
from typing import Any
from unicodedata import category
from zipfile import ZipFile

from docx import Document
from docx.table import Table
from openpyxl import load_workbook
from openpyxl.cell.read_only import ReadOnlyCell
from openpyxl.worksheet._reader import DATA_TAG, FORMULA_TAG, ROW_TAG, WorkSheetParser
from openpyxl.xml.functions import iterparse
from PIL import Image, UnidentifiedImageError
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE
from pypdf import PdfReader, PdfWriter
from pypdf.errors import PdfReadError
from pypdf.generic import ContentStream, DictionaryObject

from .build import extract_facts
from .excel_drawings import excel_drawings
from .excel_regions import (
    MAX_COLUMNS,
    MAX_ROWS,
    inferred_tables,
    native_tables,
    take_table,
    text_blocks,
)
from .schema import METRICS
from .tools import SOURCES
from .upload_reconciliation import (
    accounting_checks,
    conflict_items,
    render_check,
    statement_operands,
)

FORMATS = {
    ".ppt",
    ".doc",
    ".pdf",
    ".pptx",
    ".docx",
    ".xlsx",
    ".csv",
    ".tsv",
    ".txt",
    ".md",
    ".png",
    ".jpg",
    ".jpeg",
}
MAX_CHUNKS = 120
MAX_OCR_CALLS = 6
IDX_SOURCES = {
    source["sha256"].lower(): source
    for source in SOURCES.values()
}


def idx_blocks(source, stream, book):
    metrics = {}
    for fact in extract_facts(source, stream):
        metrics.setdefault(fact[2], []).append(fact)
    headers = {}
    for facts in metrics.values():
        ticker, _, metric, _, _, sheet, _, label, unit = facts[0]
        cells = ", ".join(f[6] for f in facts)
        title = f"{ticker} · {METRICS[metric]} ({label})"
        lines = [
            title,
            "",
            "| Tahun fiskal | Nilai sumber | Satuan sumber | Nilai (Rp miliar) | Sel |",
            "| --- | --- | --- | --- | --- |",
        ]
        for _, year, _, value, raw, fact_sheet, cell, _, fact_unit in facts:
            lines.append(
                f"| {year} | {raw} | {fact_unit} | {value} | {fact_sheet}!{cell} |"
            )
        left, right = sorted(facts, key=lambda fact: fact[6])
        physical_row = int(left[6][1:])
        grid = None
        if (
            left[5] == right[5]
            and left[6] == f"B{physical_row}"
            and right[6] == f"C{physical_row}"
        ):
            if sheet not in headers:
                headers[sheet] = next(
                    book[sheet].iter_rows(
                        min_row=4,
                        max_row=4,
                        min_col=2,
                        max_col=3,
                        values_only=True,
                    )
                )
            ref = f"{left[6]}:{right[6]}"
            periods = [
                {
                    "year": fact[1],
                    "source_header": str(source_header),
                    "cell": fact[6],
                    "value_rp_billion": str(fact[3]),
                }
                for fact, source_header in zip(
                    (left, right), headers[sheet], strict=True
                )
            ]
            grid = {
                "table": f"Sheet {sheet} · {METRICS[metric]} ({ref})",
                "sheet": sheet,
                "ref": ref,
                "title": f"{title} · Satuan sumber: {unit}",
                "source_unit": unit,
                "header": [f"{p['year']} ({p['source_header']})" for p in periods],
                "fiscal_periods": periods,
                "first": physical_row,
                "first_column": 2,
                "header_row": 4,
                "rows": [[str(left[4]), str(right[4])]],
                "cell_types": {"0:0": "number", "0:1": "number"},
                "summary_rows": [],
            }
        yield f"Sheet {sheet} · sel {cells}", "\n".join(lines), "tabel", grid


def table_blocks(rows, location, *, numeric_columns=()):
    rows = list(islice(rows, 3001))
    if len(rows) > 3000 or any(len(row) > 100 for row in rows):
        raise ValueError("Tabel melebihi 3.000 baris atau 100 kolom.")
    start = next(
        (
            i
            for i, row in enumerate(rows)
            if any(x is not None and str(x).strip() for x in row)
        ),
        None,
    )
    if start is None:
        return
    yield from table_windows(
        rows[start:], location, start + 1, numeric_columns=numeric_columns
    )


def table_windows(rows, location, header_row, *, numeric_columns=()):
    def line(row):
        return (
            "| "
            + " | ".join(
                str(x if x is not None else "")
                .replace("|", "&#124;")
                .replace("\n", " ")
                for x in row
            )
            + " |"
        )

    header = rows[0]
    prefix = (
        line(header)
        + "\n"
        + line(
            [
                "---:" if column in numeric_columns else "---"
                for column in range(len(header))
            ]
        )
    )
    body = []
    values = []
    first = header_row + 1

    def block(first, last):
        return (
            f"{location} · baris {first}–{last}",
            prefix + "\n" + "\n".join(body),
            "tabel",
            {
                "table": location,
                "header": [str(v) if v is not None else "" for v in header],
                "rows": values.copy(),
                "first": first,
            },
        )

    for i, row in enumerate(rows[1:], first):
        part = line(row)
        if body and sum(map(len, body)) + len(part) > 1600:
            yield block(first, i - 1)
            first = i
            body = []
            values = []
        body.append(part)
        values.append([str(v) if v is not None else "" for v in row])
    yield block(first if body else header_row, header_row + len(rows) - 1)


class ExcelSheetParser(WorkSheetParser):
    def __init__(self, source, sheet):
        super().__init__(
            source,
            sheet._shared_strings,
            data_only=True,
            epoch=sheet.parent.epoch,
            date_formats=sheet.parent._date_formats,
            timedelta_formats=sheet.parent._timedelta_formats,
        )
        self.summary_formulas = set()

    def parse_cell(self, element):
        cell = super().parse_cell(element)
        formula = element.find(FORMULA_TAG)
        if formula is not None:
            cell["has_formula"] = True
            text = formula.text or ""
            if formula.get("t") == "shared":
                shared_id = formula.get("si")
                if not text and shared_id in self.summary_formulas:
                    cell["summary"] = True
            else:
                shared_id = None
            if re.match(
                r"\s*(?:_xlfn\.)?(?:SUBTOTAL|AGGREGATE)\s*\(", text, re.IGNORECASE
            ):
                cell["summary"] = True
                if shared_id is not None:
                    self.summary_formulas.add(shared_id)
        return cell


def excel_rows(sheet):
    # openpyxl 3.1.5's read-only iterator pads gaps and clips at max_col.
    # Reuse its cell decoding, but inspect only rows actually present in sheetData.
    with sheet._get_source() as source:
        parser = ExcelSheetParser(source, sheet)
        sheet_data = None
        for event, element in iterparse(source, events=("start", "end")):
            if event == "start" and element.tag == DATA_TAG:
                sheet_data = element
            elif event == "end" and sheet_data is not None:
                if element is sheet_data:
                    break
                if element.tag == ROW_TAG:
                    row = parser.parse_row(element)
                    parser.row_dimensions.clear()
                    sheet_data.remove(element)
                    yield row


@lru_cache(maxsize=256)
def excel_number_type(number_format):
    if number_format.casefold() == "general":
        return "number"
    format_code = re.sub(r"\[\$([^\]-]*)(?:-[^\]]+)?\]", r"\1", number_format)
    format_code = re.sub(r"\[[^\]]*\]|[_*].", "", format_code)
    functional = re.sub(r'"[^"]*"|\\.', "", format_code)
    format_code = re.sub(r"[Ee][+-][0#?]+", "", format_code)
    display = format_code.replace('"', "").replace("\\", "").casefold()
    display = re.sub(r"\bus\$", "usd", display)
    tokens = re.findall(r"[^\W\d_]+|%", display)
    tokens.extend(char for char in display if category(char) == "Sc")
    units = {
        "idr": "IDR",
        "rp": "IDR",
        "usd": "USD",
        "eur": "EUR",
        "€": "EUR",
        "gbp": "GBP",
        "£": "GBP",
        "%": "percent" if "%" in functional else "unsupported",
    }
    kinds = {units.get(token, "unsupported") for token in tokens}
    if not kinds:
        return "number"
    return kinds.pop() if len(kinds) == 1 else "unsupported"


def excel_cell_type(sheet, cell):
    if cell["value"] is None:
        return "unavailable" if cell.get("has_formula") else None
    if cell["data_type"] == "n":
        style_cell = ReadOnlyCell(
            sheet,
            cell["row"],
            cell["column"],
            cell["value"],
            cell["data_type"],
            cell["style_id"],
        )
        return excel_number_type(style_cell.number_format)
    if cell["data_type"] in {"b", "d", "e"}:
        return "unsupported"
    return None


def occupied_excel_rows(sheet):
    location = "Sheet " + sheet.title
    rows = {}
    first_row = last_row = 0
    first_column: int | None = None
    last_column: int | None = None
    for row, cells in excel_rows(sheet):
        occupied = {
            cell["column"]: cell
            for cell in cells
            if cell.get("has_formula")
            or (cell["value"] is not None and str(cell["value"]).strip())
        }
        if not occupied:
            continue
        if first_column is None or last_column is None:
            first_row = row
            last_row = row
            first_column, last_column = min(occupied), max(occupied)
        else:
            first_row, last_row = min(first_row, row), max(last_row, row)
            first_column = min(first_column, min(occupied))
            last_column = max(last_column, max(occupied))
        if (
            last_row - first_row >= MAX_ROWS
            or last_column - first_column >= MAX_COLUMNS
        ):
            raise ValueError(f"{location} melebihi batas 3.000 baris atau 100 kolom.")
        rows[row] = occupied
    return dict(sorted(rows.items()))


def excel_table_blocks(sheet, region, rows, qualified):
    location = "Sheet " + sheet.title
    if region.name:
        location += f" · Tabel {region.name} ({region.ref})"
    elif qualified:
        location += f" · Tabel {region.ref}"
    title_rows = [row for row in region.title_rows if row in rows]
    title = "\n".join(
        str(next(iter(rows[row].values()))["value"]) for row in title_rows
    )
    columns = range(region.left, region.right + 1)
    header = []
    for i, column in enumerate(columns):
        cell = rows.get(region.top, {}).get(column, {}) if region.has_header_row else {}
        fallback = region.headers[i] if i < len(region.headers) else ""
        header.append(cell.get("value") if cell.get("value") is not None else fallback)
    first_data_row = region.top + int(region.has_header_row)
    values = [header]
    for row in range(first_data_row, region.bottom + 1):
        cells = rows.get(row, {})
        values.append([cells.get(column, {}).get("value") for column in columns])
    for loc, body, method, grid in table_windows(values, location, first_data_row - 1):
        cell_types = {}
        summary_rows = []
        for offset in range(len(grid["rows"])):
            row = grid["first"] + offset
            cells = rows.get(row, {})
            for column, cell in cells.items():
                kind = excel_cell_type(sheet, cell)
                if kind:
                    cell_types[f"{offset}:{column - region.left}"] = kind
            if row > region.bottom - region.totals_rows or any(
                cell.get("summary") for cell in cells.values()
            ):
                summary_rows.append(offset)
        grid.update(
            sheet=sheet.title,
            ref=region.ref,
            first_column=region.left,
            cell_types=cell_types,
            summary_rows=summary_rows,
        )
        if region.has_header_row:
            grid["header_row"] = region.top
        if title:
            grid.update(title=title, title_rows=title_rows)
            body = f"{title}\n\n{body}"
        yield loc, body, method, grid


def excel_blocks(sheet):
    rows = occupied_excel_rows(sheet)
    native = native_tables(sheet.parent._archive, sheet._worksheet_path)
    regions = [(region, take_table(rows, region)) for region in native]
    regions.extend(
        (region, take_table(rows, region)) for region in inferred_tables(rows)
    )
    regions.sort(key=lambda pair: (pair[0].top, pair[0].left))
    for region, table in regions:
        yield from excel_table_blocks(sheet, region, table, len(regions) > 1)
    yield from text_blocks("Sheet " + sheet.title, rows)


def idx_workbook_blocks(sheets, warnings, limit, *, years, unit):
    sections = []
    operands = []
    for sheet in sheets:
        try:
            rows = occupied_excel_rows(sheet)
            operands.extend(statement_operands(sheet.title, rows, years))
            blocks = list(text_blocks("Sheet " + sheet.title, rows))
        except ValueError as error:
            warnings.append(str(error) + " Lembar kerja tambahan ini dilewati.")
            continue
        if blocks:
            sections.append((sheet.title, blocks))

    # Reserve complete source-cell identities before the per-sheet text quota truncates tails.
    for check in accounting_checks(operands, unit):
        if limit <= 0:
            break
        refs = ', '.join(f"{c['sheet']}!{c['ref']}" for c in check['cells'].values())
        yield f"Rekonsiliasi · {refs}", render_check(check, 'id'), 'teks', None, {'accounting_check': check}
        limit -= 1

    # Share the supplemental budget across visible sheets, retaining capacity
    # for the normalized facts and visual evidence in this workbook.
    quota = [0] * len(sections)
    order = sorted(range(len(sections)), key=lambda i: len(sections[i][1]))
    for position, index in enumerate(order):
        slots = len(sections) - position
        assigned = min(len(sections[index][1]), (limit + slots - 1) // slots)
        quota[index] = assigned
        limit -= assigned
    for (sheet_name, blocks), count in zip(sections, quota):
        yield from blocks[:count]
        if count < len(blocks):
            warnings.append(
                f"Sheet {sheet_name}: {count} dari {len(blocks)} bagian diindeks. "
                f"Bagian mulai {blocks[count][0].split(' · ', 1)[1]} dilewati karena batas dokumen."
            )


def decode_text(data, tabular, warnings):
    try:
        if data.startswith((BOM_UTF16_LE, BOM_UTF16_BE)):
            text = data.decode("utf-16")
        else:
            try:
                text = data.decode("utf-8-sig")
            except UnicodeDecodeError:
                if not tabular or data.startswith(BOM_UTF8):
                    raise
                text = data.decode("cp1252")
                warnings.append("Tabel dibaca dengan pengodean Windows-1252.")
    except UnicodeDecodeError as exc:
        raise ValueError("Pengodean teks tidak dapat dibaca.") from exc
    if tabular and re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]", text):
        raise ValueError("Tabel mengandung karakter kontrol yang tidak didukung.")
    return text


def csv_delimiter(stream, warnings):
    def consistency(delimiter):
        stream.seek(0)
        widths = []
        try:
            # Use logical records so quoted separators and newlines are parsed as
            # field content. Skip blank records, but never scan past the table row limit.
            for row in islice(csv.reader(stream, delimiter=delimiter), 3000):
                if any(value.strip() for value in row):
                    widths.append(len(row))
                    if len(widths) == 32:
                        break
        except csv.Error:
            # A wrong separator can create an unreadably long field. The final
            # reader still reports a parse error if the selected separator fails.
            return 0
        if not widths or widths[0] <= 1:
            return 0
        matches = widths.count(widths[0])
        # table_blocks uses the first nonempty record as the header. Require at
        # least one corroborating record and allow a minority of ragged rows.
        if matches < 2 or 3 * matches < 2 * len(widths):
            return 0
        return matches / len(widths)

    comma, semicolon = (consistency(delimiter) for delimiter in (",", ";"))
    if comma and comma == semicolon:
        warnings.append("Pemisah CSV ambigu; tabel dibaca dengan pemisah koma.")
    # A wider split is not stronger evidence. Favor standard CSV on a tie or
    # when neither candidate is supported, including ordinary one-column files.
    return ";" if semicolon > comma else ","


_UUENCODE_BLOCK = re.compile(
    r"(?ms)^begin\s+[0-7]{3,4}\s+[^\r\n]+\r?\n.*?(?:^end[ \t]*$|\Z)"
)
_DATA_URI_BASE64 = re.compile(
    r"data:[a-z0-9.+-]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=\s]{120,}",
    re.IGNORECASE,
)
_BASE64_LINE_RUN = re.compile(
    r"(?m)(?:^[A-Za-z0-9+/=]{60,}\r?\n){5,}[A-Za-z0-9+/=]{20,}=*\r?$"
)
_SGML_ENVELOPE = re.compile(
    r"(?is)<(?:sec-document|sec-header|document|text)\b"
)
_SGML_TAG = re.compile(
    r"(?im)</?(?:sec-document|sec-header|document|text|type|sequence|filename|description)[^>]*>"
)
_HTML_CLOSE_TAG = re.compile(
    r"(?is)</(?:p|div|table|tr|td|th|font|span|h[1-6]|li|ul|ol|section|article|head|style|script)\s*>"
)
_HTML_ROOT_TAG = re.compile(r"(?is)<\s*(?:!doctype|html|body)\b")
_ZERO_WIDTH = re.compile(r"[\u200b\u200c\u200d\ufeff\u00ad]")


class _PlainTextHTMLParser(HTMLParser):
    """Extract readable lines from raw HTML payloads embedded in plain-text uploads."""

    _SKIP_TAGS = frozenset({"script", "style", "head", "title"})
    _BLOCK_TAGS = frozenset(
        {
            "p",
            "div",
            "br",
            "hr",
            "tr",
            "li",
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "section",
            "article",
            "blockquote",
            "header",
            "footer",
        }
    )
    _CELL_TAGS = frozenset({"td", "th"})

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self._parts: list[str] = []
        self._skip_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        name = tag.lower()
        if name in self._SKIP_TAGS:
            self._skip_depth += 1
        elif self._skip_depth == 0 and name in self._BLOCK_TAGS:
            self._parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        name = tag.lower()
        if name in self._SKIP_TAGS and self._skip_depth > 0:
            self._skip_depth -= 1
        elif self._skip_depth == 0:
            if name in self._BLOCK_TAGS:
                self._parts.append("\n")
            elif name in self._CELL_TAGS:
                self._parts.append("\t")

    def handle_data(self, data: str) -> None:
        if self._skip_depth == 0 and data:
            self._parts.append(data)

    def handle_comment(self, data: str) -> None:
        return

    def text(self) -> str:
        return "".join(self._parts)


def sanitize_plain_text(text: str, warnings: list[str]) -> str:
    """Strip uuencoded/base64 binary blobs and raw HTML/SGML wrappers from `.txt` inputs."""
    cleaned = text
    binary_removed = False
    for pattern in (_UUENCODE_BLOCK, _DATA_URI_BASE64, _BASE64_LINE_RUN):
        cleaned, count = pattern.subn("", cleaned)
        if count:
            binary_removed = True
    if binary_removed:
        warnings.append(
            "Blok biner (uuencode/base64) pada berkas teks dilewati agar indeks tetap bersih."
        )

    has_sgml = bool(_SGML_ENVELOPE.search(cleaned))
    has_html = bool(_HTML_ROOT_TAG.search(cleaned)) or len(_HTML_CLOSE_TAG.findall(cleaned)) >= 3
    if has_sgml or has_html:
        cleaned = _SGML_TAG.sub("", cleaned)
        parser = _PlainTextHTMLParser()
        parser.feed(cleaned)
        parser.close()
        cleaned = unescape(parser.text())
        cleaned = cleaned.replace("\xa0", " ")
        cleaned = _ZERO_WIDTH.sub("", cleaned)
        cleaned = "\n".join(line.strip() for line in cleaned.splitlines())
        cleaned = re.sub(r"\n{3,}", "\n\n", cleaned).strip()
        warnings.append("Markup HTML/SGML pada berkas teks dibersihkan menjadi teks biasa.")

    return cleaned


def extract(name, data, ocr=None, *, markdown_sections=None, pdf_info=None):
    suffix = Path(name).suffix.lower()
    if suffix not in FORMATS:
        raise ValueError(
            "Pilih dokumen PDF, Word (DOC atau DOCX), presentasi PowerPoint (PPT atau PPTX), "
            "tabel XLSX, CSV atau TSV, teks TXT atau Markdown, atau gambar PNG atau JPEG."
        )
    if suffix in {".doc", ".ppt"}:
        executable = (
            shutil.which("soffice")
            or "C:/Program Files/LibreOffice/program/soffice.exe"
        )
        if not Path(executable).is_file():
            raise ValueError(
                "Konversi dokumen Office lama belum tersedia. Simpan berkas Word sebagai DOCX "
                "atau presentasi sebagai PPTX, lalu unggah kembali."
            )
        target = {".doc": "docx", ".ppt": "pptx"}[suffix]
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            original = root / ("source" + suffix)
            original.write_bytes(data)
            subprocess.run(
                [
                    executable,
                    "-env:UserInstallation=" + (root / "profile").as_uri(),
                    "--headless",
                    "--norestore",
                    "--convert-to",
                    target,
                    "--outdir",
                    folder,
                    str(original),
                ],
                timeout=35,
                check=True,
                capture_output=True,
            )
            output = root / ("source." + target)
            if not output.exists() or output.stat().st_size > 16_000_000:
                raise ValueError("Konversi dokumen Office lama gagal.")
            return extract(output.name, output.read_bytes(), ocr)
    stream = io.BytesIO(data)
    if suffix in {".pptx", ".docx", ".xlsx"}:
        with ZipFile(stream) as archive:
            infos = archive.infolist()
            if len(infos) > 2500:
                raise ValueError(
                    "Ukuran dokumen Office setelah diekstrak terlalu besar."
                )
            total_bytes = 0
            for info in infos:
                with archive.open(info) as member:
                    while chunk := member.read(65536):
                        total_bytes += len(chunk)
                        if total_bytes > 40_000_000:
                            raise ValueError(
                                "Ukuran dokumen Office setelah diekstrak terlalu besar."
                            )
        stream.seek(0)
    chunks = []
    warnings = []
    visual_calls = 0
    visual_cache = {}
    extra_pdf_items = {}

    def add(loc, text, method="teks", grid=None, metadata=None, *, export=True):
        text = text.strip()
        if not text:
            return
        if export and markdown_sections is not None and suffix == ".pdf":
            markdown_sections.append((loc, text))
        if method == "tabel" and len(text) > 8000:
            raise ValueError("Baris tabel terlalu panjang.")
        pieces = [text] if method == "tabel" else []
        while method != "tabel" and len(text) > 1800:
            if len(chunks) + len(pieces) >= MAX_CHUNKS:
                raise ValueError(
                    "Isi dokumen melebihi batas 120 bagian teks per berkas. Pisahkan dokumen menurut bab atau bagian, lalu unggah kembali."
                )
            cut = max(text.rfind("\n", 1000, 1800), text.rfind(" ", 1000, 1800))
            if cut < 0:
                cut = 1800
            pieces.append(text[:cut])
            text = text[max(cut - 120, 1) :]
        if method != "tabel":
            pieces.append(text)
        for piece in pieces:
            chunks.append(
                {
                    "location": loc,
                    "body": piece,
                    "method": method,
                    "ordinal": len(chunks),
                    **({"grid": grid} if grid else {}),
                    **({"metadata": metadata} if metadata else {}),
                }
            )
        if len(chunks) > MAX_CHUNKS:
            raise ValueError(
                "Isi dokumen melebihi batas 120 bagian teks per berkas. Pisahkan dokumen menurut bab atau bagian, lalu unggah kembali."
            )

    def image(loc, blob, mime, *, embedded=False, transcribe=True):
        nonlocal visual_calls
        start = len(chunks)
        if embedded:
            if start >= MAX_CHUNKS:
                warnings.append(f"{loc}: gambar melewati batas bagian per berkas.")
                return False
            try:
                with Image.open(io.BytesIO(blob)) as pic:
                    mime = Image.MIME.get(pic.format, "")
            except (OSError, UnidentifiedImageError, Image.DecompressionBombError):
                mime = ""
            if mime not in {"image/png", "image/jpeg", "image/webp", "image/gif"}:
                add(
                    loc,
                    f"Objek gambar pada {loc}. Format ini dapat dilihat di berkas asli.",
                    "gambar",
                )
                return False
            digest = hashlib.sha256(blob).digest()
            previous = visual_cache.get(digest)
            if previous is not None:
                origin, body = previous
                if body:
                    markdown(loc, body, "OCR Gemini")
                    if len(chunks) == start:
                        add(loc, f"Gambar pada {loc}.", "gambar")
                else:
                    add(loc, f"Gambar pada {loc}.", "gambar")
                for part in chunks[start:]:
                    part["visual"] = {"mime": mime, "label": loc, "source": origin}
                return bool(body)
        body = ""
        if not transcribe:
            pass
        elif not ocr:
            warnings.append(
                f"{loc}: pembacaan teks pada gambar memerlukan opsi Google AI saat mengunggah."
            )
        elif visual_calls >= MAX_OCR_CALLS:
            warnings.append(f"{loc}: batas {MAX_OCR_CALLS} panggilan OCR tercapai.")
        elif mime == "image/gif":
            warnings.append(
                f"{loc}: animasi tersedia di pratinjau. Teksnya belum ditranskripsikan."
            )
        else:
            visual_calls += 1
            body = ocr(blob, mime).strip()
            if body.casefold() == "[tidak terbaca]":
                body = ""
            if not body:
                warnings.append(f"{loc}: OCR tidak menemukan teks terbaca.")
        if body:
            markdown(loc, body, "OCR Gemini")
            if embedded and len(chunks) == start:
                add(loc, f"Gambar pada {loc}.", "gambar")
        elif embedded:
            add(loc, f"Gambar pada {loc}.", "gambar")
        if embedded:
            visual_cache[digest] = (start, body)
            chunks[start]["image_bytes"] = blob
            for part in chunks[start:]:
                part["visual"] = {"mime": mime, "label": loc, "source": start}
        return bool(body)

    def markdown(loc, body, method):
        # Repeat the header on every table window. OCR cells stay traceable
        # passages; only born-digital tables enter whole-column arithmetic.
        pat = r"(?m)^([^\n]*\|[^\n]*)\n([ \t|:\-]+\|[ \t|:\-]*)\n((?:[^\n]*\|[^\n]*(?:\n|$))+)"
        end = 0
        for n, match in enumerate(re.finditer(pat, body), 1):
            add(loc, body[end : match.start()], method)
            lines = [match[1], *match[3].splitlines()]
            rows = [
                [v.strip() for v in line.strip().strip("|").split("|")]
                for line in lines
            ]
            for location, text, _, grid in table_blocks(rows, f"{loc} · tabel {n}"):
                add(
                    location,
                    text,
                    "tabel" if method == "teks" else method,
                    grid if method == "teks" else None,
                )
            end = match.end()
        add(loc, body[end:], method)

    if suffix == ".pdf":
        reader = PdfReader(stream)
        if reader.is_encrypted:
            raise ValueError(
                "PDF ini terenkripsi. Unggah salinan yang dapat dibuka tanpa kata sandi."
            )
        if len(reader.pages) > 80:
            raise ValueError(
                "PDF ini melebihi batas 80 halaman. Unggah bagian yang ingin dianalisis."
            )
        if pdf_info is not None:
            pdf_info["rotations"] = [page.rotation % 360 for page in reader.pages]
            pdf_info["orientations"] = [
                "landscape"
                if (page.cropbox.width > page.cropbox.height)
                != (page.rotation % 180 == 90)
                else "portrait"
                for page in reader.pages
            ]
            pdf_info["digital"] = []
        raster_limit = 16
        raster_pixels = 24_000_000
        checked_rasters = {}
        raster_limit_reached = False

        def page_markdown(loc, text):
            # Only mark a table when layout reports a header and aligned numeric rows.
            blocks = re.split(r"\n[ \t]*\n", text.strip("\n"))
            parts = []
            table_number = 0

            def flush():
                if parts:
                    add(loc, "\n\n".join([f"## {loc}", *parts]), "Markdown")
                    parts.clear()

            def consistent_columns(cells):
                # Proportional letter widths can shift all later columns together.
                def spread(column, edge, reference=None):
                    points = [
                        getattr(row[column], edge)(1)
                        - (
                            getattr(row[reference], edge)(1)
                            if reference is not None
                            else 0
                        )
                        for row in cells
                    ]
                    return max(points) - min(points)

                if len(cells[0]) == 2:
                    return all(
                        min(spread(index, "start"), spread(index, "end")) <= 3
                        for index in range(2)
                    )
                return all(
                    min(spread(index, "start", 1), spread(index, "end", 1)) <= 6
                    for index in range(2, len(cells[0]))
                )

            for block in blocks:
                lines = [line.rstrip() for line in block.splitlines() if line.strip()]
                cells = [
                    list(re.finditer(r"(?:^| {3,})(\S.*?)(?= {3,}|$)", line))
                    for line in lines
                ]
                rows = [[match[1] for match in row] for row in cells]
                aligned = (
                    len(rows) >= 3
                    and 2 <= len(rows[0]) <= 12
                    and all(len(row) == len(rows[0]) for row in rows)
                    and all(re.search(r"[^\W\d_]", value) for value in rows[0])
                    and all(len(value) <= 120 for row in rows for value in row)
                    and consistent_columns(cells)
                )
                numeric = (
                    {
                        n
                        for n, column in enumerate(zip(*rows[1:], strict=True))
                        if all(
                            re.fullmatch(r"(?:Rp\s*)?[+−-]?\d[\d,. ]*%?", value)
                            for value in column
                        )
                    }
                    if aligned
                    else set()
                )
                if numeric:
                    flush()
                    table_number += 1
                    # Coordinates from PDF text layout approximate a table; they are not native cells.
                    table_location = f"{loc} · tabel {table_number}"
                    windows = []
                    for table_loc, body, method, _ in table_blocks(
                        rows, table_location, numeric_columns=numeric
                    ):
                        add(table_loc, body, method, export=False)
                        windows.extend(body.splitlines()[2 if windows else 0 :])
                    if markdown_sections is not None:
                        markdown_sections.append((table_location, "\n".join(windows)))
                elif lines:
                    lines = [re.sub(r"^[•●▪]\s*", "- ", line.strip()) for line in lines]
                    if len(lines) == 1 and lines[0].isupper() and len(lines[0]) <= 100:
                        lines[0] = "### " + lines[0]
                    parts.append("\n".join(lines))
            flush()

        def raster_refs(contents, resources, path=(), ancestors=()):
            if contents is None or len(path) > 8:
                return
            resources = resources.get_object() if resources is not None else None
            xobjects = (
                resources.get("/XObject")
                if isinstance(resources, DictionaryObject)
                else None
            )
            xobjects = xobjects.get_object() if xobjects is not None else None
            inline_number = 0
            drawn = set()
            for operands, operator in contents.operations:
                if operator == b"INLINE IMAGE":
                    key = f"~{inline_number}~"
                    inline_number += 1
                    yield (*path, key), operands["settings"], None
                elif (
                    operator == b"Do"
                    and operands
                    and isinstance(xobjects, DictionaryObject)
                ):
                    key = operands[0]
                    if key in drawn:
                        continue
                    drawn.add(key)
                    ref = xobjects.get(key)
                    part = ref.get_object() if ref is not None else None
                    if not isinstance(part, DictionaryObject):
                        continue
                    if part.get("/Subtype") == "/Image":
                        yield (
                            (*path, key),
                            part,
                            getattr(part, "indirect_reference", None),
                        )
                    elif part.get("/Subtype") == "/Form" and id(part) not in ancestors:
                        yield from raster_refs(
                            ContentStream(part, reader),
                            part.get("/Resources", resources),
                            (*path, key),
                            (*ancestors, id(part)),
                        )

        def plausible_size(part):
            width = part.get("/Width", part.get("/W", 0))
            height = part.get("/Height", part.get("/H", 0))
            return (
                isinstance(width, int)
                and isinstance(height, int)
                and 0 < width * height <= raster_pixels
                and width > 0
                and height > 0
            )

        for n, page in enumerate(reader.pages, 1):
            loc = f"Halaman {n}"
            text = (
                page.extract_text(
                    extraction_mode="layout", layout_mode_strip_rotated=False
                )
                or ""
            )
            if not text.strip():
                text = page.extract_text() or ""
            if text.strip():
                # Table layout can insert adjacent columns mid-parenthesis. Recover only
                # exact numbered items present in the PDF's ordered text, never join guesses.
                if re.search(r'\b(?:[12]H|H[12]|Q[1-4])\s+(?:19|20)\d{2}\s*\(', text, re.IGNORECASE):
                    in_layout = set(conflict_items(text))
                    for item, quote in dict.fromkeys(conflict_items(page.extract_text() or '')):
                        if (item, quote) not in in_layout and len(extra_pdf_items) < MAX_CHUNKS:
                            extra_pdf_items[(f'{loc} · item {item}', quote)] = None
                page_markdown(loc, text)
                if pdf_info is not None:
                    pdf_info["digital"].append(n - 1)
                    continue
            contents = page.get_contents()
            if contents is None:
                continue
            try:
                refs = list(
                    islice(
                        raster_refs(contents, page.get("/Resources")), raster_limit + 1
                    )
                )
            except (PdfReadError, OSError, TypeError, ValueError, KeyError):
                warnings.append(
                    f"{loc}: struktur objek visual PDF tidak dapat diperiksa."
                )
                continue
            page_visual_read = False
            inline_rasters = [
                p["settings"]
                for p, operator in contents.operations
                if operator == b"INLINE IMAGE"
            ]
            inline_supported = len(inline_rasters) <= raster_limit and all(
                map(plausible_size, inline_rasters)
            )
            for raster_number, (key, settings, ref) in enumerate(refs, 1):
                asset = (ref.idnum, ref.generation) if ref is not None else (n, key)
                if asset in checked_rasters:
                    page_visual_read |= checked_rasters[asset]
                    continue
                if len(checked_rasters) >= raster_limit:
                    if not raster_limit_reached:
                        warnings.append(
                            f"{loc}: batas penelusuran {raster_limit} gambar raster PDF tercapai."
                        )
                        raster_limit_reached = True
                    break
                checked_rasters[asset] = False
                image_loc = f"{loc} · gambar {raster_number} ({'/'.join(str(k).lstrip('/') for k in key)})"
                if not plausible_size(settings) or (
                    str(key[-1]).startswith("~")
                    and (len(key) > 1 or not inline_supported)
                ):
                    warnings.append(
                        f"{image_loc}: susunan atau ukuran raster PDF tidak dapat diproses."
                    )
                    continue
                try:
                    pic = page.images[key[0] if len(key) == 1 else list(key)]
                    ext = Path(pic.name).suffix.lower()
                    mime = {
                        ".png": "image/png",
                        ".jpg": "image/jpeg",
                        ".jpeg": "image/jpeg",
                    }.get(ext)
                    blob = pic.data
                    pil_img: Any = pic.image
                    if mime is None and pil_img is not None:
                        image_buffer = io.BytesIO()
                        pil_img.convert("RGBA").save(image_buffer, format="PNG")
                        blob, mime = image_buffer.getvalue(), "image/png"
                except (
                    PdfReadError,
                    OSError,
                    KeyError,
                    ValueError,
                    NotImplementedError,
                    Image.DecompressionBombError,
                ):
                    warnings.append(f"{image_loc}: raster PDF tidak dapat dibuka.")
                    continue
                if mime:
                    checked_rasters[asset] = image(
                        image_loc,
                        blob,
                        mime,
                        embedded=True,
                        transcribe=not text.strip(),
                    )
                    page_visual_read |= checked_rasters[asset]
                else:
                    warnings.append(
                        f"{image_loc}: format raster PDF tidak dapat diproses."
                    )
            has_drawing = any(
                operator
                in {
                    b"Do",
                    b"S",
                    b"s",
                    b"f",
                    b"F",
                    b"f*",
                    b"B",
                    b"B*",
                    b"b",
                    b"b*",
                    b"sh",
                }
                for _, operator in contents.operations
            )
            if not text.strip() and not page_visual_read and (refs or has_drawing):
                if not ocr:
                    if not refs:
                        warnings.append(
                            f"{loc}: gambar halaman memerlukan Google AI untuk membaca teks."
                        )
                    continue
                out = io.BytesIO()
                writer = PdfWriter()
                writer.add_page(page)
                writer.write(out)
                image(loc, out.getvalue(), "application/pdf")
    elif suffix == ".docx":
        doc = Document(stream)
        heading = "Dokumen"
        text = []
        relation = (
            "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
        )

        def flush():
            if text:
                add(heading, "\n\n".join(text))
                text.clear()

        def word_pictures(paragraph, location):
            seen = set()
            pictures = paragraph._p.xpath(".//a:blip | .//*[local-name()='imagedata']")
            for n, picture in enumerate(pictures, 1):
                loc = f"{location} · gambar {n}"
                rid = (
                    picture.get(relation + "embed")
                    or picture.get(relation + "id")
                    or picture.get(relation + "link")
                )
                if rid in seen:
                    continue
                seen.add(rid)
                rel = paragraph.part.rels.get(rid)
                if rel is None or rel.is_external:
                    warnings.append(
                        f"{loc}: tautan gambar eksternal atau relasi gambar tidak dapat dibaca."
                    )
                    continue
                pic = rel.target_part
                image(loc, pic.blob, pic.content_type, embedded=True)

        def word_table(table, location, depth=0):
            if depth > 8:
                warnings.append(f"{location}: susunan tabel bersarang terlalu dalam.")
                return
            for block in table_blocks(
                ([c.text.strip() for c in r.cells] for r in table.rows), location
            ):
                add(*block)
            seen = set()
            for row_num, row in enumerate(table.rows, 1):
                for column, cell in enumerate(row.cells, row.grid_cols_before + 1):
                    if cell._tc in seen:
                        continue
                    seen.add(cell._tc)
                    for n, part in enumerate(cell.iter_inner_content(), 1):
                        loc = f"{location} · baris {row_num} kolom {column}"
                        if isinstance(part, Table):
                            word_table(part, f"{loc} · tabel {n}", depth + 1)
                        else:
                            word_pictures(part, f"{loc} · paragraf {n}")

        for n, part in enumerate(doc.iter_inner_content(), 1):
            if isinstance(part, Table):
                flush()
                word_table(part, f"{heading} · tabel {n}")
            else:
                if part.style and part.style.name.startswith(("Heading", "Title")):
                    flush()
                    heading = part.text.strip() or heading
                text.append(part.text)
                word_pictures(part, f"{heading} · paragraf {n}")
        flush()
        imported_parts = set()
        for i, section in enumerate(doc.sections, 1):
            for label, area in (
                ("Header", section.header),
                ("Header halaman pertama", section.first_page_header),
                ("Header halaman genap", section.even_page_header),
                ("Footer", section.footer),
                ("Footer halaman pertama", section.first_page_footer),
                ("Footer halaman genap", section.even_page_footer),
            ):
                if area.is_linked_to_previous or area.part.partname in imported_parts:
                    continue
                imported_parts.add(area.part.partname)
                for n, part in enumerate(area.iter_inner_content(), 1):
                    loc = f"{label} · bagian {i}"
                    if isinstance(part, Table):
                        word_table(part, f"{loc} · tabel {n}")
                    else:
                        add(loc, part.text)
                        word_pictures(part, f"{loc} · paragraf {n}")
    elif suffix == ".pptx":
        deck = Presentation(stream)
        if len(deck.slides) > 80:
            raise ValueError("Presentasi maksimal 80 slide.")

        def shapes(items, location, depth=0, *, include_text=True):
            if depth > 8:
                warnings.append(f"{location}: susunan grup objek terlalu dalam.")
                return
            text = []
            for shape in items:
                if shape.shape_type == MSO_SHAPE_TYPE.GROUP:
                    shapes(
                        shape.shapes,
                        f"{location} · {shape.name} (grup {shape.shape_id})",
                        depth + 1,
                        include_text=include_text,
                    )
                elif shape.has_table:
                    for block in table_blocks(
                        ([c.text for c in r.cells] for r in shape.table.rows),
                        f"{location} · {shape.name} (objek {shape.shape_id})",
                    ):
                        add(*block)
                elif shape.element.tag.endswith("}pic"):
                    loc = f"{location} · {shape.name} (gambar {shape.shape_id})"
                    try:
                        pic = shape.image
                    except (KeyError, ValueError, AttributeError):
                        warnings.append(
                            f"{loc}: tautan ke gambar atau data gambar tidak dapat dibaca."
                        )
                    else:
                        image(loc, pic.blob, pic.content_type, embedded=True)
                elif shape.has_chart:
                    chart = shape.chart
                    raw_cats = chart.plots[0].categories if chart.plots else None
                    categories = list(raw_cats) if raw_cats is not None else []
                    series = list(chart.series)
                    if not categories or not series:
                        warnings.append(
                            f"{location} · {shape.name}: grafik tanpa data tabel."
                        )
                        continue
                    rows = [["Kategori", *[s.name for s in series]]]
                    series_values = [getattr(s, "values", None) or () for s in series]
                    rows.extend(
                        [
                            str(cat),
                            *[vals[i] if i < len(vals) else "" for vals in series_values],
                        ]
                        for i, cat in enumerate(categories)
                    )
                    for block in table_blocks(
                        rows, f"{location} · {shape.name} (grafik {shape.shape_id})"
                    ):
                        add(*block)
                elif include_text and shape.has_text_frame and shape.text.strip():
                    text.append(shape.text)
            add(location, "\n".join(text))

        for i, slide in enumerate(deck.slides, 1):
            shapes(slide.shapes, f"Slide {i}")
            if slide.has_notes_slide:
                notes = slide.notes_slide
                loc = f"Slide {i} · catatan pembicara"
                if notes.notes_text_frame:
                    add(loc, notes.notes_text_frame.text)
                shapes(notes.shapes, loc, include_text=False)
    elif suffix == ".xlsx":
        source = IDX_SOURCES.get(hashlib.sha256(data).hexdigest())
        try:
            book = load_workbook(stream, read_only=True, data_only=True)
        except OSError as error:
            raise ValueError(
                "Arsip XLSX tidak memuat workbook yang dapat dibaca."
            ) from error
        try:
            visible = [
                sheet for sheet in book.worksheets if sheet.sheet_state == "visible"
            ]
            hidden = [
                sheet.title
                for sheet in book.worksheets
                if sheet.sheet_state != "visible"
            ]
            if source:
                for block in idx_blocks(source, io.BytesIO(data), book):
                    add(*block)
                warnings.append(
                    "Format laporan BEI dikenali. Spektrum membaca 14 angka untuk tujuh metrik "
                    "keuangan tahun buku 2024 dan 2025 dan mencari isi tambahan pada lembar yang terlihat. "
                    "Setiap nilai disertai alamat sel asalnya."
                )
                if hidden:
                    warnings.append(
                        "Lembar kerja tersembunyi dilewati: " + ", ".join(hidden) + "."
                    )
                # The profile already verified reporting currency, period dates and fiscal columns.
                fiscal_grid = next((c['grid'] for c in chunks if c.get('grid', {}).get('fiscal_periods')), {})
                years = {('current' if p['source_header'].startswith('CurrentYear') else 'prior'): p['year']
                         for p in fiscal_grid.get('fiscal_periods', ())}
                for block in idx_workbook_blocks(
                    visible, warnings, MAX_CHUNKS - len(chunks) - 18,
                    years=years, unit=fiscal_grid.get('source_unit'),
                ):
                    add(*block)
            else:
                warnings.extend(
                    f"Lembar kerja {title} tersembunyi dan dilewati."
                    for title in hidden
                )
                for sheet in visible:
                    for block in excel_blocks(sheet):
                        add(*block)
        finally:
            book.close()
    elif suffix in {".jpg", ".jpeg", ".png"}:
        image("Gambar 1", data, "image/png" if suffix == ".png" else "image/jpeg")
    else:
        tabular = suffix in {".csv", ".tsv"}
        plain_text = decode_text(data, tabular, warnings)
        if tabular:
            try:
                text_stream = io.StringIO(plain_text, newline="")
                delimiter = (
                    "\t" if suffix == ".tsv" else csv_delimiter(text_stream, warnings)
                )
                text_stream.seek(0)
                rows = csv.reader(text_stream, delimiter=delimiter)
                for block in table_blocks(rows, "Tabel"):
                    add(*block)
            except csv.Error as error:
                raise ValueError(
                    "Baris tabel terlalu panjang atau tidak dapat dibaca."
                ) from error
        else:
            if suffix == ".txt":
                plain_text = sanitize_plain_text(plain_text, warnings)
            for n, section in enumerate(re.split(r"(?m)(?=^#{1,6} )", plain_text), 1):
                markdown(
                    section.splitlines()[0][:90]
                    if section.startswith("#")
                    else f"Bagian {n}",
                    section,
                    "teks",
                )
    if suffix == ".xlsx":
        excel_drawings(data, image, add, warnings)
    for loc, quote in islice(extra_pdf_items, MAX_CHUNKS - len(chunks)):
        add(loc, quote, export=False)
    if not chunks:
        if not ocr and suffix in {".pdf", ".png", ".jpeg", ".jpg", ".docx", ".pptx"}:
            raise ValueError(
                "Spektrum belum menemukan teks yang dapat dibaca. Jika teks ada di gambar atau halaman pindai, "
                "aktifkan Google AI di panel Sumber lalu unggah kembali berkas ini."
            )
        raise ValueError(
            "Spektrum belum menemukan isi yang dapat dibaca. Periksa apakah berkas memuat teks yang jelas atau tabel berisi data."
        )
    return chunks, warnings

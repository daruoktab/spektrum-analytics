"""Native document blocks and traceable Markdown table windows for uploads."""

import csv
import hashlib
import io
import json
import re
import shutil
import subprocess
import tempfile
from itertools import islice
from pathlib import Path
from zipfile import ZipFile

from docx import Document
from docx.table import Table
from openpyxl import load_workbook
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE
from pypdf import PdfReader, PdfWriter

from .build import DOCS, extract_facts
from .schema import METRICS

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
IDX_SOURCES = {
    source["sha256"].lower(): source
    for source in json.loads((DOCS / "sources.json").read_bytes())
}


def idx_blocks(source, stream):
    metrics = {}
    for fact in extract_facts(source, stream):
        metrics.setdefault(fact[2], []).append(fact)
    for facts in metrics.values():
        ticker, _, metric, _, _, sheet, _, label, _ = facts[0]
        cells = ", ".join(f[6] for f in facts)
        lines = [
            f"{ticker} · {METRICS[metric]} ({label})",
            "",
            "| Tahun fiskal | Nilai sumber | Satuan sumber | Nilai (Rp miliar) | Sel |",
            "| --- | --- | --- | --- | --- |",
        ]
        for _, year, _, value, raw, fact_sheet, cell, _, unit in facts:
            lines.append(f"| {year} | {raw} | {unit} | {value} | {fact_sheet}!{cell} |")
        # The summary combines cited cells and has no original grid row offsets.
        yield f"Sheet {sheet} · sel {cells}", "\n".join(lines), "tabel"


def table_blocks(rows, location):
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

    header = rows[start]
    prefix = line(header) + "\n" + line(["---"] * len(header))
    body = []
    values = []
    first = start + 2

    def block(first, last):
        return (
            f"{location} · baris {first}–{last}",
            prefix + "\n" + "\n".join(body),
            "tabel",
            {
                "table": location,
                "header": [str(v or "") for v in header],
                "rows": values.copy(),
                "first": first,
            },
        )

    for i, row in enumerate(rows[start + 1 :], first):
        part = line(row)
        if body and sum(map(len, body)) + len(part) > 1600:
            yield block(first, i - 1)
            first = i
            body = []
            values = []
        body.append(part)
        values.append([str(v) if v is not None else "" for v in row])
    yield block(first if body else start + 1, len(rows))


def extract(name, data, ocr=None):
    suffix = Path(name).suffix.lower()
    if suffix not in FORMATS:
        raise ValueError(
            "Gunakan PDF, PPTX, DOCX, XLSX, CSV, TSV, TXT, Markdown, PNG, atau JPEG."
        )
    if suffix in {".doc", ".ppt"}:
        executable = (
            shutil.which("soffice")
            or "C:/Program Files/LibreOffice/program/soffice.exe"
        )
        if not Path(executable).is_file():
            raise ValueError(
                "Format Office lama memerlukan LibreOffice di server. File juga bisa disimpan sebagai DOCX/PPTX."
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
            if (
                len(archive.infolist()) > 2500
                or sum(i.file_size for i in archive.infolist()) > 40_000_000
            ):
                raise ValueError(
                    "Ukuran dokumen Office setelah diekstrak terlalu besar."
                )
        stream.seek(0)
    chunks = []
    warnings = []
    visual_calls = 0

    def add(loc, text, method="teks", grid=None):
        text = text.strip()
        if not text:
            return
        if method == "tabel" and len(text) > 8000:
            raise ValueError("Baris tabel terlalu panjang.")
        pieces = [text] if method == "tabel" else []
        while method != "tabel" and len(text) > 1800:
            if len(chunks) + len(pieces) >= MAX_CHUNKS:
                raise ValueError(
                    "Dokumen melebihi 120 potongan. Pisahkan menjadi beberapa file."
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
                }
            )
        if len(chunks) > MAX_CHUNKS:
            raise ValueError(
                "Dokumen melebihi 120 potongan. Pisahkan menjadi beberapa file."
            )

    def image(loc, blob, mime):
        nonlocal visual_calls
        if not ocr or visual_calls >= 6:
            warnings.append(f"{loc}: gambar belum ditranskripsi.")
            return
        visual_calls += 1
        body = ocr(blob, mime)
        if body.strip():
            markdown(loc, body, "OCR Gemini")
        else:
            warnings.append(f"{loc}: gambar tanpa teks terbaca.")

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
        if reader.is_encrypted or len(reader.pages) > 80:
            raise ValueError("PDF harus terbuka dan maksimal 80 halaman.")
        for n, page in enumerate(reader.pages, 1):
            loc = f"Halaman {n}"
            text = page.extract_text(extraction_mode="layout") or ""
            if len(text.split()) >= 8 and not (
                len(text.split()) < 35 and len(page.images) > 0
            ):
                add(loc, text)
            else:
                add(loc, text)
                if ocr:
                    out = io.BytesIO()
                    writer = PdfWriter()
                    writer.add_page(page)
                    writer.write(out)
                    image(loc, out.getvalue(), "application/pdf")
                else:
                    warnings.append(f"{loc}: teks sedikit; OCR Google belum aktif.")
    elif suffix == ".docx":
        doc = Document(stream)
        heading = "Dokumen"
        text = []

        def flush():
            if text:
                add(heading, "\n\n".join(text))
                text.clear()

        for n, part in enumerate(doc.iter_inner_content(), 1):
            if isinstance(part, Table):
                flush()
                for block in table_blocks(
                    ([c.text for c in r.cells] for r in part.rows),
                    f"{heading} · tabel {n}",
                ):
                    add(*block)
            else:
                if part.style and part.style.name.startswith(("Heading", "Title")):
                    flush()
                    heading = part.text.strip() or heading
                text.append(part.text)
                for blip in part._p.xpath(".//a:blip"):
                    rid = blip.get(
                        "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed"
                    )
                    if rid and rid in doc.part.related_parts:
                        pic = doc.part.related_parts[rid]
                        image(f"{heading} · paragraf {n}", pic.blob, pic.content_type)
        flush()
    elif suffix == ".pptx":
        deck = Presentation(stream)
        if len(deck.slides) > 80:
            raise ValueError("Presentasi maksimal 80 slide.")

        def shapes(items, location):
            text = []
            for shape in items:
                if shape.shape_type == MSO_SHAPE_TYPE.GROUP:
                    shapes(shape.shapes, location)
                elif shape.has_table:
                    for block in table_blocks(
                        ([c.text for c in r.cells] for r in shape.table.rows),
                        location + " · " + shape.name,
                    ):
                        add(*block)
                elif shape.shape_type == MSO_SHAPE_TYPE.PICTURE:
                    image(
                        location + " · " + shape.name,
                        shape.image.blob,
                        shape.image.content_type,
                    )
                elif shape.has_chart:
                    chart = shape.chart
                    categories = list(chart.plots[0].categories)
                    series = list(chart.series)
                    rows = [["Kategori", *[s.name for s in series]]]
                    rows.extend(
                        [
                            str(cat),
                            *[s.values[i] if i < len(s.values) else "" for s in series],
                        ]
                        for i, cat in enumerate(categories)
                    )
                    for block in table_blocks(rows, location + " · grafik"):
                        add(*block)
                elif shape.has_text_frame and shape.text.strip():
                    text.append(shape.text)
            add(location, "\n".join(text))

        for i, slide in enumerate(deck.slides, 1):
            shapes(slide.shapes, f"Slide {i}")
            if slide.has_notes_slide and slide.notes_slide.notes_text_frame:
                add(
                    f"Slide {i} · catatan pembicara",
                    slide.notes_slide.notes_text_frame.text,
                )
    elif suffix == ".xlsx":
        source = IDX_SOURCES.get(hashlib.sha256(data).hexdigest())
        if source:
            for block in idx_blocks(source, stream):
                add(*block)
            warnings.append(
                "Workbook BEI dikenali. Yang diindeks hanya 14 angka dari tujuh metrik "
                "fiskal 2024–2025 beserta rujukan sel sumber."
            )
        else:
            book = load_workbook(stream, read_only=True, data_only=True)
            try:
                for sheet in book.worksheets:
                    if (sheet.max_row or 0) > 3000 or (sheet.max_column or 0) > 100:
                        raise ValueError(
                            "Sheet melebihi batas 3.000 baris atau 100 kolom."
                        )
                    for block in table_blocks(sheet.values, "Sheet " + sheet.title):
                        add(*block)
            finally:
                book.close()
    elif suffix in {".jpg", ".jpeg", ".png"}:
        image("Gambar 1", data, "image/png" if suffix == ".png" else "image/jpeg")
    else:
        text = data.decode("utf-8-sig")
        if suffix in {".csv", ".tsv"}:
            delimiter = (
                "\t"
                if suffix == ".tsv"
                else (
                    ";"
                    if text.partition("\n")[0].count(";")
                    > text.partition("\n")[0].count(",")
                    else ","
                )
            )
            for block in table_blocks(
                csv.reader(io.StringIO(text), delimiter=delimiter), "Tabel"
            ):
                add(*block)
        else:
            for n, section in enumerate(re.split(r"(?m)(?=^#{1,6} )", text), 1):
                markdown(
                    section.splitlines()[0][:90]
                    if section.startswith("#")
                    else f"Bagian {n}",
                    section,
                    "teks",
                )
    if not chunks:
        raise ValueError(
            "Tidak ada teks yang dapat diindeks. Untuk dokumen pindai atau gambar, aktifkan pemrosesan Google."
        )
    return chunks, warnings

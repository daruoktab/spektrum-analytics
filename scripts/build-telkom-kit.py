"""Build the public Spektrum Telkom interview samples from checked-in data.

Run with the project's Python environment. LibreOffice is optional for the
legacy DOC and PPT files. No downloads or credentials are needed.
"""

import argparse
import csv
import json
import shutil
import subprocess
import tempfile
from io import BytesIO
from pathlib import Path, PurePosixPath
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from docx import Document
from docx.shared import Pt, RGBColor
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from pptx.dml.color import RGBColor as SlideColor
from pptx.util import Inches
from pypdf import PdfWriter
from pypdf.generic import (
    DecodedStreamObject,
    DictionaryObject,
    NameObject,
)

DATA = Path(__file__).resolve().parents[1] / "docs" / "data"
OUTPUT = DATA / "telkom"
LABEL = "Spektrum | Materi latihan berbasis data publik"
TITLE = "Basis data Telkom Indonesia (TLKM)"
NAVY = "172F42"
TEAL = "006E69"
METRICS = {
    "revenue": "Pendapatan",
    "profit": "Laba total setelah pajak",
    "profit_before_tax": "Laba sebelum pajak",
    "comprehensive_income": "Penghasilan komprehensif total",
    "assets": "Aset total",
    "liabilities": "Liabilitas total",
    "equity": "Ekuitas total",
}
TABLE_HEADER = ("Tahun", "Metrik", "Nilai (IDR miliar)", "Sheet IDX", "Sel IDX")


def read_json(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def save_workbook(rows, source):
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Keuangan TLKM"
    sheet.append(TABLE_HEADER)
    for row in rows:
        sheet.append(row)
        sheet.cell(sheet.max_row, 3).number_format = "#,##0"
    sheet.freeze_panes = "C2"
    sheet.auto_filter.ref = sheet.dimensions
    provenance = workbook.create_sheet("Sumber")
    provenance.append(("Atribut", "Keterangan"))
    for row in [
        ("Penerbit materi", LABEL),
        ("Entitas konsolidasi", source["company"]),
        ("File asli", source["filename"]),
        ("URL file asli", source["url"]),
        ("Periode", "FY2025 dan angka pembanding FY2024 dalam file yang sama"),
    ]:
        provenance.append(row)
    provenance["B5"].hyperlink = source["url"]
    for page, widths in [(sheet, [12, 36, 22, 16, 16]), (provenance, [24, 80])]:
        for cell, width in zip(page[1], widths, strict=True):
            cell.font = Font(name="Arial", bold=True, color="FFFFFF", size=10)
            cell.fill = PatternFill("solid", fgColor=NAVY)
            page.column_dimensions[cell.column_letter].width = width
        for row in list(page.rows)[1:]:
            for cell in row:
                cell.font = Font(name="Arial", color=NAVY, size=10)
                if cell.row % 2 == 0:
                    cell.fill = PatternFill("solid", fgColor="ECF5F4")
    provenance["B5"].font = Font(name="Arial", color=TEAL, underline="single")
    workbook.save(OUTPUT / "telkom-financials.xlsx")


def save_delimited(rows, source):
    extra_header = ("Penerbit materi", "File asli", "URL asli")
    extra_values = (LABEL, source["filename"], source["url"])
    for ext, delimiter in [("csv", ","), ("tsv", "\t")]:
        with (OUTPUT / f"telkom-financials.{ext}").open(
            "w", encoding="utf-8", newline=""
        ) as stream:
            writer = csv.writer(stream, delimiter=delimiter)
            writer.writerow((*TABLE_HEADER, *extra_header))
            writer.writerows((*row, *extra_values) for row in rows)


def add_slide_text(slide, text, left, top, width, height, size, color=NAVY):
    frame = slide.shapes.add_textbox(
        Inches(left), Inches(top), Inches(width), Inches(height)
    ).text_frame
    frame.word_wrap = True
    paragraph = frame.paragraphs[0]
    paragraph.text = text
    paragraph.font.name = "Arial"
    paragraph.font.size = Pt(size)
    paragraph.font.color.rgb = SlideColor.from_string(color)


def save_slides(series, source):
    deck = Presentation()
    deck.slide_width = Inches(13.333)
    deck.slide_height = Inches(7.5)
    deck.core_properties.title = "ARPU mobile Telkomsel"
    deck.core_properties.author = "Spektrum"
    slide = deck.slides.add_slide(deck.slide_layouts[6])
    add_slide_text(slide, LABEL, 0.85, 0.55, 11.6, 0.5, 15, TEAL)
    add_slide_text(slide, "ARPU mobile Telkomsel", 0.85, 1.05, 11.6, 0.8, 36)
    add_slide_text(slide, "Ribu IDR per pelanggan per bulan", 0.85, 1.9, 11.6, 0.55, 20)
    table = slide.shapes.add_table(
        len(series) + 1, 2, Inches(0.95), Inches(2.75), Inches(11.43), Inches(3.15)
    ).table
    for i, row in enumerate([("Kuartal", "ARPU (ribu IDR)"), *series]):
        for j, value in enumerate(row):
            cell = table.cell(i, j)
            cell.text = str(value)
            cell.fill.solid()
            cell.fill.fore_color.rgb = SlideColor.from_string(
                NAVY if i == 0 else ("ECF5F4" if i % 2 else "FFFFFF")
            )
            paragraph = cell.text_frame.paragraphs[0]
            paragraph.font.name = "Arial"
            paragraph.font.size = Pt(20)
            paragraph.font.color.rgb = SlideColor.from_string(NAVY if i else "FFFFFF")
    citation = f"{source['title']}, halaman PDF {source['page']}"
    add_slide_text(slide, citation, 0.85, 6.6, 11.7, 0.5, 15, TEAL)
    slide.notes_slide.notes_text_frame.text = f"{citation}\n{source['url']}"
    slide = deck.slides.add_slide(deck.slide_layouts[6])
    add_slide_text(slide, LABEL, 0.85, 0.55, 11.6, 0.5, 15, TEAL)
    add_slide_text(slide, "Cakupan ARPU dan sumber", 0.85, 1.05, 11.6, 0.8, 36)
    add_slide_text(
        slide,
        "ARPU adalah pendapatan rata-rata per pelanggan. Seri ini mencakup "
        "segmen mobile Telkomsel dan memakai satuan ribu IDR per pelanggan "
        "per bulan. Setiap kuartal menampilkan tingkat ARPU bulanan yang dilaporkan.",
        0.85,
        2.2,
        11.6,
        1.8,
        24,
    )
    add_slide_text(slide, citation, 0.85, 4.55, 11.6, 0.5, 20, TEAL)
    add_slide_text(slide, source["url"], 0.85, 5.15, 11.6, 1.4, 15)
    deck.save(OUTPUT / "telkomsel-arpu.pptx")


def brief_sections(financial_source, arpu_source):
    return [
        (
            "Laporan keuangan konsolidasi",
            (
                "Pendapatan dan laba merupakan hasil satu tahun fiskal. Aset, "
                "liabilitas, dan ekuitas merupakan saldo pada akhir tahun. Nilai "
                "ditampilkan dalam miliar rupiah. FY2024 menggunakan kolom "
                "komparatif dari laporan keuangan tahunan FY2025."
            ),
        ),
        (
            "Definisi laba",
            (
                "Laba total adalah laba konsolidasian setelah pajak termasuk "
                "bagian kepentingan nonpengendali. Rujuk sheet 3312000, "
                "sel B36 untuk FY2025 dan C36 untuk FY2024. Pendapatan "
                "berasal dari sheet yang sama, sel B6 dan C6."
            ),
        ),
        (
            "ARPU mobile Telkomsel",
            (
                "ARPU adalah pendapatan rata-rata per pelanggan. Seri mobile "
                "Telkomsel memakai satuan ribu rupiah per pelanggan per bulan. "
                "Label kuartal menunjukkan periode pelaporan untuk tingkat bulanan."
            ),
        ),
        (
            "Sumber publik",
            (
                f"{financial_source['filename']} (IDX, sheet 3312000 dan 3210000)\n"
                f"{financial_source['url']}\n\n"
                f"{arpu_source['title']} (Telkom, halaman PDF {arpu_source['page']})\n"
                f"{arpu_source['url']}"
            ),
        ),
    ]


def save_documents(sections):
    doc = Document()
    doc.core_properties.title = TITLE
    doc.core_properties.author = "Spektrum"
    normal = doc.styles["Normal"]
    normal.font.name = "Arial"
    normal.font.size = Pt(11)
    normal.font.color.rgb = RGBColor.from_string(NAVY)
    doc.add_heading(TITLE, 0)
    doc.add_paragraph(LABEL)
    for heading, content in sections:
        doc.add_heading(heading, 1)
        for part in content.split("\n"):
            if len(part) > 95 and part.startswith("https:"):
                doc.add_paragraph(part).runs[0].font.size = Pt(8)
            else:
                doc.add_paragraph(part)
    doc.save(OUTPUT / "telkom-brief.docx")

    plain = [TITLE, LABEL]
    markdown = [f"# {TITLE}", LABEL]
    for heading, content in sections:
        plain.extend([heading, content])
        markdown.extend([f"## {heading}", content])
    for extension, lines in [("md", markdown), ("txt", plain)]:
        (OUTPUT / f"telkom-context.{extension}").write_text(
            "\n\n".join(lines) + "\n", encoding="utf-8"
        )

    save_pdf(sections)


def save_pdf(sections):
    from textwrap import wrap

    writer = PdfWriter()
    writer.add_metadata({"/Title": TITLE, "/Author": "Spektrum"})
    pdf_page = writer.add_blank_page(width=595, height=842)
    fonts = DictionaryObject()
    for key, font in [("/Body", "/Helvetica"), ("/Heading", "/Helvetica-Bold")]:
        fonts[NameObject(key)] = DictionaryObject(
            {
                NameObject("/Type"): NameObject("/Font"),
                NameObject("/Subtype"): NameObject("/Type1"),
                NameObject("/BaseFont"): NameObject(font),
            }
        )
    pdf_page[NameObject("/Resources")] = DictionaryObject({NameObject("/Font"): fonts})
    operators = ["0.09 0.18 0.26 rg"]

    def line(text, y, size, font):
        literal = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        operators.append(f"BT /{font} {size} Tf 53 {y} Td ({literal}) Tj ET")

    line(LABEL, 771, 11, "Body")
    line(TITLE, 731, 25, "Heading")
    y = 679
    for heading, body in sections:
        line(heading, y, 15, "Heading")
        y -= 23
        for paragraph in body.split("\n"):
            is_url = paragraph.startswith("https:")
            for entry in wrap(paragraph, 108 if is_url else 82) or [""]:
                line(entry, y, 8 if is_url else 12, "Body")
                y -= 17
        y -= 22
    stream = DecodedStreamObject()
    stream.set_data("\n".join(operators).encode("ascii"))
    pdf_page.replace_contents(stream)
    writer.write(OUTPUT / "telkom-brief.pdf")


def save_images(series, source):
    image = Image.new("RGB", (1240, 830), "#FFFFFF")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, 1240, 14), fill=f"#{TEAL}")
    fonts = {size: ImageFont.load_default(size=size) for size in (24, 28, 34, 56)}
    draw.text((68, 55), LABEL, fill=f"#{TEAL}", font=fonts[28])
    draw.text((68, 122), "ARPU mobile Telkomsel", fill=f"#{NAVY}", font=fonts[56])
    draw.text(
        (68, 201), "Ribu IDR per pelanggan per bulan", fill=f"#{NAVY}", font=fonts[34]
    )
    y = 291
    for i, (period, value) in enumerate([("Kuartal", "ARPU"), *series]):
        background = f"#{NAVY}" if i == 0 else ("#ECF5F4" if i % 2 else "#FFFFFF")
        draw.rectangle((68, y - 9, 1172, y + 52), fill=background)
        color = "#FFFFFF" if i == 0 else f"#{NAVY}"
        draw.text((102, y), period, fill=color, font=fonts[34])
        draw.text((810, y), value, fill=color, font=fonts[34])
        y += 65
    draw.text(
        (68, 752),
        f"{source['title']}, halaman PDF {source['page']} | Telkom Indonesia",
        fill=f"#{TEAL}",
        font=fonts[24],
    )
    image.save(OUTPUT / "telkomsel-arpu.png", optimize=True)
    image.save(OUTPUT / "telkomsel-arpu.jpeg", quality=92, optimize=True)


def save_legacy():
    executable = shutil.which("soffice")
    default = Path("C:/Program Files/LibreOffice/program/soffice.exe")
    if executable is None and default.is_file():
        executable = str(default)
    if executable is None:
        raise SystemExit("LibreOffice diperlukan untuk membuat format DOC dan PPT.")
    with tempfile.TemporaryDirectory() as directory:
        folder = Path(directory)
        for name, input_ext, output_filter in [
            ("telkom-brief", "docx", "doc:MS Word 97"),
            ("telkomsel-arpu", "pptx", "ppt:MS PowerPoint 97"),
        ]:
            output_ext = output_filter.split(":")[0]
            subprocess.run(
                [
                    executable,
                    f"-env:UserInstallation={(folder / 'profile').as_uri()}",
                    "--headless",
                    "--convert-to",
                    output_filter,
                    "--outdir",
                    directory,
                    str(OUTPUT / f"{name}.{input_ext}"),
                ],
                check=True,
                timeout=60,
            )
            shutil.copyfile(
                folder / f"{name}.{output_ext}", OUTPUT / f"{name}.{output_ext}"
            )


def save_zip():
    catalog_path = DATA / "telkom-library.json"
    catalog = read_json(catalog_path.name)
    members = {}
    for entry in catalog:
        path = entry.get("path")
        if entry.get("original") or not path:
            continue
        relative = PurePosixPath(path)
        if (
            len(relative.parts) != 3
            or relative.parts[0] != "data"
            or relative.parts[1] not in {"telkom", "telkom-publik"}
            or relative.name != entry["file"]
            or relative.name in {".", ".."}
            or "\\" in path
        ):
            raise ValueError(f"Path katalog di luar folder materi ZIP: {path}")
        members[relative.as_posix()] = (DATA.parent / relative).read_bytes()
    members["data/telkom-library.json"] = catalog_path.read_bytes()
    members["BACA-DULU.txt"] = (
        b"Kit latihan Telkom Indonesia | Spektrum\n\n"
        b"Ekstrak arsip ini dan pertahankan struktur foldernya.\n"
        b"data/telkom/ berisi materi latihan Spektrum.\n"
        b"data/telkom-publik/ berisi ekstrak sumber publik.\n"
        b"data/telkom-library.json memuat deskripsi, rujukan, dan tautan penerbit.\n"
        b"Jalur ./data/... di katalog dihitung dari folder hasil ekstraksi.\n"
        b"Tautan eksternal dalam katalog memerlukan koneksi internet.\n\n"
        b"Untuk berlatih di Spektrum, unggah berkas yang dipilih dari hasil ekstraksi.\n"
        b"Coba bandingkan pendapatan konsolidasian FY2024 dan FY2025 dari XLSX.\n"
        b"Gunakan slide ARPU untuk membandingkan Q2 2025 dan Q2 2026 Telkomsel.\n"
        b"Sebutkan satuan, periode, serta lokasi sel atau halaman di jawaban.\n"
    )
    contents = BytesIO()
    with ZipFile(contents, "w") as archive:
        for name, data in sorted(members.items()):
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED)
    with ZipFile(contents) as archive:
        if archive.namelist() != sorted(members) or archive.testzip() is not None:
            raise ValueError("Validasi isi atau CRC arsip Telkom gagal.")
    (DATA / "telkom-kit.zip").write_bytes(contents.getvalue())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--legacy", action="store_true", help="Also convert DOC and PPT")
    mode.add_argument(
        "--zip-only",
        action="store_true",
        help="Package the existing catalog and samples",
    )
    args = parser.parse_args()
    if args.zip_only:
        save_zip()
        return
    financial_source = next(
        source for source in read_json("sources.json") if source["ticker"] == "TLKM"
    )
    rows = [
        (
            row["year"],
            METRICS[row["metric"]],
            int(row["value"]),
            row["sheet"],
            row["cell"],
        )
        for row in read_json("financials.json")
        if row["ticker"] == financial_source["ticker"]
        and row["sourceFile"] == financial_source["filename"]
    ]
    arpu = read_json("arpu-telkomsel.json")
    series = []
    for observation in arpu["observations"]:
        year, month, _ = observation["date"].split("-")
        quarter = (int(month) - 1) // 3 + 1
        series.append((f"Q{quarter} {year}", f"{observation['value']:.1f}"))
    OUTPUT.mkdir(exist_ok=True)
    save_workbook(rows, financial_source)
    save_delimited(rows, financial_source)
    save_slides(series, arpu["source"])
    save_documents(brief_sections(financial_source, arpu["source"]))
    save_images(series, arpu["source"])
    if args.legacy:
        save_legacy()


if __name__ == "__main__":
    main()

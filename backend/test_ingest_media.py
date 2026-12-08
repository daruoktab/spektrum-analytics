"""Native Markdown, embedded media, and mixed-format source locations."""

import io
import unittest
from typing import Any, cast
from unittest.mock import Mock

from docx import Document
from PIL import Image
from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE
from pptx.util import Inches
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

from .ingest import extract
from .upload_tables import aggregate
from .uploads import component_inventory


def file_bytes(document):
    buffer = io.BytesIO()
    document.save(buffer)
    return buffer.getvalue()


def picture(color):
    stream = io.BytesIO()
    Image.new("RGB", (160, 100), color).save(stream, format="PNG")
    stream.seek(0)
    return stream


def excerpt_pdf(page_count=1, *, vectors=False, table=False, full_text=False):
    writer = PdfWriter()
    for page_number in range(1, page_count + 1):
        page = writer.add_blank_page(width=250, height=250)
        font = DictionaryObject(
            {
                NameObject("/Type"): NameObject("/Font"),
                NameObject("/Subtype"): NameObject("/Type1"),
                NameObject("/BaseFont"): NameObject("/Helvetica"),
            }
        )
        page[NameObject("/Resources")] = DictionaryObject(
            {NameObject("/Font"): DictionaryObject({NameObject("/F1"): font})}
        )
        content = DecodedStreamObject()
        if vectors:
            operators = "30 30 100 100 re f"
        elif table:
            operators = "\n".join(
                f"BT /F1 12 Tf 1 0 0 1 25 {y} Tm ({label}) Tj 1 0 0 1 130 {y} Tm ({value}) Tj ET"
                for y, label, value in (
                    (200, "Tahun", "Volume"),
                    (186, "2024", "150"),
                    (172, "2025", "120"),
                )
            )
        else:
            message = f"Judul halaman {page_number}"
            if full_text:
                message += " beserta penjelasan narasi yang bisa dibaca secara digital."
            operators = f"BT /F1 10 Tf 20 200 Td ({message}) Tj ET"
        content.set_data(operators.encode())
        page.replace_contents(cast(Any, content))
    buffer = io.BytesIO()
    writer.write(buffer)
    return buffer.getvalue()


def raster_pdf(*, overlay=False):
    raster = io.BytesIO()
    Image.new("RGB", (250, 250), "steelblue").save(raster, format="PDF")
    pdf = PdfWriter()
    page = pdf.add_page(PdfReader(raster).pages[0])
    if overlay:
        page.merge_page(PdfReader(io.BytesIO(excerpt_pdf(full_text=True))).pages[0])
    stream = io.BytesIO()
    pdf.write(stream)
    return stream.getvalue()


class MediaIngestTest(unittest.TestCase):
    def test_sparse_native_pdf_stays_markdown_without_ocr(self):
        reader = Mock(side_effect=AssertionError("native page must not invoke OCR"))
        chunks, warnings = extract("laporan.pdf", excerpt_pdf(2), reader)
        reader.assert_not_called()
        self.assertEqual([r["location"] for r in chunks], ["Halaman 1", "Halaman 2"])
        self.assertEqual(chunks[0]["body"], "## Halaman 1\n\nJudul halaman 1")
        self.assertTrue(all(r["method"] == "Markdown" for r in chunks))
        self.assertEqual(warnings, [])

    def test_pdf_layout_table_stays_at_source_page(self):
        reader = Mock(side_effect=AssertionError("native table must not invoke OCR"))
        chunks, warnings = extract("laporan.pdf", excerpt_pdf(table=True), reader)
        self.assertEqual(len(chunks), 1)
        self.assertEqual(chunks[0]["location"], "Halaman 1 · tabel 1 · baris 2–3")
        self.assertIn("| 2025 | 120 |", chunks[0]["body"])
        self.assertNotIn("grid", chunks[0])
        self.assertEqual(
            component_inventory(chunks, "laporan.pdf"), {"pages": 1, "tables": 1}
        )
        self.assertEqual(warnings, [])

    def test_pdf_text_and_raster_keep_separate_provenance(self):
        reader = Mock(return_value="Keterangan dari raster.")
        chunks, warnings = extract("laporan.pdf", raster_pdf(overlay=True), reader)
        reader.assert_not_called()
        self.assertIn("secara digital", chunks[0]["body"])
        self.assertEqual(chunks[1]["method"], "gambar")
        self.assertTrue(chunks[1]["location"].startswith("Halaman 1 · gambar 1"))
        self.assertEqual(chunks[1]["visual"]["source"], 1)
        self.assertEqual(warnings, [])

    def test_scanned_pdf_reads_raster_once_and_keeps_offline_preview(self):
        source = raster_pdf()
        reader = Mock(return_value="Transkripsi scan.")
        chunks, _ = extract("scan.pdf", source, reader)
        reader.assert_called_once()
        self.assertEqual(reader.call_args.args[-1], "image/jpeg")
        self.assertEqual([r["body"] for r in chunks], ["Transkripsi scan."])
        local, warnings = extract("scan.pdf", source)
        self.assertEqual(local[0]["method"], "gambar")
        self.assertEqual(local[0]["visual"]["source"], 0)
        self.assertTrue(warnings[0].startswith("Halaman 1 · gambar 1"))

    def test_vector_ocr_is_bounded_without_native_text(self):
        reader = Mock(return_value="Transkripsi lengkap.")
        chunks, warnings = extract("laporan.pdf", excerpt_pdf(8, vectors=True), reader)
        self.assertEqual(reader.call_count, 6)
        self.assertTrue(
            all(call.args[-1] == "application/pdf" for call in reader.call_args_list)
        )
        self.assertEqual(chunks[-1]["location"], "Halaman 6")
        self.assertEqual(
            warnings,
            [
                "Halaman 7: batas 6 panggilan OCR tercapai.",
                "Halaman 8: batas 6 panggilan OCR tercapai.",
            ],
        )

    def test_word_nested_cells_and_header_keep_image_and_text_offsets(self):
        document = Document()
        document.add_heading("Operasi", level=1)
        table = document.add_table(rows=2, cols=2)
        table.rows[0].cells[0].text = "Kanal"
        table.rows[0].cells[1].text = "Volume"
        table.rows[1].cells[0].text = "QRIS"
        host = table.rows[1].cells[1]
        host.text = "12"
        host.paragraphs[0].add_run().add_picture(picture("steelblue"))
        nested = host.add_table(rows=2, cols=1)
        nested.cell(0, 0).text = "Catatan"
        nested.cell(1, 0).paragraphs[0].add_run().add_picture(picture("green"))
        header = document.sections[0].header.paragraphs[0]
        header.text = "Header terbitan"
        header.add_run().add_picture(picture("red"))
        document.sections[0].footer.paragraphs[0].text = "Footer terbitan"
        reader = Mock(
            side_effect=["Keterangan sel.", "Keterangan bersarang.", "Lambang."]
        )

        chunks, warnings = extract("laporan.docx", file_bytes(document), reader)
        pictures = [row for row in chunks if "visual" in row]
        self.assertEqual(reader.call_count, 3)
        self.assertIn("baris 2 kolom 2 · paragraf 1", pictures[0]["location"])
        self.assertIn(
            "baris 2 kolom 2 · tabel 2 · baris 2 kolom 1", pictures[1]["location"]
        )
        self.assertTrue(pictures[2]["location"].startswith("Header · bagian 1"))
        self.assertTrue(all(r["visual"]["source"] == r["ordinal"] for r in pictures))
        self.assertTrue(any("Footer terbitan" in r["body"] for r in chunks))
        self.assertTrue(any("| QRIS | 12 |" in r["body"] for r in chunks))
        self.assertEqual(warnings, [])

    def test_powerpoint_group_image_native_text_and_speaker_notes(self):
        deck = Presentation()
        slide = deck.slides.add_slide(deck.slide_layouts[6])
        group = slide.shapes.add_group_shape()
        group.name = "Rangkuman visual"
        group.shapes.add_textbox(
            Inches(0), Inches(0), Inches(3), Inches(1)
        ).text = "Judul grafik asli."
        shape = group.shapes.add_picture(picture("blue"), Inches(0), Inches(1))
        slide.notes_slide.notes_text_frame.text = "Catatan pembicara asli."
        reader = Mock(return_value="Tulisan tercetak pada gambar.")
        chunks, warnings = extract("rapat.pptx", file_bytes(deck), reader)

        reader.assert_called_once()
        image_row = next(r for r in chunks if "visual" in r)
        self.assertIn(
            f"Rangkuman visual (grup {group.shape_id})", image_row["location"]
        )
        self.assertIn(f"gambar {shape.shape_id}", image_row["location"])
        self.assertTrue(any(r["body"] == "Judul grafik asli." for r in chunks))
        self.assertTrue(
            any(r["location"] == "Slide 1 · catatan pembicara" for r in chunks)
        )
        self.assertEqual(warnings, [])

    def test_empty_chart_preserves_slide_text(self):
        deck = Presentation()
        slide = deck.slides.add_slide(deck.slide_layouts[6])
        slide.shapes.add_textbox(
            Inches(1), Inches(1), Inches(3), Inches(1)
        ).text = "Catatan tindak lanjut."
        data = CategoryChartData()
        data.categories = ["QRIS"]
        data.add_series("Volume", [12])
        shape = slide.shapes.add_chart(
            XL_CHART_TYPE.COLUMN_CLUSTERED,
            Inches(1),
            Inches(2),
            Inches(3),
            Inches(2),
            data,
        )
        (plot,) = shape.chart._element.xpath(".//c:barChart")
        plot.getparent().remove(plot)
        buffer = io.BytesIO()
        deck.save(buffer)

        chunks, warnings = extract("rapat.pptx", buffer.getvalue())

        self.assertEqual([r["body"] for r in chunks], ["Catatan tindak lanjut."])
        self.assertEqual(
            warnings, [f"Slide 1 · {shape.name}: grafik tanpa data tabel."]
        )

    def test_charts_on_one_slide_are_separate_tables(self):
        deck = Presentation()
        slide = deck.slides.add_slide(deck.slide_layouts[6])
        for row, value in enumerate((12, 20), 1):
            data = CategoryChartData()
            data.categories = ["QRIS"]
            data.add_series("Volume", [value])
            shape = slide.shapes.add_chart(
                XL_CHART_TYPE.COLUMN_CLUSTERED,
                Inches(1),
                Inches(row),
                Inches(3),
                Inches(1),
                data,
            )
            shape.name = "Grafik Volume"
        buffer = io.BytesIO()
        deck.save(buffer)

        chunks, _ = extract("rapat.pptx", buffer.getvalue())
        result = aggregate(
            "Total kolom Volume",
            [r | {"doc": "test"} for r in chunks],
            {"test": "rapat.pptx"},
        )
        self.assertEqual(result["used"], [1, 2])
        self.assertIn("12 [1]", result["text"])
        self.assertIn("20 [2]", result["text"])
        self.assertNotEqual(
            result["evidence"][0]["location"], result["evidence"][1]["location"]
        )

    def test_header_only_ocr_markdown_table_does_not_crash(self):
        img = io.BytesIO()
        Image.new("RGB", (64, 64), "white").save(img, format="PNG")
        doc = Document()
        doc.add_picture(io.BytesIO(img.getvalue()), width=Inches(1))
        docx_buf = io.BytesIO()
        doc.save(docx_buf)

        chunks, _ = extract(
            "kosong.docx",
            docx_buf.getvalue(),
            ocr=lambda _blob, _mime: "|   |\n| --- |\n|   |",
        )
        self.assertEqual(len(chunks), 1)
        self.assertEqual(chunks[0]["method"], "gambar")
        self.assertIn("image_bytes", chunks[0])

        chunks_two_line, _ = extract(
            "header.png",
            img.getvalue(),
            ocr=lambda _blob, _mime: "| Kolom |\n| --- |\n",
        )
        self.assertEqual(len(chunks_two_line), 1)

    def test_plain_text_passes_through_unchanged(self):
        plain = (
            "# Ringkasan Operasional\n\n"
            "Kinerja 2024 -> 2025 meningkat saat nilai x < 10 tetap terjaga.\n"
            "Total keluhan turun dari 120 menjadi 85 kasus."
        )
        chunks, warnings = extract("ringkasan.txt", plain.encode("utf-8"))
        self.assertEqual(warnings, [])
        self.assertEqual(len(chunks), 1)
        self.assertEqual(chunks[0]["body"], plain)

    def test_plain_text_strips_uuencoded_binary_and_html_markup(self):
        noisy = (
            "<SEC-DOCUMENT>0001001807-26-000028.txt : 20260515\n"
            "<SEC-HEADER>\n"
            "FORM TYPE:\t6-K\n"
            "</SEC-HEADER>\n"
            "<DOCUMENT>\n"
            "<TYPE>6-K\n"
            "<TEXT>\n"
            "<html><head><style>.x{color:red}</style></head><body>"
            "<p style=\"font-size:11pt;\">&#8203;PT&#160;Telkom Indonesia Tbk</p>"
            "<div><p>Laporan Form 20-F telah disampaikan.</p></div>"
            "</body></html>\n"
            "</TEXT>\n"
            "</DOCUMENT>\n"
            "<DOCUMENT>\n"
            "<TYPE>GRAPHIC\n"
            "<TEXT>\n"
            "begin 644 img.jpg\n"
            "M_]C_X  02D9)1@ ! @   0 !  #_VP!#  ,\" @,\" @,# P,$ P,$!0@%!00$\n"
            "M!0H'!P8(# H,# L*" + "A" * 50 + "\n"
            "`\n"
            "end\n"
            "</TEXT>\n"
            "</DOCUMENT>\n"
            "</SEC-DOCUMENT>\n"
        )
        chunks, warnings = extract("filing.txt", noisy.encode("utf-8"))
        combined = "\n".join(c["body"] for c in chunks)
        self.assertIn("PT Telkom Indonesia Tbk", combined)
        self.assertIn("Laporan Form 20-F telah disampaikan.", combined)
        self.assertNotIn("<p style", combined)
        self.assertNotIn("M_]C_X", combined)
        self.assertEqual(len(warnings), 2)
        self.assertIn("Blok biner", warnings[0])
        self.assertIn("Markup HTML/SGML", warnings[1])

    def test_plain_text_only_uuencoded_binary_raises_value_error(self):
        binary_only = (
            "begin 644 photo.jpg\n"
            "M_]C_X  02D9)1@ ! @   0 !  #_VP!#  ,\" @,\" @,# P,$ P,$!0@%!00$\n"
            "`\n"
            "end\n"
        )
        with self.assertRaises(ValueError):
            extract("binary.txt", binary_only.encode("utf-8"))

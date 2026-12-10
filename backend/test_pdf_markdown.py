import io
import json
import unittest
from types import SimpleNamespace
from typing import Any, cast
from unittest.mock import MagicMock, patch
from zipfile import ZipFile

from fastapi.testclient import TestClient
from google.genai.decisions import ChoiceAnswer
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject

from . import app as service
from . import uploads
from .gemini import ProviderUnavailable
from .pdf_markdown import (
    MAX_ORGANIZED_PAGES,
    MAX_ORGANIZE_CHARS,
    organize_page,
    render_markdown,
    select_figures,
)
from .store import EvidenceStore
from .test_ingest_media import excerpt_pdf
from .test_web import fake_embeddings, mock_online_engine


def chart_pdf():
    writer = PdfWriter(clone_from=PdfReader(io.BytesIO(excerpt_pdf(3))))
    page = writer.pages[0]
    drawing = DecodedStreamObject()
    drawing.set_data(b"""
BT /F1 16 Tf 24 220 Td (KINERJA PENGIRIMAN) Tj ET
BT /F1 10 Tf 53 157 Td (Volume pengiriman per tahun) Tj ET
0.14 0.39 0.32 rg 62 58 46 82 re f 122 58 46 65 re f
0.2 G 52 57 m 186 57 l S 52 57 m 52 143 l S
1 g
BT /F1 10 Tf 73 103 Td (150) Tj 60 0 Td (120) Tj ET
0 g
BT /F1 10 Tf 72 42 Td (2024) Tj 60 0 Td (2025) Tj ET
BT /F1 10 Tf 24 17 Td (Sumber laporan operasional) Tj ET
""")
    page.replace_contents(cast(Any, drawing))
    writer.pages[1].rotate(90)
    writer.pages[2].replace_contents(cast(Any, DecodedStreamObject()))
    output = io.BytesIO()
    writer.write(output)
    return output.getvalue()


def table_pdf(row_count=5):
    writer = PdfWriter(clone_from=PdfReader(io.BytesIO(excerpt_pdf(2))))
    page = writer.pages[0]
    page.mediabox.upper_right = (595, 842)
    rows = [
        ("Bandung", "2024", "150", "98,0%"),
        ("Bandung", "2025", "120", "96,5%"),
        ("Bogor", "2024", "180", "97,1%"),
        ("Bogor", "2025", "195", "98,4%"),
        ("Depok", "2025", "205", "99,2%"),
    ]
    rows.extend(
        (f"Unit distribusi regional nomor {i}", "2025", "175", "97,3%")
        for i in range(5, row_count)
    )
    blocks = [
        "BT /F1 18 Tf 40 790 Td (LAPORAN PENGIRIMAN) Tj ET",
        "BT /F1 11 Tf 40 744 Td (Volume dan ketepatan pengiriman menurut wilayah.) Tj ET",
    ]

    def table(top, headers, values):
        for index, row in enumerate([headers, *values]):
            y = top - 14 * index
            columns = " ".join(
                f"1 0 0 1 {x} {y} Tm ({value}) Tj"
                for x, value in zip((40, 239, 315, 418), row, strict=True)
            )
            blocks.append("BT /F1 11 Tf " + columns + " ET")

    table(680, ("Wilayah", "Tahun", "Pengiriman", "Tepat waktu"), rows)
    if row_count <= 5:
        blocks.append("BT /F1 11 Tf 40 510 Td (Target layanan regional.) Tj ET")
        table(
            456,
            ("Wilayah", "Tahun", "Target", "Tepat waktu"),
            [
                ("Bandung", "2025", "130", "97,0%"),
                ("Bogor", "2025", "190", "98,0%"),
            ],
        )
    stream = DecodedStreamObject()
    stream.set_data("\n".join(blocks).encode("ascii"))
    page.replace_contents(cast(Any, stream))
    output = io.BytesIO()
    writer.write(output)
    return output.getvalue()


class PdfOrganizationTest(unittest.TestCase):
    def setUp(self):
        self.factory = MagicMock()
        self.generate = self.factory.return_value.__enter__.return_value.models.generate_content
        self.warnings = []

    def plan(self, *blocks):
        self.generate.return_value = SimpleNamespace(
            text=json.dumps({"plans": [
                [{"end": end, "kind": kind} for end, kind in block]
                for block in blocks
            ]})
        )

    def render(self, sections, chunks=(), *, count=1, digital=(0,), cloud=True, require_agent=False):
        return render_markdown(
            "uji.pdf", sections, chunks, [0] * count, ["portrait"] * count,
            organize=(lambda n, body: organize_page(self.factory, "test-model", n, body))
            if cloud else None,
            digital_pages=digital,
            warnings=self.warnings,
            require_agent=require_agent,
        )

    def test_model_formats_prose_without_touching_facts_tables_or_visuals(self):
        native = (
            "Ringkasan Pengiriman\n"
            "Jumlah turun dari 150 ke 120 pada 2025.\n"
            "Lihat halaman 7 dan Gambar 2.\n\n"
            "Per wilayah\n- Bandung: 120 (−20,0%).\n- Bogor: 155.\n\n"
            "Catatan [sumber](#rujukan)"
        )
        table = "| Wilayah | 2025 |\n| --- | ---: |\n| Bandung | 120 |"
        asset = "assets/halaman-1-4.png"
        graphic = f"![Grafik 2]({asset})\n\nNilai tercetak: 120."
        chunks = [
            {"location": "Halaman 1", "body": native},
            {"location": "Halaman 1 · Grafik 2", "metadata": {
                "asset": asset, "caption": "Per wilayah", "kind": "chart",
                "region": [0.2, 0.3, 0.5, 0.7],
            }},
        ]
        self.plan([(1, "heading"), (3, "paragraph")],
                  [(1, "keep"), (2, "list"), (3, "list")])
        markdown, pages = self.render([
            ("Halaman 1", native), ("Halaman 1 · tabel 1", table),
            ("Halaman 1 · Grafik 2", graphic),
        ], chunks)
        self.assertIn("### Ringkasan Pengiriman\n\nJumlah turun dari 150 ke 120 pada 2025. Lihat halaman 7 dan Gambar 2.", markdown)
        self.assertIn(f"Per wilayah\n\n{graphic}\n\n- Bandung: 120 (−20,0%).\n- Bogor: 155.", markdown)
        self.assertIn("Catatan [sumber](#rujukan)", markdown)
        self.assertIn(f"### tabel 1\n\n{table}", markdown)
        self.assertEqual(markdown.count(f"![Grafik 2]({asset})"), 1)
        self.assertIn(f'"asset": "{asset}"', pages[0]["export"])
        self.assertEqual(pages[0]["organization"], "model")
        self.assertEqual(chunks[0]["body"], native)
        self.assertEqual(self.warnings, [])
        self.generate.assert_called_once()
        request = self.generate.call_args.kwargs
        payload = json.loads(request["contents"])
        self.assertEqual(payload["page"], 1)
        self.assertNotIn("rujukan", request["contents"])
        self.assertNotIn("| Wilayah |", request["contents"])
        self.assertNotIn(asset, request["contents"])
        self.assertEqual(request["model"], "test-model")
        self.assertEqual(request["config"].response_mime_type, "application/json")

    def test_model_can_extract_two_level_heading_hierarchy(self):
        text = "Ringkasan\n\nPengiriman\nTahun 2025."
        self.plan([(1, "heading")], [(1, "subheading"), (2, "paragraph")])
        _, pages = self.render([("Halaman 1", text)])
        self.assertEqual(pages[0]["body"], "### Ringkasan\n\n#### Pengiriman\n\nTahun 2025.")

    def test_malformed_or_unfaithful_plans_fall_back_to_exact_native_export(self):
        sections = [("Halaman 1", "Ringkasan pengiriman\n2025: −12,5%.\nLihat halaman 6.")]
        native, _ = self.render(sections, cloud=False)
        for result in (
            "{bad json", '{"plans":[]}',
            '{"plans":[[{"end":2,"kind":"paragraph"}]]}',
            '{"plans":[[{"end":2,"kind":"keep"},{"end":1,"kind":"keep"}]]}',
            '{"plans":[[{"end":3,"kind":"paragraph","text":"2026: 12,5%."}]]}',
            '{"plans":[[{"end":3,"kind":"heading"}]]}',
            '{"plans":[[{"end":1,"kind":"subheading"},{"end":3,"kind":"keep"}]]}',
            '{"plans":[[{"end":true,"kind":"heading"},{"end":3,"kind":"keep"}]]}',
        ):
            with self.subTest(result=result):
                self.warnings.clear()
                self.generate.return_value = SimpleNamespace(text=result)
                markdown, pages = self.render(sections, require_agent=True)
                self.assertEqual(markdown, native)
                self.assertEqual(pages[0]["organization"], "rejected")
                self.assertEqual(len(self.warnings), 1)

    def test_figure_anchor_must_stay_on_its_original_line(self):
        sections = [("Halaman 1", "Judul grafik\nUraian pengiriman 2025."),
                    ("Halaman 1 · Grafik 1", "![Grafik 1](assets/grafik.png)")]
        chunks = [{"location": "Halaman 1 · Grafik 1", "metadata": {
            "asset": "assets/grafik.png", "caption": "Judul grafik", "kind": "chart",
            "region": [0, 0, 1, 1],
        }}]
        self.plan([(2, "paragraph")])
        expected, _ = self.render(sections, chunks, cloud=False)
        markdown, pages = self.render(sections, chunks)
        self.assertEqual(markdown, expected)
        self.assertEqual(pages[0]["organization"], "rejected")

    def test_opt_in_budget_and_coverage_leave_other_pages_untouched(self):
        self.plan([(1, "keep")])
        count = MAX_ORGANIZED_PAGES + 4
        sections = [("Halaman 1", "[native anchor](#one)"),
                    ("Halaman 2", "x" * (MAX_ORGANIZE_CHARS + 1)),
                    ("Halaman 3", "OCR already ran.")]
        sections.extend((f"Halaman {n}", "Native digital.") for n in range(4, count + 1))
        digital = set(range(count)) - {2}
        expected, local_pages = self.render(sections, count=count, digital=digital, cloud=False)
        self.generate.assert_not_called()
        self.assertTrue(all("organization" not in page for page in local_pages))
        markdown, pages = self.render(sections, count=count, digital=digital)
        self.assertEqual(markdown, expected)
        self.assertEqual(self.generate.call_count, MAX_ORGANIZED_PAGES)
        self.assertEqual([page.get("organization") for page in pages], [
            "not_applicable", "limit", None, *(["unchanged"] * MAX_ORGANIZED_PAGES), "limit",
        ])
        self.assertIn("2 halaman digital", self.warnings[0])

    def test_provider_failure_stops_further_calls_and_keeps_native_pages(self):
        sections = [("Halaman 1", "2025: 450 unit."), ("Halaman 2", "2026: 412 unit.")]
        self.generate.side_effect = ProviderUnavailable("offline")
        expected, _ = self.render(sections, count=2, cloud=False)
        markdown, pages = self.render(sections, count=2, digital=(0, 1))
        self.assertEqual(markdown, expected)
        self.generate.assert_called_once()
        self.assertEqual([page["organization"] for page in pages], ["provider_unavailable"] * 2)
        self.assertIn("2 halaman digital", self.warnings[0])

        self.generate.reset_mock()
        self.warnings.clear()
        with self.assertRaises(ProviderUnavailable):
            self.render(sections, count=2, digital=(0, 1), require_agent=True)
        self.generate.assert_called_once()
        self.assertEqual(self.warnings, [])


class PdfMarkdownTest(unittest.TestCase):
    def test_digital_pdf_keeps_native_index_when_optional_visual_selection_fails(self):
        source = PdfWriter()
        source.add_page(PdfReader(io.BytesIO(chart_pdf())).pages[0])
        output = io.BytesIO()
        source.write(output)
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        with (
            patch.object(uploads, "select_figures", side_effect=ProviderUnavailable("offline")) as select,
            patch.object(uploads, "organize_page") as organize,
            patch.object(uploads, "embed", side_effect=fake_embeddings),
        ):
            result = uploads.save(store, "owner", "digital.pdf", output.getvalue(), True, require_agent=True)
        select.assert_called_once()
        organize.assert_not_called()
        self.assertTrue(any("Teks tetap dapat ditelusuri" in msg for msg in result["warnings"]))
        self.assertEqual(result["model"], uploads.MODEL)
        record = store.query("SELECT retry_ocr FROM attachment WHERE doc=$doc", {"doc": result["doc"]})[0]
        self.assertTrue(record["retry_ocr"])

    def test_decision_uses_visual_candidates_and_drops_decorative_content(self):
        factory = MagicMock()
        model = factory.return_value.__enter__.return_value.decisions
        model.create.return_value = SimpleNamespace(
            answers={
                "v0": ChoiceAnswer(
                    choice="chart", confidence=0.9, probabilities={"chart": 0.9}
                ),
                "v1": ChoiceAnswer(
                    choice="skip", confidence=0.9, probabilities={"skip": 0.9}
                ),
            }
        )
        self.assertEqual(
            select_figures(factory, 4, {"v0": b"chart", "v1": b"logo"}),
            {"v0": "chart"},
        )
        request = model.create.call_args.kwargs
        self.assertEqual(
            [part["type"] for part in request["input"]],
            ["text", "text", "image", "text", "image"],
        )
        self.assertEqual(set(request["questions"]), {"v0", "v1"})

    def test_scoped_package_and_page_metadata_after_embedding_retry(self):
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        self.enterContext(
            patch.object(service.app.state, "uploads", store, create=True)
        )
        self.enterContext(
            patch.dict("os.environ", SPEKTRUM_ACCESS_CODE="code")
        )
        self.enterContext(
            patch.object(uploads, "select_figures", return_value={"v0": "chart"})
        )
        self.enterContext(
            patch.object(uploads, "organize_page", side_effect=lambda client, model, n, body: body)
        )
        self.enterContext(
            patch.object(
                uploads,
                "ocr",
                return_value="Volume 2024 sebesar 150 dan 2025 sebesar 120.",
            )
        )
        self.enterContext(mock_online_engine())
        http = TestClient(service.app)
        self.addCleanup(http.close)
        headers = {
            "X-Chat-Token": "a" * 64,
            "X-Filename": "kinerja.pdf",
            "X-Use-Google": "1",
            "Authorization": "Bearer code",
        }
        source = chart_pdf()
        with patch.object(uploads, "embed", side_effect=ProviderUnavailable("offline")) as embed:
            failed = http.post("/api/uploads", content=source, headers=headers)
        self.assertEqual(failed.status_code, 503, failed.text)
        self.assertEqual(failed.json()["code"], "provider_unavailable")
        embed.assert_called_once()
        self.assertEqual(http.post("/api/uploads/library", headers=headers).json(), [])
        with patch.object(uploads, "embed", side_effect=fake_embeddings):
            res = http.post("/api/uploads", content=source, headers=headers)
        self.assertEqual(res.status_code, 200, res.text)
        doc = res.json()["doc"]
        info = http.post("/api/uploads/read", json={"doc": doc}, headers=headers).json()
        self.assertEqual(len(info["pages"]), 3)
        self.assertEqual(info["pages"][1]["rotation"], 90)
        self.assertEqual(info["pages"][2]["body"], "")
        figure = next(part for part in info["passages"] if part.get("visual"))
        self.assertEqual(figure["metadata"]["kind"], "chart")
        self.assertEqual(figure["metadata"]["page"], 1)
        self.assertIn("150", figure["metadata"]["caption"])
        self.assertEqual(info["markdown"].count("!["), 1)
        self.assertLess(
            info["markdown"].index("Volume pengiriman per tahun"),
            info["markdown"].index("![Grafik"),
        )
        response = http.post(
            "/api/uploads/markdown", json={"doc": doc}, headers=headers
        )
        with ZipFile(io.BytesIO(response.content)) as archive:
            asset = figure["metadata"]["asset"]
            self.assertEqual(set(archive.namelist()), {"dokumen.md", asset})
            self.assertIn(asset, archive.read("dokumen.md").decode())
            self.assertTrue(archive.read(asset).startswith(b"\x89PNG"))
        page_export = http.post(
            "/api/uploads/markdown", json={"doc": doc, "page": 1}, headers=headers
        )
        with ZipFile(io.BytesIO(page_export.content)) as archive:
            page_text = archive.read("dokumen.md").decode()
            self.assertIn(figure["metadata"]["asset"], page_text)
            self.assertNotIn("## Halaman 2", page_text)
        empty_page = http.post(
            "/api/uploads/markdown", json={"doc": doc, "page": 2}, headers=headers
        )
        with ZipFile(io.BytesIO(empty_page.content)) as archive:
            self.assertEqual(archive.namelist(), ["dokumen.md"])
            self.assertIn('"rotation": 90', archive.read("dokumen.md").decode())
        denied = http.post(
            "/api/uploads/markdown",
            json={"doc": doc},
            headers=headers | {"X-Chat-Token": "b" * 64},
        )
        self.assertEqual(denied.status_code, 404)
        rows = {(doc, row["ordinal"]): row | {"doc": doc} for row in info["passages"]}
        ranked = uploads.match_passages(rows, {doc: "kinerja.pdf"}, "Buka halaman 2")
        self.assertEqual(rows[ranked[0]]["metadata"]["page"], 2)

    def test_pdf_table_export_joins_passages_without_repeating_columns(self):
        sections = []
        chunks, _ = uploads.extract(
            "wilayah.pdf", table_pdf(33), markdown_sections=sections, pdf_info={}
        )
        windows = [part for part in chunks if part["method"] == "tabel"]
        self.assertGreater(len(windows), 1)
        self.assertTrue(all(part.get("grid") is None for part in windows))
        self.assertTrue(
            all("| --- | ---: | ---: | ---: |" in part["body"] for part in windows)
        )
        exported = [
            body for location, body in sections if location == "Halaman 1 · tabel 1"
        ]
        self.assertEqual(len(exported), 1)
        self.assertEqual(
            exported[0].count("| Wilayah | Tahun | Pengiriman | Tepat waktu |"), 1
        )
        self.assertEqual(len(exported[0].splitlines()), 35)

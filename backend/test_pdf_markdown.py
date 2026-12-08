import io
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
from .pdf_markdown import select_figures
from .store import EvidenceStore
from .test_ingest_media import excerpt_pdf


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


class PdfMarkdownTest(unittest.TestCase):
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

    def test_scoped_package_and_page_metadata_work_without_vectors(self):
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        self.enterContext(
            patch.object(service.app.state, "uploads", store, create=True)
        )
        self.enterContext(
            patch.dict("os.environ", GEMINI_API_KEY="mock", SPEKTRUM_ACCESS_CODE="code")
        )
        self.enterContext(
            patch.object(uploads, "select_figures", return_value={"v0": "chart"})
        )
        self.enterContext(
            patch.object(
                uploads,
                "ocr",
                return_value="Volume 2024 sebesar 150 dan 2025 sebesar 120.",
            )
        )
        self.enterContext(
            patch.object(
                uploads, "embed", side_effect=uploads.ProviderUnavailable("offline")
            )
        )
        http = TestClient(service.app)
        self.addCleanup(http.close)
        headers = {
            "X-Chat-Token": "a" * 64,
            "X-Filename": "kinerja.pdf",
            "X-Use-Google": "1",
            "Authorization": "Bearer code",
        }
        res = http.post("/api/uploads", content=chart_pdf(), headers=headers)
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

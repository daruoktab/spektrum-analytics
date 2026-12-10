"""Workbook drawings retain their sheet locations and private source images."""

import io
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from fastapi.testclient import TestClient
from openpyxl import Workbook
from openpyxl.chart import BarChart, Reference
from openpyxl.drawing.image import Image as ExcelImage
from PIL import Image

from . import app as service
from . import uploads
from .gemini import ProviderUnavailable
from .ingest import extract
from .store import EvidenceStore
from .test_web import fake_embeddings, mock_online_engine


def workbook_with_drawings():
    buffer = io.BytesIO()
    Image.new("RGB", (18, 12), "blue").save(buffer, "PNG")
    png = buffer.getvalue()
    book = Workbook()
    sheet = book.active
    sheet.title = "Rincian"
    sheet.append(["Cabang", "Unit"])
    sheet.append(["Malang", 8])
    sheet.append(["Bogor", 4])
    chart = BarChart()
    chart.add_data(
        Reference(sheet, min_col=2, min_row=1, max_row=3), titles_from_data=True
    )
    chart.set_categories(Reference(sheet, min_col=1, min_row=2, max_row=3))
    sheet.add_chart(chart, "H3")
    sheet.add_image(ExcelImage(io.BytesIO(png)), "D7")
    sheet.add_image(ExcelImage(io.BytesIO(png)), "F9")
    hidden = book.create_sheet("Internal")
    hidden.sheet_state = "hidden"
    hidden.add_image(ExcelImage(io.BytesIO(png)), "B2")
    output = io.BytesIO()
    book.save(output)
    return output.getvalue(), png


class DrawingTest(unittest.TestCase):
    def test_internal_native_index_can_be_upgraded_after_unavailable_google(self):
        data, _ = workbook_with_drawings()
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        # The non-HTTP helper still supports local/offline indexing for native fixtures.
        with (
            patch.object(uploads, "ocr", side_effect=ProviderUnavailable("offline")) as reader,
            patch.object(uploads, "embed", side_effect=ProviderUnavailable("offline")),
        ):
            first = uploads.save(store, "chat", "cabang.xlsx", data, True)
        reader.assert_called_once()
        self.assertEqual(first["model"], "lokal")
        self.assertEqual(
            first["components"], {"sheets": 1, "tables": 1, "images": 2, "charts": 1}
        )
        with (
            patch.object(uploads, "ocr", return_value="Keterangan"),
            patch.object(
                uploads,
                "embed",
                side_effect=fake_embeddings,
            ),
        ):
            repeated = uploads.save(store, "chat", "cabang.xlsx", data, True)
        self.assertEqual(repeated["model"], uploads.MODEL)
        self.assertEqual(repeated["doc"], first["doc"])

    def test_same_image_at_distinct_anchors_one_ocr_and_chart_references(self):
        data, png = workbook_with_drawings()
        ocr = Mock(return_value="Ringkasan hasil wilayah")
        chunks, _ = extract("cabang.xlsx", data, ocr)
        ocr.assert_called_once_with(png, "image/png")
        visuals = [p for p in chunks if p.get("visual")]
        self.assertEqual(len(visuals), 2)
        self.assertTrue(all(p["method"] == "OCR Gemini" for p in visuals))
        self.assertIn("D7", visuals[0]["location"])
        self.assertIn("F9", visuals[1]["location"])
        self.assertEqual(visuals[0]["visual"]["source"], visuals[1]["visual"]["source"])
        chart = next(p for p in chunks if p["method"] == "grafik")
        self.assertIn("H3", chart["location"])
        self.assertIn("$B$2:$B$3", chart["body"])
        self.assertTrue(any(p.get("grid") for p in chunks))

    def test_read_image_bytes_only_in_owner_scope_while_attachment_is_live(self):
        data, png = workbook_with_drawings()
        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(service, "database", Path(folder) / "db"),
            patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="test-only"),
            mock_online_engine(),
            patch.object(uploads, "ocr", return_value="Keterangan"),
            patch.object(uploads, "embed", side_effect=fake_embeddings),
            TestClient(service.app) as http,
        ):
            owner = {"Authorization": "Bearer test-only", "X-Chat-Token": "a" * 64}
            # Required OCR failure must leave no half-indexed document to deduplicate on retry.
            with patch.object(uploads, "ocr", side_effect=ProviderUnavailable("offline")) as reader:
                failure = http.post("/api/uploads", headers=owner | {"X-Filename": "cabang.xlsx"}, content=data)
            self.assertEqual(failure.status_code, 503, failure.text)
            self.assertEqual(failure.json()["code"], "provider_unavailable")
            reader.assert_called_once()
            self.assertEqual(http.post("/api/uploads/library", headers=owner).json(), [])
            upload = http.post(
                "/api/uploads",
                headers=owner | {"X-Filename": "cabang.xlsx"},
                content=data,
            )
            self.assertEqual(upload.status_code, 200, upload.text)
            self.assertEqual(upload.json()["model"], uploads.MODEL)
            doc = {"doc": upload.json()["doc"]}
            preview = http.post("/api/uploads/read", headers=owner, json=doc).json()
            visuals = [p for p in preview["passages"] if p.get("visual")]
            self.assertEqual(len(visuals), 2)
            self.assertTrue(all("image_bytes" not in p for p in preview["passages"]))
            selection = doc | {"ordinal": visuals[1]["ordinal"]}
            result = http.post("/api/uploads/visual", headers=owner, json=selection)
            self.assertEqual(result.headers["content-type"], "image/png")
            self.assertEqual(result.content, png)
            other = owner | {"X-Chat-Token": "b" * 64}
            self.assertEqual(
                http.post(
                    "/api/uploads/visual", headers=other, json=selection
                ).status_code,
                404,
            )
            service.app.state.uploads.query(
                "UPDATE attachment SET expires_at=time::now()"
            )
            self.assertEqual(
                http.post(
                    "/api/uploads/visual", headers=owner, json=selection
                ).status_code,
                404,
            )

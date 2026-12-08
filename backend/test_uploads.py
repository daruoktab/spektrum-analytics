"""User upload entry points, evidence identity and extraction contracts."""

import io
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from docx import Document
from fastapi.testclient import TestClient
from openpyxl import Workbook
from pptx import Presentation
from pptx.util import Inches
from pypdf import PdfWriter

from . import app as service
from . import uploads
from .ingest import extract
from .store import EvidenceStore


def office_bytes(doc):
    stream = io.BytesIO()
    doc.save(stream)
    return stream.getvalue()


class UploadTest(unittest.TestCase):
    def test_docx_and_presentation(self):
        d = Document()
        d.add_heading("Penanganan transaksi", 1)
        d.add_paragraph("Jika kanal gagal, operator memeriksa antrian.")
        t = d.add_table(rows=2, cols=2)
        for cells, values in zip(
            t.rows, [("Kanal", "Volume"), ("QRIS", "12")], strict=True
        ):
            for cell, v in zip(cells.cells, values, strict=True):
                cell.text = v
        chunks, _ = extract("laporan.docx", office_bytes(d))
        self.assertTrue(
            any(
                "Penanganan transaksi" in r["location"] and "antrian" in r["body"]
                for r in chunks
            )
        )
        self.assertTrue(
            any(r.get("grid", {}).get("rows") == [["QRIS", "12"]] for r in chunks)
        )
        slides = Presentation()
        s = slides.slides.add_slide(slides.slide_layouts[6])
        s.shapes.add_textbox(
            Inches(1), Inches(1), Inches(3), Inches(1)
        ).text = "Eskalasi ke penyelia."
        t = s.shapes.add_table(2, 2, Inches(1), Inches(2), Inches(3), Inches(1)).table
        t.cell(0, 0).text = "Kanal"
        t.cell(0, 1).text = "Volume"
        t.cell(1, 0).text = "Transfer"
        t.cell(1, 1).text = "8"
        chunks, _ = extract("rapat.pptx", office_bytes(slides))
        self.assertTrue(all("Slide 1" in r["location"] for r in chunks))
        self.assertTrue(any(r.get("grid") for r in chunks))

    def test_pdf_scan_and_images(self):
        doc = PdfWriter()
        doc.add_blank_page(width=250, height=250)
        buf = io.BytesIO()
        doc.write(buf)
        calls = []

        def reader(blob, mime):
            calls.append(mime)
            return "Pembacaan visual."

        chunks, _ = extract("scan.pdf", buf.getvalue(), reader)
        self.assertEqual(calls, ["application/pdf"])
        self.assertEqual(
            (chunks[0]["location"], chunks[0]["method"]), ("Halaman 1", "OCR Gemini")
        )
        with self.assertRaises(ValueError):
            extract("scan.pdf", buf.getvalue())

    def test_xlsx_rows_and_long_headers(self):
        b = Workbook()
        w = b.active
        w.title = "Kinerja"
        w.append(["Transaksi", "Jumlah"])
        for i in range(200):
            w.append(["Nomor " + str(i), i])
        rows, _ = extract("hasil.xlsx", office_bytes(b))
        self.assertGreater(len(rows), 1)
        self.assertTrue(
            all(r["body"].startswith("| Transaksi | Jumlah |") for r in rows)
        )
        self.assertEqual(sum(len(r["grid"]["rows"]) for r in rows), 200)

    def test_markdown_table_keeps_heading_and_values(self):
        chunks, _ = extract(
            "prosedur.md",
            b"# Operasi\n\n| Kanal | Volume |\n| --- | --- |\n| QRIS | 12 |\n",
        )
        table = next(r for r in chunks if r.get("grid"))
        self.assertIn("Operasi", table["location"])
        self.assertEqual(table["grid"]["rows"], [["QRIS", "12"]])

    def test_official_idx_workbook_chat_upload(self):
        original = (
            Path(__file__).resolve().parents[1]
            / "data/raw/idx/FinancialStatement-2025-Tahunan-TLKM.xlsx"
        )
        if not original.is_file():
            self.skipTest(
                "Official IDX workbook is not distributed in public checkouts"
            )
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        with (
            patch.object(service.app.state, "uploads", store, create=True),
            patch.dict(os.environ, INTERVIEW_CODE="code", GEMINI_API_KEY=""),
        ):
            http = TestClient(service.app)
            self.addCleanup(http.close)
            headers = {
                "Authorization": "Bearer code",
                "X-Chat-Token": "a" * 64,
                "X-Filename": original.name,
            }
            response = http.post(
                "/api/uploads", content=original.read_bytes(), headers=headers
            )
            self.assertEqual(response.status_code, 200, response.text)
            attachment = response.json()
            self.assertEqual(attachment["chunks"], 7)
            self.assertIn("14 angka", attachment["warnings"][0])
            answer = http.post(
                "/api/uploads/ask",
                headers=headers,
                json={
                    "question": "Berapa pendapatan TLKM tahun 2025 dan 2024?",
                    "documents": [attachment["doc"]],
                },
            )
            self.assertEqual(answer.status_code, 200, answer.text)
            revenue = answer.json()["evidence"][0]
            self.assertEqual(revenue["location"], "Sheet 3312000 · sel B6, C6")
            self.assertIn("2025 | 146742", revenue["body"])
            self.assertIn("2024 | 149967", revenue["body"])
            self.assertIn("IDR billion", revenue["body"])
            self.assertIn("3312000!B6", revenue["body"])
            self.assertIn("3312000!C6", revenue["body"])

    def test_uploaded_session(self):
        with (
            tempfile.TemporaryDirectory() as d,
            patch.object(service, "database", Path(d) / "test"),
            patch.dict(os.environ, INTERVIEW_CODE="code", GEMINI_API_KEY=""),
            TestClient(service.app) as http,
        ):
            headers = {
                "Authorization": "Bearer code",
                "X-Chat-Token": "a" * 64,
                "X-Filename": "kanal.csv",
            }
            resp = http.post(
                "/api/uploads",
                content=b"Kanal,Volume\nQRIS,12\nTransfer,8",
                headers=headers,
            )
            self.assertEqual(resp.status_code, 200, resp.text)
            doc = resp.json()["doc"]
            doc2 = http.post(
                "/api/uploads",
                headers=headers | {"X-Filename": "sop.txt"},
                content=b"QRIS harus dieskalasi kepada penyelia",
            ).json()["doc"]
            self.assertEqual(
                http.post(
                    "/api/uploads",
                    headers=headers,
                    content=b"Kanal,Volume\nQRIS,12\nTransfer,8",
                ).json()["doc"],
                doc,
            )
            q = {"question": "Bagaimana QRIS?", "documents": [doc, doc2]}
            out = http.post("/api/uploads/ask", headers=headers, json=q).json()
            self.assertEqual({r["doc"] for r in out["evidence"]}, {doc, doc2})
            refs = [{k: r[k] for k in ("doc", "ordinal")} for r in out["evidence"]]
            reopen = http.post(
                "/api/uploads/ask",
                headers=headers,
                json=q | {"question": "Buka sumber [2]", "references": refs},
            ).json()
            self.assertEqual(reopen["evidence"][0]["body"], out["evidence"][1]["body"])
            total = http.post(
                "/api/uploads/ask",
                headers=headers,
                json=q | {"question": "Hitung total kolom Volume"},
            ).json()
            self.assertIn("20 [1]", total["text"])
            plan = {
                "intent": "compare",
                "ticker": "EXCL",
                "metric": "revenue",
                "year": 2025,
            }
            combined = http.post(
                "/api/uploads/ask",
                headers=headers,
                json=q
                | {
                    "corpus": {
                        "question": q["question"],
                        "context": plan,
                        "preview_plan": plan,
                    }
                },
            )
            self.assertEqual(combined.status_code, 200, combined.text)
            self.assertIn(
                ["Selisih (Rp miliar)", "8.054,363"], combined.json()["fiscal"]["items"]
            )
            self.assertEqual(len(combined.json()["fiscal"]["citations"]), 2)
            self.assertEqual(len(combined.json()["evidence"]), 2)
            self.assertEqual(
                http.post(
                    "/api/uploads/ask",
                    headers=headers | {"X-Chat-Token": "b" * 64},
                    json=q,
                ).status_code,
                404,
            )
            self.assertEqual(
                http.post("/api/uploads/clear", headers=headers).status_code, 200
            )
            self.assertEqual(
                http.post("/api/uploads/ask", headers=headers, json=q).status_code, 404
            )

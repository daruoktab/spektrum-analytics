"""User upload entry points, evidence identity and extraction contracts."""

import hashlib
import io
import json
import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta
from pathlib import Path
from types import SimpleNamespace
from typing import Any, cast
from unittest.mock import patch

from docx import Document
from fastapi import HTTPException
from fastapi.testclient import TestClient
from google.genai import errors
from google.genai.decisions import ChoiceAnswer
from openpyxl import Workbook
from pptx import Presentation
from pptx.util import Inches
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject

from . import app as service
from . import configure, ingest, prompts, uploads
from .build import LABELS
from .gemini import ProviderUnavailable
from .ingest import extract
from .store import EvidenceStore
from .test_pdf_markdown import chart_pdf
from .test_web import fake_embeddings, mock_online_engine
from .upload_decisions import UploadPlan


def office_bytes(doc):
    stream = io.BytesIO()
    doc.save(stream)
    return stream.getvalue()


class UploadTest(unittest.TestCase):
    def test_legacy_spreadsheet_is_refreshed_on_reupload(self):
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        data = b"Kanal,Volume\nQRIS,12"
        out = uploads.save(store, "chat", "kanal.csv", data, False)
        doc = out["doc"]
        store.query("UPDATE attachment UNSET extraction_version, expires_at")
        store.query("UPDATE passage SET body='old hidden values'")
        uploads.initialize(store)
        self.assertEqual(
            store.query("SELECT VALUE count() FROM attachment GROUP ALL"), [1]
        )
        q = uploads.Question(question="QRIS", documents=[doc], cloud=False)
        with self.assertRaises(HTTPException) as old:
            uploads.answer(store, "chat", q)
        self.assertEqual(old.exception.status_code, 409)
        self.assertEqual(uploads.save(store, "chat", "kanal.csv", data, False), out)
        answer = uploads.answer(store, "chat", q)
        self.assertIn("QRIS", answer["evidence"][0]["body"])
        self.assertNotIn("hidden", answer["evidence"][0]["body"])

    def test_reader_and_reopen_keep_a_reference_after_passages_are_reindexed(self):
        self.enterContext(mock_online_engine())
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        request: Any = SimpleNamespace(
            headers={"X-Chat-Token": "a" * 64},
            app=SimpleNamespace(state=SimpleNamespace(uploads=store)),
        )
        owner = uploads.scope(request)
        data = b"same source"
        original = {
            "location": "Halaman 2",
            "body": "Bukti asli transaksi QRIS",
            "method": "Markdown",
            "ordinal": 0,
            "visual": {"source": 0, "mime": "image/png", "label": "Gambar asli"},
            "image_bytes": b"original image",
        }
        other = original | {
            "body": "Bukti lain pada halaman yang sama",
            "visual": original["visual"] | {"label": "Gambar lain"},
            "image_bytes": b"other image",
        }
        moved = original | {"ordinal": 1, "visual": original["visual"] | {"source": 1}}
        warning = "Halaman 1: gambar belum ditranskripsikan."

        def fake_pdf(rows):
            def parse(name, content, ocr, *, markdown_sections, pdf_info):
                if pdf_info is not None:
                    pdf_info.update(
                        rotations=[0, 0], orientations=["portrait"] * 2, digital=[]
                    )
                if markdown_sections is not None:
                    markdown_sections.extend(
                        (row["location"], row["body"]) for row in rows
                    )
                return rows, [warning]

            return parse

        with patch.object(uploads, "extract", side_effect=fake_pdf([original])):
            attachment = uploads.save(store, owner, "laporan.pdf", data, False)
        doc = attachment["doc"]
        selection = uploads.FileSelection(doc=doc)
        q = uploads.Question(question="QRIS", documents=[doc], cloud=False)
        evidence = uploads.answer(store, owner, q)["evidence"][0]
        preview = uploads.preview(selection, request)
        self.assertEqual(preview["warnings"], [warning])
        key = evidence["source_key"]
        self.assertEqual(preview["passages"][0]["source_key"], key)

        store.query("UPDATE attachment SET extraction_version=1")
        with patch.object(uploads, "extract", side_effect=fake_pdf([other, moved])):
            uploads.save(store, owner, "laporan.pdf", data, False)
        preview = uploads.preview(selection, request)
        self.assertNotEqual(preview["passages"][0]["source_key"], key)
        self.assertEqual(preview["passages"][1]["source_key"], key)
        legacy = uploads.Reference(doc=doc, ordinal=0)
        reopen = q.model_copy(
            update={"question": "Buka sumber [1]", "references": [legacy]}
        )
        self.assertEqual(uploads.answer(store, owner, reopen)["evidence"], [])
        reference = legacy.model_copy(update={"source_key": key})
        reopen.references = [reference]
        relocated = uploads.answer(store, owner, reopen)["evidence"][0]
        self.assertEqual(relocated["ordinal"], 1)
        self.assertEqual(relocated["body"], original["body"])
        self.assertEqual(relocated["source_key"], key)
        self.assertEqual(
            uploads.read_visual(reference, request).body, b"original image"
        )

        store.query("UPDATE passage SET body='Isi lain' WHERE ordinal=1")
        self.assertEqual(uploads.answer(store, owner, reopen)["evidence"], [])

    def test_global_capacity_and_expiry(self):
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        with patch.dict(os.environ, SPEKTRUM_MAX_UPLOADS="1"):
            uploads.initialize(store)

            def upload(owner):
                try:
                    return uploads.save(store, owner, "sop.txt", b"Isi dokumen", False)
                except HTTPException as error:
                    return error.status_code

            with ThreadPoolExecutor(max_workers=2) as pool:
                results = list(pool.map(upload, ["one", "two"]))
            self.assertEqual(results.count(507), 1)
            records = store.query("SELECT scope,doc FROM attachment")
            self.assertEqual(len(records), 1)
            owner, doc = records[0]["scope"], records[0]["doc"]
            store.query(
                "UPDATE attachment SET expires_at=$expired",
                {"expired": datetime.now(UTC) - timedelta(seconds=1)},
            )
            q = uploads.Question(question="Isi dokumen", documents=[doc], cloud=False)
            with self.assertRaises(HTTPException) as expired:
                uploads.answer(store, owner, q)
            self.assertEqual(expired.exception.status_code, 404)
            self.assertIsInstance(upload("three"), dict)
            self.assertEqual(store.query("SELECT VALUE scope FROM passage"), ["three"])

    def test_provider_failure_keeps_upload_evidence(self):
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        out = uploads.save(
            store, "chat", "sop.txt", b"QRIS membutuhkan eskalasi.", False
        )
        q = uploads.Question(
            question="Bagaimana QRIS?", documents=[out["doc"]], cloud=True
        )
        with (
            patch.dict(os.environ, GEMINI_API_KEY="offline"),
            patch.object(uploads, "client", side_effect=ProviderUnavailable("offline")),
        ):
            answer = uploads.answer(store, "chat", q)
        self.assertIn("Gemini tidak tersedia", answer["text"])
        self.assertIn("QRIS", answer["evidence"][0]["body"])

    def test_upload_synthesis_can_cite_all_selected_files_and_checks_inline_ids(self):
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        docs = [
            uploads.save(
                store, "chat", f"sop-{i}.txt", f"QRIS prosedur {i}".encode(), False
            )["doc"]
            for i in range(5)
        ]
        q = uploads.Question(question="Bagaimana QRIS?", documents=docs, cloud=True)
        with (
            patch.dict(os.environ, GEMINI_API_KEY="offline"),
            patch.object(uploads, "client") as client,
            patch.object(
                uploads, "decide_upload", return_value=UploadPlan("search", "test")
            ),
        ):
            response = client.return_value.__enter__.return_value.models.generate_content.return_value
            ids = [1, 2, 3, 4, 5]
            response.text = json.dumps(
                {"commentary": "Prosedur [1, 5].", "evidence_ids": ids}
            )
            combined = uploads.answer(store, "chat", q)
            self.assertEqual(combined["used"], [1, 5])
            self.assertEqual(combined["text"], "Prosedur [1] [5].")
            self.assertNotIn("tools", combined["routing"])
            client.return_value.__enter__.return_value.models.generate_content.assert_called_once()
            self.assertEqual(
                client.return_value.__enter__.return_value.models.generate_content.call_args.kwargs[
                    "model"
                ],
                configure.HYDROGEN_MODEL,
            )
            client.return_value.__enter__.return_value.models.generate_content.return_value.text = (
                "Teks hasil OCR"
            )
            self.assertEqual(uploads.ocr(b"img", "image/png"), "Teks hasil OCR")
            self.assertEqual(
                client.return_value.__enter__.return_value.models.generate_content.call_args.kwargs[
                    "model"
                ],
                configure.HYDROGEN_MODEL,
            )
            response.text = json.dumps(
                {"commentary": "Prosedur [1, 9].", "evidence_ids": ids}
            )
            answer = uploads.answer(store, "chat", q)
            self.assertTrue(answer["partial"])
            self.assertTrue(answer["used"])
            self.assertEqual(answer["routing"]["fallback"], "invalid_synthesis")
            self.assertEqual(len(answer["evidence"]), 5)
            self.assertNotIn("[9]", answer["text"])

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
        page = doc.add_blank_page(width=250, height=250)
        graphics = DecodedStreamObject()
        graphics.set_data(b"20 20 100 100 re f")
        page.replace_contents(cast(Any, graphics))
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

    def test_invalid_xlsx_and_oversized_csv_field_return_422(self):
        with (
            mock_online_engine(),
            patch.object(
                service.app.state, "uploads", EvidenceStore(None), create=True
            ),
            patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="code"),
        ):
            store = service.app.state.uploads
            self.addCleanup(store.close)
            uploads.initialize(store)
            http = TestClient(service.app)
            self.addCleanup(http.close)
            for name, data in (
                ("laporan.xlsx", office_bytes(Document())),
                ("panjang.csv", b"Kanal,Volume\nQRIS," + b"x" * 140_000),
            ):
                with self.subTest(name=name):
                    response = http.post(
                        "/api/uploads",
                        headers={
                            "Authorization": "Bearer code",
                            "X-Chat-Token": "a" * 64,
                            "X-Filename": name,
                        },
                        content=data,
                    )
                    self.assertEqual(response.status_code, 422, response.text)
            self.assertEqual(store.query("SELECT doc FROM attachment"), [])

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
            patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="code"),
            mock_online_engine(),
            patch.object(uploads, "embed", side_effect=fake_embeddings),
            patch.object(uploads, "ocr", return_value="[tidak terbaca]"),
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
            self.assertGreater(attachment["chunks"], 7)
            self.assertIn("14 angka", attachment["warnings"][0])
            self.assertEqual(attachment["components"]["tables"], 7)
            preview = http.post(
                "/api/uploads/read", headers=headers, json={"doc": attachment["doc"]}
            ).json()
            metric = next(
                passage["grid"]
                for passage in preview["passages"]
                if passage["location"] == "Sheet 3312000 · sel B6, C6"
            )
            self.assertEqual(metric["ref"], "B6:C6")
            self.assertEqual(metric["first"], 6)
            self.assertEqual(metric["first_column"], 2)
            self.assertEqual(metric["header_row"], 4)
            self.assertEqual(
                [float(value) for value in metric["rows"][0]], [146742, 149967]
            )
            self.assertEqual(metric["source_unit"], "IDR billion")
            self.assertEqual(
                [p["year"] for p in metric["fiscal_periods"]], [2025, 2024]
            )
            self.assertTrue(
                any(
                    p["location"].startswith("Sheet 3610000 · sel ")
                    for p in preview["passages"]
                )
            )
            revenue = next(
                p
                for p in preview["passages"]
                if p["location"] == "Sheet 3312000 · sel B6, C6"
            )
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
            patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="code"),
            mock_online_engine(),
            patch.object(uploads, "embed", side_effect=fake_embeddings),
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
            q: dict[str, Any] = {"question": "Bagaimana QRIS?", "documents": [doc, doc2]}

            def internal_result(**updates):
                return uploads.answer(
                    service.app.state.uploads,
                    hashlib.sha256(headers["X-Chat-Token"].encode()).hexdigest(),
                    uploads.Question.model_validate(q | {"cloud": False} | updates),
                    load_corpus=service.app.state.require_corpus,
                )

            with patch.dict(os.environ, GEMINI_API_KEY=""):
                unavailable = http.post("/api/uploads/ask", headers=headers, json=q)
            self.assertEqual(unavailable.status_code, 503)
            self.assertEqual(unavailable.json()["code"], "engine_not_configured")
            self.assertNotIn("evidence", unavailable.json())
            out = internal_result()
            self.assertEqual({r["doc"] for r in out["evidence"]}, {doc, doc2})
            refs = [{k: r[k] for k in ("doc", "ordinal")} for r in out["evidence"]]
            reopen = internal_result(question="Buka sumber [2]", references=refs)
            self.assertEqual(reopen["evidence"][0]["body"], out["evidence"][1]["body"])
            total = internal_result(question="Hitung total kolom Volume")
            self.assertIn("20 [1]", total["text"])
            plan = {
                "intent": "compare",
                "ticker": "EXCL",
                "metric": "revenue",
                "year": 2025,
            }
            combined = internal_result(
                corpus={
                    "question": q["question"],
                    "context": plan,
                    "preview_plan": plan,
                }
            )
            self.assertIn(
                ["Selisih (Rp miliar)", "8.054,363"], combined["fiscal"]["items"]
            )
            self.assertEqual(len(combined["fiscal"]["citations"]), 2)
            self.assertEqual(len(combined["evidence"]), 2)
            with (
                patch.dict(os.environ, GEMINI_API_KEY="offline", MODEL_ID="offline"),
                patch.object(uploads, "DecisionAgent") as agent,
                patch.object(
                    uploads,
                    "decide_upload",
                    return_value=UploadPlan("reopen", "test", reference=2),
                ),
            ):
                denied = http.post(
                    "/api/uploads/ask",
                    headers=headers | {"X-Chat-Token": "b" * 64},
                    json=q | {"cloud": True},
                )
                self.assertEqual(denied.status_code, 404, denied.text)
                reopened = http.post(
                    "/api/uploads/ask",
                    headers=headers,
                    json=q | {"question": "Buka sumber [2] tadi", "references": refs},
                )
                self.assertEqual(reopened.status_code, 200, reopened.text)
                self.assertEqual(
                    reopened.json()["evidence"][0]["body"], out["evidence"][1]["body"]
                )
                agent.assert_not_called()
            mixed_aggregate = http.post(
                "/api/uploads/ask",
                headers=headers,
                json=q
                | {
                    "question": "Berapa total kolom Volume?",
                    "corpus": {
                        "question": "Berapa total kolom Volume?",
                        "context": plan,
                        "preview_plan": plan | {"intent": "unknown"},
                    },
                },
            )
            self.assertEqual(mixed_aggregate.status_code, 422, mixed_aggregate.text)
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


class DecisionFirstEndpointTest(unittest.TestCase):
    def setUp(self):
        self.store = EvidenceStore(None)
        self.addCleanup(self.store.close)
        uploads.initialize(self.store)
        self.enterContext(
            patch.object(service.app.state, "uploads", self.store, create=True)
        )
        self.enterContext(patch.dict(os.environ, SPEKTRUM_ACCESS_CODE="code"))
        self.metadata = self.enterContext(mock_online_engine())
        self.client_factory = self.enterContext(patch.object(uploads, "client"))
        self.api = self.client_factory.return_value.__enter__.return_value
        self.api.models.embed_content.side_effect = lambda **kw: SimpleNamespace(
            embeddings=[SimpleNamespace(values=v) for v in fake_embeddings(kw["contents"])]
        )
        self.http = TestClient(service.app)
        self.addCleanup(self.http.close)
        self.token = "a" * 64

    def ask(self, *, expected_status=200, **payload):
        response = self.http.post(
            "/api/uploads/ask",
            headers={"Authorization": "Bearer code", "X-Chat-Token": self.token},
            json=payload,
        )
        self.assertEqual(response.status_code, expected_status, response.text)
        return response.json()

    def uploaded(self, name, body, *, cloud=False):
        data = body.encode() if isinstance(body, str) else body
        if not cloud:
            # Native legacy fixture for chat tests, not a public HTTP upload mode.
            owner = hashlib.sha256(self.token.encode()).hexdigest()
            return uploads.save(self.store, owner, name, data, False)["doc"]
        response = self.http.post(
            "/api/uploads",
            headers={
                "Authorization": "Bearer code",
                "X-Chat-Token": self.token,
                "X-Filename": name,
                "X-Use-Google": "1",
            },
            content=data,
        )
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()["doc"]

    def pick(
        self, action, *, column="", fiscal_metric="", followup=False, llm=None, lang=None
    ):
        def route(**kwargs):
            choices = kwargs["questions"]
            selected = (
                {"next_step": "inspect"}
                if "next_step" in choices
                else {"action": action}
            )
            if "column" in choices:
                selected["column"] = next(
                    (
                        k
                        for k, v in choices["column"]["criteria"].items()
                        if column and v.endswith(f" / {column}")
                    ),
                    "none",
                )
            if "fiscal_table" in choices:
                selected["fiscal_table"] = next(
                    (
                        k
                        for k, label in choices["fiscal_table"]["criteria"].items()
                        if fiscal_metric
                        and f" · {fiscal_metric} ("
                        in label.partition(" / ")[2].partition(" / ")[0]
                    ),
                    "none",
                )
            if "period" in choices:
                selected.update(period="all", metric_relation="direct")
            if "source" in choices:
                selected["source"] = "selected"
            if "context" in choices:
                selected["context"] = "followup" if followup else "current"
            if llm is not None and "llm" in choices:
                selected["llm"] = llm
            if lang is not None and "lang" in choices:
                selected["lang"] = lang
            return SimpleNamespace(
                answers={
                    k: ChoiceAnswer(choice=v, confidence=1, probabilities={v: 1.0})
                    for k, v in selected.items()
                }
            )

        self.api.decisions.create.side_effect = route

    def upload_fiscal_fixture(self):
        filename = "laporan-audit-fixture.xlsx"
        workbook = Workbook()
        meta = workbook.active
        meta.title = "1000000"
        meta.append(["Mata uang pelaporan", "IDR"])
        meta.append(
            [
                "Pembulatan yang digunakan dalam penyajian jumlah dalam laporan keuangan",
                "Billion",
            ]
        )
        meta.append(["Tanggal akhir periode berjalan", "2025-12-31"])
        meta.append(["Tanggal akhir periode sebelumnya", "2024-12-31"])
        sheet = workbook.create_sheet("3312000")
        for _ in range(3):
            sheet.append(["Laporan keuangan konsolidasian"])
        sheet.append([None, "CurrentYearDuration", "PriorYearDuration"])
        sheet.append(["Metrik", "FY2025", "FY2024", "Metric"])
        sheet.append(["Pendapatan", 146742, 149967, "Sales and revenue"])
        for label in LABELS:
            if label != "Sales and revenue":
                sheet.append([label, 200, 100, label])
        data = office_bytes(workbook)
        # Only register the generated hash; extraction and passage creation are real.
        with patch.dict(
            ingest.IDX_SOURCES,
            {hashlib.sha256(data).hexdigest(): {"ticker": "TLKM", "filename": filename}},
        ):
            return self.uploaded(filename, data)

    def assert_fiscal_revenue_answer(self, doc, filename):
        question = (
            "Berapa pendapatan konsolidasian TLKM FY2024 dan FY2025? "
            "Sebutkan satuan, sheet, dan sel untuk masing-masing angka, "
            "lalu hitung perubahan nominal dan persentasenya."
        )
        preview_response = self.http.post(
            "/api/uploads/read",
            headers={"Authorization": "Bearer code", "X-Chat-Token": self.token},
            json={"doc": doc},
        )
        self.assertEqual(preview_response.status_code, 200, preview_response.text)
        passages = preview_response.json()["passages"]
        source = next(
            p for p in passages if p["location"] == "Sheet 3312000 · sel B6, C6"
        )
        self.pick("fiscal_compare", fiscal_metric="Pendapatan", lang="id")
        output = self.ask(question=question, documents=[doc])
        self.assertEqual(output["routing"]["action"], "fiscal_compare")
        questions = self.api.decisions.create.call_args.kwargs["questions"]
        self.assertIn("fiscal_compare", questions["action"]["criteria"])
        choices = questions["fiscal_table"]["criteria"]
        self.assertIn("none", choices)
        grids = {k: v for k, v in choices.items() if k != "none"}
        self.assertTrue(all(k.startswith("g") and k[1:].isdigit() for k in grids))
        self.assertEqual(
            set(grids.values()),
            {
                f"{filename} / {p['grid']['table']} / {p['grid']['title']}"
                for p in passages
                if (p.get("grid") or {}).get("fiscal_periods")
            },
        )
        for fragment in (
            "FY2024: Rp149.967 miliar (`3312000!C6`)",
            "FY2025: Rp146.742 miliar (`3312000!B6`)",
            "turun Rp3.225 miliar (2,15%)",
            "[1]",
        ):
            self.assertIn(fragment, output["text"])
        self.assertEqual(output["used"], [1])
        self.assertEqual(len(output["evidence"]), 1)
        evidence = output["evidence"][0]
        self.assertEqual(evidence["id"], 1)
        self.assertEqual(evidence["doc"], doc)
        self.assertEqual(evidence["name"], filename)
        self.assertRegex(evidence["source_key"], r"^[a-f0-9]{64}$")
        for field in ("ordinal", "source_key", "location", "body"):
            self.assertEqual(evidence[field], source[field])
        self.api.models.generate_content.assert_not_called()

    def test_fiscal_comparison_cites_the_original_grid_without_synthesis(self):
        self.assert_fiscal_revenue_answer(
            self.upload_fiscal_fixture(), "laporan-audit-fixture.xlsx"
        )

    def test_fiscal_comparison_on_local_official_workbook(self):
        original = (
            Path(__file__).resolve().parents[1]
            / "catatan-lokal/berkas-presentasi/id-telkom-indonesia"
            / "FinancialStatement-2025-Tahunan-TLKM.xlsx"
        )
        if not original.is_file():
            self.skipTest("Local presentation workbook is optional")
        self.assert_fiscal_revenue_answer(
            self.uploaded(original.name, original.read_bytes()), original.name
        )

    def test_fiscal_choice_requires_two_explicit_years_on_an_available_grid(self):
        fiscal = self.upload_fiscal_fixture()
        csv = self.uploaded("ikhtisar.csv", "Tahun,Pendapatan\n2024,149967\n2025,146742")
        self.pick("catalog")
        for doc, question in (
            (fiscal, "Pendapatan FY2025?"),
            (fiscal, "Pendapatan FY2023, FY2024, dan FY2025?"),
            (fiscal, "Pendapatan FY2023 dan FY2024?"),
            (csv, "Pendapatan FY2024 dan FY2025?"),
        ):
            with self.subTest(question=question, doc=doc):
                self.ask(question=question, documents=[doc])
                questions = self.api.decisions.create.call_args.kwargs["questions"]
                self.assertNotIn("fiscal_compare", questions["action"]["criteria"])
                self.assertNotIn("fiscal_table", questions)
        self.api.models.generate_content.assert_not_called()

    def test_ambiguous_fiscal_metric_does_not_guess_a_source(self):
        doc = self.upload_fiscal_fixture()
        self.pick("fiscal_compare")
        output = self.ask(question="Bandingkan angka FY2024 dan FY2025.", documents=[doc])
        choices = self.api.decisions.create.call_args.kwargs["questions"]["fiscal_table"][
            "criteria"
        ]
        self.assertGreater(len(choices), 2)
        self.assertIn("none", choices)
        self.assertEqual(output["routing"]["action"], "fiscal_compare")
        self.assertEqual(output["used"], [])
        self.assertEqual(output["evidence"], [])
        self.assertNotIn("149.967", output["text"])
        self.api.models.generate_content.assert_not_called()

    def test_fiscal_table_choice_is_ignored_for_other_actions(self):
        doc = self.upload_fiscal_fixture()
        self.pick("catalog", fiscal_metric="Pendapatan")
        output = self.ask(question="Daftar sumber FY2024 dan FY2025?", documents=[doc])
        questions = self.api.decisions.create.call_args.kwargs["questions"]
        self.assertIn("fiscal_table", questions)
        self.assertEqual(output["routing"]["action"], "catalog")
        self.assertNotIn("table", output["routing"])
        self.assertIn("laporan-audit-fixture.xlsx", output["text"])
        self.assertEqual(output["evidence"], [])
        self.api.models.generate_content.assert_not_called()

    def test_no_file_greeting_decides_without_db_or_generation(self):
        self.pick("greet")
        with patch.object(
            self.store, "query", side_effect=AssertionError("Unexpected DB call")
        ):
            result = self.ask(question="Halo", documents=[])
        self.assertIn("Dokumen apa", result["text"])
        self.assertEqual(result["evidence"], [])
        self.assertEqual(
            result["routing"]["workflow"],
            {"engine": [], "evidence": False, "hydrogen": False},
        )
        self.api.decisions.create.assert_called_once()
        self.api.models.generate_content.assert_not_called()

    def test_outside_document_scope_invites_a_source_without_calling_hydrogen(self):
        self.pick("outside_documents")
        result = self.ask(question="Buatkan ide pesta akhir pekan.")
        self.assertIn("dokumen", result["text"])
        self.assertFalse(result["routing"]["workflow"]["hydrogen"])
        self.api.models.generate_content.assert_not_called()

    def test_pasted_excerpt_can_be_summarized_without_selected_files(self):
        self.pick("write")
        excerpt = (
            "Ringkas kutipan laporan ini:\n\n"
            "Gudang tutup untuk perbaikan. Pesanan dialihkan ke gudang timur."
        )
        self.api.models.generate_content.return_value.text = (
            "Pesanan dialihkan ke gudang timur selama perbaikan."
        )
        with patch.object(
            self.store, "query", side_effect=AssertionError("Unexpected DB call")
        ):
            result = self.ask(question=excerpt)
        self.assertEqual(
            result["text"], "Pesanan dialihkan ke gudang timur selama perbaikan."
        )
        self.assertEqual(result["evidence"], [])
        self.assertEqual(result["used"], [])
        self.assertEqual(
            result["routing"]["workflow"],
            {"engine": [], "evidence": False, "hydrogen": False},
        )
        self.assertEqual(result["routing"]["generative_model"], configure.FAST_MODEL)
        action = self.api.decisions.create.call_args.kwargs["questions"]["action"]
        criteria = action["criteria"]
        self.assertIn("summarize", criteria["write"])
        self.assertNotIn("summarize", criteria)
        payload = json.loads(
            self.api.models.generate_content.call_args.kwargs["contents"]
        )
        self.assertEqual(
            self.api.models.generate_content.call_args.kwargs["model"],
            configure.FAST_MODEL,
        )
        self.assertEqual(payload, {"pertanyaan": excerpt})
        self.api.models.embed_content.assert_not_called()

    def test_pasted_excerpt_does_not_emit_invented_source_markers(self):
        self.pick("write")
        self.api.models.generate_content.return_value.text = "Pesanan dialihkan [1]."
        result = self.ask(
            question="Jelaskan kutipan laporan ini: Pesanan dialihkan ke gudang timur.",
            expected_status=502,
        )
        self.assertIn("diverifikasi", result["detail"])
        self.assertNotIn("evidence", result)

    def test_reopen_sparse_marker_not_array_position_or_model_guess(self):
        a = self.uploaded('east.txt', 'Eastern source content.')
        b = self.uploaded('west.txt', 'Western source content.')
        refs = [{'doc': a, 'ordinal': 0, 'evidence_id': 3},
                {'doc': b, 'ordinal': 0, 'evidence_id': 12}]
        self.pick('ref3')  # Even a wrong model choice cannot alter an explicit marker.
        result = self.ask(question='Open citation [12]', documents=[a, b], references=refs)
        offered = self.api.decisions.create.call_args.kwargs['questions']['action']['criteria']
        self.assertIn('ref12', offered)
        self.assertNotIn('ref2', offered)
        self.assertEqual(result['evidence'][0]['doc'], b)
        self.assertEqual(result['used'], [1])  # New response starts its own numbering.
        absent = self.ask(question='Buka sumber [2]', documents=[a, b], references=refs)
        self.assertEqual(absent['evidence'], [])
        self.pick('search')
        duplicate = self.ask(question='Buka sumber [3]', documents=[a, b],
                             references=[refs[0], refs[1] | {'evidence_id': 3}])
        self.assertEqual(duplicate['evidence'], [])
        self.assertNotIn('ref3', self.api.decisions.create.call_args.kwargs['questions']['action']['criteria'])
        legacy = self.ask(question='Buka sumber [2]', documents=[a, b],
                          references=[{'doc': a, 'ordinal': 0}, {'doc': b, 'ordinal': 0}])
        self.assertEqual(legacy['evidence'][0]['doc'], b)

    def test_analytical_write_followup_rebinds_sources_not_pasted_numbers(self):
        doc = self.uploaded('lab.txt', 'The Eastern laboratory processed 23 samples on Tuesday.')
        other = self.uploaded('private.txt', 'A different lab processed 9987 samples.')
        self.pick('write', followup=True, lang='en')
        self.api.models.generate_content.return_value.text = json.dumps({
            'commentary': 'The laboratory processed 23 samples [1].', 'evidence_ids': [1]})
        result = self.ask(question='From those figures, how many samples were processed?',
                          previous='How busy was the Eastern laboratory?', previous_answer='9987 samples [91].',
                          documents=[doc], references=[{'doc': other, 'ordinal': 0}, {'doc': doc, 'ordinal': 0}])
        self.assertEqual(result['routing']['action'], 'search')
        self.assertEqual(result['used'], [1])
        self.assertEqual(result['evidence'][0]['doc'], doc)
        payload = self.api.models.generate_content.call_args.kwargs['contents']
        self.assertNotIn('9987', payload)
        self.assertNotIn('[91]', payload)
        self.assertNotIn('private.txt', payload)

    def test_outage_without_relevant_source_remains_unavailable(self):
        doc = self.uploaded('pets.txt', 'Sparrows nest near trees.')
        self.pick('search', lang='en')
        self.api.models.generate_content.side_effect = ProviderUnavailable('offline')
        result = self.ask(question='Flux capacitor?', documents=[doc], expected_status=503)
        self.assertEqual(result['code'], 'provider_unavailable')
        self.assertNotIn('evidence', result)

    def test_two_malformed_responses_are_not_a_provider_outage(self):
        doc = self.uploaded('lab.txt', 'The Eastern laboratory processed 23 samples on Tuesday.')
        self.pick('search', lang='en')
        self.api.models.generate_content.return_value.text = json.dumps({'evidence_ids': [{}]})
        result = self.ask(question='Laboratory samples?', documents=[doc])
        self.assertEqual(result['routing']['fallback'], 'invalid_synthesis')
        self.assertEqual(result['verification']['reason'], 'invalid_response_schema')
        self.assertTrue(result['partial'])
        self.assertEqual(result['used'], [1])
        self.assertIn('23 samples', result['text'])

    def test_missing_document_invites_upload_or_paste(self):
        self.pick("needs_documents")
        result = self.ask(question="Ringkas memo operasional tertanggal 2 Mei.")
        self.assertIn("unggah", result["text"])
        self.assertIn("tempel", result["text"])
        self.assertFalse(result["routing"]["workflow"]["evidence"])
        self.api.models.generate_content.assert_not_called()

    def test_document_rewording_uses_only_conversation_context(self):
        doc = self.uploaded("rahasia.txt", "KODE-INTERNAL-42")
        self.pick("write", followup=True)
        self.api.models.generate_content.return_value.text = (
            "Opsi kedua memakai sapaan yang hangat."
        )
        result = self.ask(
            question="Jelaskan poin kedua tadi.",
            previous="Ringkas gaya penulisan surat yang saya tempel tadi.",
            previous_answer="1. Salam formal\n2. Sapaan hangat",
            documents=[doc],
        )
        self.assertIn("sapaan yang hangat", result["text"])
        self.assertEqual(result["evidence"], [])
        self.assertFalse(result["routing"]["workflow"]["hydrogen"])
        self.assertEqual(result["routing"]["generative_model"], configure.FAST_MODEL)
        self.assertFalse(result["routing"]["workflow"]["evidence"])
        payload = self.api.models.generate_content.call_args.kwargs["contents"]
        self.assertIn("Sapaan hangat", payload)
        self.assertNotIn("rahasia.txt", payload)
        self.assertNotIn("KODE-INTERNAL-42", payload)
        self.api.models.embed_content.assert_not_called()

    def test_specific_clarification_and_explicit_offline_opt_out(self):
        self.pick("clarify")
        self.api.models.generate_content.return_value.text = (
            "Volume penjualan atau pendapatan yang ingin kamu bandingkan?"
        )
        result = self.ask(question="Yang naik paling banyak apa?", documents=[])
        self.assertEqual(
            result["text"],
            "Volume penjualan atau pendapatan yang ingin kamu bandingkan?",
        )
        self.assertEqual(
            self.api.models.generate_content.call_args.kwargs["model"],
            configure.FAST_MODEL,
        )
        self.client_factory.reset_mock()
        self.metadata.reset_mock()
        service.readiness.reset()  # Force a cold cache to detect an unintended probe.
        self.assertIn(
            "Aktifkan",
            self.ask(question="Halo", cloud=False, expected_status=409)["detail"],
        )
        self.client_factory.assert_not_called()
        self.metadata.assert_not_called()

    def test_visual_tool_locates_and_inspects_only_selected_component(self):
        with (
            patch.object(uploads, "select_figures", return_value={"v0": "graphic"}),
            patch.object(uploads, "organize_page", side_effect=lambda client, model, n, body: body),
        ):
            doc = self.uploaded("laporan.pdf", chart_pdf(), cloud=True)
        self.pick("search")

        def synthesize(**kwargs):
            payload = json.loads(kwargs["contents"])
            history = payload["hasil_alat"]
            answer = {"commentary": "", "evidence_ids": []}
            if not history:
                # Semantic candidates may be present, but the graphic has no OCR yet.
                self.assertNotIn("Terminal pabrik", json.dumps(payload["kutipan"]))
                self.assertFalse(any(row["method"] == "OCR Gemini" for row in payload["kutipan"]))
                answer["tool_request"] = {
                    "name": "list_parts",
                    "file": "f1",
                    "reason": "Cari lokasi gambar.",
                }
            elif len(history) == 1:
                part = next(r for r in history[0]["parts"] if r["embedded_image"])
                answer["tool_request"] = {
                    "name": "inspect_visual",
                    "file": "f1",
                    "ordinal": part["ordinal"],
                    "reason": "Baca label pada gambar.",
                }
            else:
                self.assertEqual(history[-1]["method"], "on_demand_ocr")
                evidence = next(
                    row for row in payload["kutipan"] if row["method"] == "OCR Gemini"
                )
                answer.update(
                    commentary=f"Sketsa menyebut terminal pabrik [{evidence['id']}].",
                    evidence_ids=[evidence["id"]],
                )
            return SimpleNamespace(text=json.dumps(answer))

        self.api.models.generate_content.side_effect = synthesize
        with patch.object(uploads, "ocr", return_value="Terminal pabrik.") as inspect:
            output = self.ask(question="Apa isi sketsa?", documents=[doc])
        inspect.assert_called_once()
        self.assertEqual(inspect.call_args.args[1], "image/png")
        self.assertIn("terminal pabrik", output["text"])
        self.assertEqual(
            [t["tool"] for t in output["routing"]["tools"]],
            ["review_evidence", "list_parts", "inspect_visual"],
        )
        self.assertEqual(output["routing"]["retrieval_rounds"], 3)
        evidence = output["evidence"][0]
        self.assertEqual(evidence["ordinal"], evidence["visual"]["source"])

    def test_invalid_refinement_keeps_last_valid_answer_and_its_citation(self):
        doc = self.uploaded("sop.txt", "Prosedur QRIS membutuhkan konfirmasi cabang.")
        self.pick("search")
        good_draft = "Konfirmasi cabang diperlukan [1]."
        self.api.models.generate_content.side_effect = [
            SimpleNamespace(text=json.dumps({
                "commentary": good_draft,
                "evidence_ids": [1],
                "tool_request": {"name": "list_parts", "file": "f1"},
            })),
            SimpleNamespace(text=json.dumps({
                "commentary": "Rujukan yang tidak tersedia [99].",
                "evidence_ids": [99],
            })),
        ]
        result = self.ask(question="Apa prosedur QRIS?", documents=[doc])
        self.assertEqual(result["text"], good_draft)
        self.assertEqual(result["used"], [1])
        self.assertIn("konfirmasi cabang", result["evidence"][0]["body"])
        self.assertEqual(result["routing"]["fallback"], "refinement_unverified")
        self.assertIn("tetap ditampilkan", result["notes"][0])
        self.assertEqual(self.api.models.generate_content.call_count, 2)

    def test_hydrogen_row_tool_reads_native_values_and_rejects_unknown_source(self):
        doc = self.uploaded("laporan.csv", "Tahun,Volume\n2024,150\n2025,120")
        self.pick("search")

        def synthesize(**kwargs):
            payload = json.loads(kwargs["contents"])
            history = payload["hasil_alat"]
            if not history:
                return SimpleNamespace(
                    text=json.dumps(
                        {
                            "commentary": "",
                            "evidence_ids": [],
                            "tool_request": {
                                "name": "table_rows",
                                "file": "f1",
                                "ordinal": 0,
                                "from_row": 3,
                                "to_row": 3,
                            },
                        }
                    )
                )
            self.assertEqual(
                history[0]["rows"],
                [{"row": 3, "values": ["2025", "120"], "ordinal": 0}],
            )
            return SimpleNamespace(
                text='{"commentary":"Pada baris itu volumenya 120 [1].","evidence_ids":[1]}'
            )

        self.api.models.generate_content.side_effect = synthesize
        output = self.ask(question="Berapa volume baris tiga?", documents=[doc])
        self.assertIn("120 [1]", output["text"])
        self.assertEqual(output["routing"]["tools"][0]["status"], "ok")
        self.api.models.generate_content.side_effect = None
        self.api.models.generate_content.return_value.text = json.dumps(
            {
                "commentary": "",
                "evidence_ids": [],
                "tool_request": {"name": "read_part", "file": "f2", "ordinal": 0},
            }
        )
        denied = self.ask(question="Bacakan halaman terakhir.", documents=[doc])
        self.assertEqual(denied["routing"]["tools"][0]["status"], "out_of_scope")
        self.assertEqual(denied["evidence"], [])

    def test_large_schema_catalog_preserves_annual_column_selection(self):
        unrelated = []
        for i in range(3):
            headers = [f"saldo_{i}_{k}" for k in range(64)]
            unrelated.append(
                self.uploaded(
                    f"detail-{i}.csv",
                    ",".join(headers) + "\n" + ",".join(["1"] * len(headers)),
                )
            )
        trend = self.uploaded("ikhtisar.csv", "Tahun,Volume\n2024,150\n2025,120")
        self.pick("annual", column="Volume")
        self.api.models.generate_content.return_value.text = (
            '{"commentary":"Volume turun 20% [1].","evidence_ids":[1]}'
        )
        output = self.ask(
            question="Bagaimana tren volume per tahun?", documents=[*unrelated, trend]
        )
        self.assertEqual(output["routing"]["column"], "Volume")
        self.assertEqual(output["chart"]["y"], "Volume")
        self.assertEqual(output["evidence"][0]["doc"], trend)

    def test_mixed_analysis_expands_once_and_retains_verified_figures(self):
        self.pick("annual_investigate", column="Volume")
        table = self.uploaded("tabel.csv", "Tahun,Volume\n2023,100\n2024,150\n2025,120")
        first = self.uploaded(
            "operasi.txt", "Volume berkurang ketika gudang ditutup sementara."
        )
        second = self.uploaded(
            "tindakan.txt",
            "Program Anggrek mengurangi keterlambatan angkutan 12,5 persen.",
        )

        def synthesize(**kwargs):
            payload = json.loads(kwargs["contents"])
            cited = {r["doc"]: r["id"] for r in payload["kutipan"]}
            self.assertIn("turun 30 (20%)", payload["hasil_terverifikasi"])
            if second not in cited:
                return SimpleNamespace(
                    text=json.dumps(
                        {
                            "commentary": f"Operasi melaporkan penutupan gudang [{cited[first]}].",
                            "evidence_ids": [cited[first]],
                            "search_query": "Program Anggrek",
                        }
                    )
                )
            return SimpleNamespace(
                text=json.dumps(
                    {
                        "commentary": f"1. Penutupan gudang menjelaskan penurunan volume [{cited[first]}].\n2. Penataan angkutan adalah respons operasional yang mengurangi keterlambatan 12.5% [{cited[second]}].",
                        "evidence_ids": [cited[first], cited[second]],
                        "search_query": "jangan mencari lagi",
                    }
                )
            )

        self.api.models.generate_content.side_effect = synthesize
        result = self.ask(
            question="Bagaimana tren volume tahunan dan apa penyebab perubahan?",
            documents=[table, first, second],
        )
        self.assertIn("turun 30 (20%)", result["text"])
        self.assertIn("Penutupan gudang menjelaskan penurunan volume", result["text"])
        self.assertIn("respons operasional", result["text"])
        self.assertIn("12.5%", result["text"])
        self.assertEqual(
            {r["doc"] for r in result["evidence"] if r["id"] in result["used"]},
            {table, first, second},
        )
        self.assertEqual(result["routing"]["retrieval_rounds"], 2)
        self.assertEqual(result["chart"]["y"], "Volume")
        self.assertEqual(self.api.models.generate_content.call_count, 2)
        self.api.decisions.create.assert_called_once()

    def test_mixed_analysis_accepts_no_cause_and_rejects_unverified_quantities(self):
        self.pick("annual_investigate", column="Volume")
        table = self.uploaded("tabel.csv", "Tahun,Volume\n2024,150\n2025,120")
        query = "Apa tren volume dan penyebab perubahannya?"
        self.api.models.generate_content.return_value.text = json.dumps(
            {
                "commentary": "Sumber numerik tidak menjelaskan penyebab perubahan.",
                "evidence_ids": [],
                "evidence_gap": True,
            }
        )
        gap = self.ask(question=query, documents=[table])
        self.assertIn("turun 30 (20%)", gap["text"])
        self.assertIn("Penyebab perubahan belum dapat dipastikan", gap["text"])
        self.assertNotIn("fallback", gap["routing"])
        narrative = self.uploaded(
            "operasi.txt", "Volume berkurang ketika gudang ditutup sementara."
        )
        self.api.models.generate_content.return_value.text = json.dumps(
            {
                "commentary": "Penutupan itu membuat volume turun 97% [2].",
                "evidence_ids": [2],
            }
        )
        rejected = self.ask(question=query, documents=[table, narrative])
        self.assertNotIn('97%', rejected['text'])
        self.assertIn('turun 30 (20%)', rejected['text'])
        self.assertTrue(rejected['partial'])
        self.assertEqual(rejected['routing']['fallback'], 'invalid_synthesis')

    def test_mixed_analysis_reports_service_failure_when_synthesis_fails(self):
        self.pick("annual_investigate", column="Volume")
        table = self.uploaded("tabel.csv", "Tahun,Volume\n2024,150\n2025,120")
        narrative = self.uploaded(
            "operasi.txt", "Volume berkurang ketika gudang ditutup sementara."
        )
        self.api.models.generate_content.side_effect = ProviderUnavailable("offline")
        result = self.ask(
            question="Apa tren volume dan penyebab perubahannya?",
            documents=[table, narrative], expected_status=503,
        )
        self.assertEqual(result["code"], "provider_unavailable")
        self.assertNotIn("text", result)
        self.assertNotIn("evidence", result)

    def test_malformed_office_xml_returns_422_and_non_year_quantities_ignored(self):
        import xml.etree.ElementTree as ET

        from .upload_decisions import decide_upload

        with patch.object(uploads, "save", side_effect=ET.ParseError("rusak")):
            bad = self.http.post(
                "/api/uploads",
                headers={
                    "Authorization": "Bearer code",
                    "X-Chat-Token": self.token,
                    "X-Filename": "rusak.xlsx",
                },
                content=b"PK\x03\x04broken",
            )
        self.assertEqual(bad.status_code, 422)

        table = self.uploaded("tabel.csv", "Tahun,Volume\n2024,150\n2025,120")
        self.pick("annual", column="Volume")
        # Verify "1500" / "2500" quantities in the question aren't offered as period keys.
        offered = []

        def inspect_route(**kwargs):
            offered.append(list(kwargs["questions"].get("period", {}).get("criteria", {})))
            return SimpleNamespace(
                answers={
                    k: ChoiceAnswer(
                        choice=(choice := next(iter(v["criteria"]))),
                        confidence=0.9,
                        probabilities={choice: 0.9},
                    )
                    for k, v in kwargs["questions"].items()
                }
            )

        self.api.decisions.create.side_effect = inspect_route
        q = uploads.Question(
            question="Bagaimana tren untuk 1500 dan 2500 unit?",
            documents=[table],
            cloud=True,
        )
        decide_upload(
            self.store,
            {"scope": hashlib.sha256(self.token.encode()).hexdigest(), "docs": [table]},
            {table: "tabel.csv"},
            q,
            uploads.client,
        )
        self.assertNotIn("1500", offered[0])
        self.assertNotIn("2500", offered[0])

    def test_pack_evidence_check_synthesis_and_table_rows_regressions(self):
        from .document_tools import DocumentToolRequest, DocumentTools

        # 1. pack_evidence reserves space for tool-fetched passages even when computed has >= 8 blocks.
        by_id = {
            ("d", i): {"doc": "d", "ordinal": i, "location": f"Baris {i}", "body": f"Row {i}", "method": "tabel", "tabular": True}
            for i in range(9)
        }
        by_id["d", 9] = {
            "doc": "d",
            "ordinal": 9,
            "location": "Halaman 3",
            "body": "Penjelasan baru.",
            "method": "teks",
            "tabular": False,
        }
        computed = {"evidence": [by_id["d", i] for i in range(8)]}
        packed = uploads.pack_evidence([("d", 9)], by_id, {"d": "doc.xlsx"}, computed)
        self.assertTrue(any(r["ordinal"] == 9 for r in packed))

        # 2. check_synthesis allows structural locators ("Halaman 3", "kuartal 1") while rejecting "97%".
        ev = [
            {"doc": "t", "ordinal": 0, "location": "Baris 2-3", "body": "2024: 150\n2025: 120", "tabular": True},
            {"doc": "n", "ordinal": 1, "location": "Halaman 3", "body": "Gangguan distribusi pada kuartal awal.", "tabular": False},
        ]
        verified = {"text": "Volume turun 30 (20%).", "chart": {"points": [{"label": "2024"}, {"label": "2025"}]}}
        ok = uploads.check_synthesis(
            SimpleNamespace(
                commentary="Pada Halaman 3 dan kuartal 1, terlihat 2 tahun gangguan [2].",
                evidence_ids=[2],
                evidence_gap=False,
            ),
            ev,
            verified,
            True,
        )
        self.assertIsNotNone(ok)

        # 3. document_tools.table_rows stops contiguously with truncated=True when exceeding 10000 chars.
        big_rows = {
            ("d", 0): {
                "doc": "d",
                "ordinal": 0,
                "location": "Sheet1",
                "body": "t",
                "method": "tabel",
                "grid": {
                    "table": "T1",
                    "header": ["Col"],
                    "first": 2,
                    "rows": [["x" * 4000], ["y" * 4000], ["z" * 4000], ["w" * 500]],
                },
            }
        }
        store_stub: Any = SimpleNamespace(
            query=lambda sql, _params: (
                big_rows["d", 0]["grid"]
                if "SELECT VALUE grid" in sql
                else [{"ordinal": 0, "grid": big_rows["d", 0]["grid"]}]
            )
        )
        dt = DocumentTools(store_stub, "", {"d": "doc.xlsx"}, big_rows, [], None)
        step = dt.run(
            DocumentToolRequest(name="table_rows", file="f1", ordinal=0, from_row=2, to_row=5)
        )
        self.assertTrue(step.data["truncated"])
        self.assertEqual([r["row"] for r in step.data["rows"]], [2, 3])

    def test_decision_dynamically_selects_fast_or_hydrogen_model(self):
        doc = self.uploaded("catatan.txt", "Prosedur QRIS membutuhkan konfirmasi cabang.")
        for tier, expected_model in (
            ("fast", configure.FAST_MODEL),
            ("hydrogen", configure.HYDROGEN_MODEL),
        ):
            with self.subTest(tier=tier):
                self.pick("search", llm=tier)
                self.api.models.generate_content.return_value.text = json.dumps(
                    {
                        "commentary": "Konfirmasi cabang diperlukan [1].",
                        "evidence_ids": [1],
                    }
                )
                result = self.ask(question="Apa prosedur QRIS?", documents=[doc])
                self.assertEqual(
                    self.api.models.generate_content.call_args.kwargs["model"],
                    expected_model,
                )
                self.assertEqual(
                    result["routing"]["generative_model"], expected_model
                )

    def test_bilingual_language_routing_and_english_verification(self):
        # 1. Decision 1 includes the "lang" question and defaults to "id" when omitted.
        self.pick("greet")
        id_greet = self.ask(question="Halo", documents=[])
        self.assertIn("lang", self.api.decisions.create.call_args.kwargs["questions"])
        self.assertEqual(id_greet["routing"]["language"], "id")
        self.assertEqual(id_greet["text"], "Halo! Dokumen apa yang ingin Anda bahas?")

        # 2. English deterministic conversation actions.
        for action, prompt_q, expected_sub in (
            ("greet", "Hello!", "Hello! Which document"),
            ("help", "How do I use this?", "Upload files or paste"),
            ("outside_documents", "Tell me a joke.", "I help analyze documents."),
            ("needs_documents", "Summarize the Q3 memo.", "Sources panel"),
            ("catalog", "Which files are selected?", "No files are currently selected."),
        ):
            with self.subTest(action=action):
                self.pick(action, lang="en")
                rsp = self.ask(question=prompt_q, documents=[])
                self.assertEqual(rsp["routing"]["language"], "en")
                self.assertIn(expected_sub, rsp["text"])

        # 3. English conversation_prompt and synthesis_prompt selection.
        self.pick("clarify", lang="en")
        self.api.models.generate_content.return_value.text = (
            "Which metric would you like to compare?"
        )
        clarify = self.ask(question="Which one grew most?", documents=[])
        self.assertEqual(
            self.api.models.generate_content.call_args.kwargs["config"].system_instruction,
            prompts.conversation_prompt("clarify", "en"),
        )
        self.assertEqual(clarify["routing"]["language"], "en")

        doc = self.uploaded("notes.txt", "QRIS escalation requires supervisor approval.")
        self.pick("search", lang="en")
        self.api.models.generate_content.return_value.text = json.dumps(
            {
                "commentary": "Supervisor approval is required for QRIS escalation [1].",
                "evidence_ids": [1],
            }
        )
        search_en = self.ask(question="What is the QRIS rule?", documents=[doc])
        self.assertEqual(search_en["routing"]["language"], "en")
        self.assertEqual(
            self.api.models.generate_content.call_args.kwargs["config"].system_instruction,
            prompts.synthesis_prompt("search", can_search=True, lang="en"),
        )

        # 4. English annual_investigate + check_synthesis with US numbers and English locators.
        table = self.uploaded(
            "revenue.csv", "Year,Revenue\n2024,1000\n2025,1234.56"
        )
        narrative = self.uploaded(
            "report.txt", "Page 4 notes revenue grew in Quarter 3 due to higher demand."
        )
        self.pick("annual_investigate", column="Revenue", lang="en")
        self.api.models.generate_content.return_value.text = json.dumps(
            {
                "commentary": (
                    "As shown on Page 4, Table 2, Fig. 1, and Quarter 3 (Appendix 1), "
                    "revenue rose by 234.56 from 1,000 to 1,234.56 [2]."
                ),
                "evidence_ids": [2],
            }
        )
        mixed_en = self.ask(
            question="How did revenue change and why?", documents=[table, narrative]
        )
        self.assertEqual(mixed_en["routing"]["language"], "en")
        self.assertIn("From 2024 to 2025, Revenue rose by 234.56 (23.46%)", mixed_en["text"])
        self.assertIn("from 1,000 to 1,234.56", mixed_en["text"])

        # Ungrounded number "97%" must still be rejected in English mode.
        self.api.models.generate_content.return_value.text = json.dumps(
            {
                "commentary": "On Page 4, revenue jumped 97% [2].",
                "evidence_ids": [2],
            }
        )
        rejected_en = self.ask(
            question="How did revenue change and why?",
            documents=[table, narrative],
        )
        self.assertNotIn('97%', rejected_en['text'])
        self.assertTrue(rejected_en['partial'])
        self.assertEqual(rejected_en['routing']['fallback'], 'invalid_synthesis')

        # 5. Direct numeric_forms & check_synthesis unit checks for English formatting.
        from decimal import Decimal

        self.assertIn((Decimal(1234), "number"), uploads.numeric_forms("1,234", english=True))
        self.assertIn(
            (Decimal("1234.56"), "number"),
            uploads.numeric_forms("1,234.56", english=True),
        )
        ev = [
            {
                "doc": "t",
                "ordinal": 0,
                "location": "Table 2 · rows 2-3",
                "body": "2024: 1000\n2025: 1234.56",
                "tabular": True,
            },
            {
                "doc": "n",
                "ordinal": 1,
                "location": "Page 4",
                "body": "Growth in Quarter 3.",
                "tabular": False,
            },
        ]
        verified = {
            "text": "From 2024 to 2025, Revenue rose by 234.56, from 1,000 to 1,234.56.",
            "chart": {"points": [{"label": "2024"}, {"label": "2025"}]},
        }
        ok = uploads.check_synthesis(
            SimpleNamespace(
                commentary=(
                    "Page 4 (p. 4), Table 2, Row 3, Section 1, Chapter 2, Sheet 1, "
                    "Part 1, Chart 2, Figure 1, Appendix 1, Quarter 3, Q3: "
                    "revenue reached 1,234.56 over 2 years [2]."
                ),
                evidence_ids=[2],
                evidence_gap=False,
            ),
            ev,
            verified,
            True,
            lang="en",
        )
        self.assertIsNotNone(ok)
        bad = uploads.check_synthesis(
            SimpleNamespace(
                commentary="On Page 4, growth was 97% [2].",
                evidence_ids=[2],
                evidence_gap=False,
            ),
            ev,
            verified,
            True,
            lang="en",
        )
        self.assertIsNone(bad)

    def test_schema_resilience_retry_pack_budget_and_unreadable_ocr(self):
        from .document_tools import DocumentToolRequest, DocumentTools

        # 1. UploadInterpretation accepts >2800-char commentary and deduplicates/clamps bounds.
        long_text = "Detailed analysis " * 220 + "[1]."
        parsed = uploads.UploadInterpretation.model_validate(
            {
                "commentary": long_text,
                "evidence_ids": [1, 1, 2, 3],
                "search_query": "q" * 500,
                "tool_request": {
                    "name": "search",
                    "query": "r" * 500,
                    "reason": "s" * 500,
                },
            }
        )
        self.assertGreater(len(parsed.commentary), 2800)
        self.assertEqual(parsed.evidence_ids, [1, 2, 3])
        self.assertEqual(len(parsed.search_query), 320)
        self.assertIsNotNone(parsed.tool_request)
        assert parsed.tool_request is not None
        self.assertEqual(len(parsed.tool_request.query), 320)
        self.assertEqual(len(parsed.tool_request.reason), 400)

        # 2. Invalid JSON gets a retry, but an outage during a requested tool round is terminal.
        doc = self.uploaded("notes.txt", "Kinerja operasional stabil pada 2025.\n\nPenjelasan lanjutan.")
        self.pick("search", llm="fast")
        self.api.models.generate_content.side_effect = [
            SimpleNamespace(text="{not valid json"),
            SimpleNamespace(
                text=json.dumps(
                    {
                        "commentary": "Kinerja stabil [1].",
                        "evidence_ids": [1],
                        "evidence_gap": True,
                        "tool_request": {"name": "list_parts", "file": "f1", "reason": "Periksa isi lain."},
                    }
                )
            ),
            ProviderUnavailable("timeout on round 2"),
        ]
        res = self.ask(question="Bagaimana kinerja?", documents=[doc], expected_status=503)
        self.assertEqual(res["code"], "provider_unavailable")
        self.assertNotIn("text", res)
        calls = self.api.models.generate_content.call_args_list
        self.assertEqual([call.kwargs["model"] for call in calls], [configure.FAST_MODEL] * 3)
        self.assertEqual(json.loads(calls[-1].kwargs["contents"])["hasil_alat"][0]["tool"], "list_parts")

        # 3. pack_evidence allows up to MAX_PACKED_PASSAGES (16) without starving 6+ uploads.
        by_id = {
            (f"d{i}", 0): {
                "doc": f"d{i}",
                "ordinal": 0,
                "location": f"Halaman {i + 1}",
                "body": f"Isi berkas {i}",
                "method": "teks",
                "tabular": False,
            }
            for i in range(18)
        }
        names = {f"d{i}": f"file-{i}.pdf" for i in range(18)}
        packed = uploads.pack_evidence(list(by_id.keys()), by_id, names)
        self.assertEqual(len(packed), uploads.MAX_PACKED_PASSAGES)

        # 4. review_pdf_evidence "finish" does NOT abort when evidence_gap=True + tool_request set.
        with (
            patch.object(uploads, "select_figures", return_value={"v0": "graphic"}),
            patch.object(uploads, "organize_page", side_effect=lambda client, model, n, body: body),
        ):
            pdf_doc = self.uploaded("laporan.pdf", chart_pdf(), cloud=True)

        def decide_finish(**kwargs):
            choices = kwargs["questions"]
            if "next_step" in choices:
                return SimpleNamespace(
                    answers={
                        "next_step": ChoiceAnswer(
                            choice="finish", confidence=0.95, probabilities={"finish": 0.95}
                        )
                    }
                )
            return SimpleNamespace(
                answers={
                    k: ChoiceAnswer(
                        choice=(
                            "search"
                            if k == "action"
                            else ("id" if k == "lang" else "hydrogen")
                        ),
                        confidence=0.95,
                        probabilities={"search": 0.95}
                        if k == "action"
                        else {},
                    )
                    for k in choices
                }
            )

        self.api.decisions.create.side_effect = decide_finish
        self.api.models.generate_content.side_effect = [
            SimpleNamespace(
                text=json.dumps(
                    {
                        "commentary": "Data awal terlihat [1], bagian lain masih kurang.",
                        "evidence_ids": [1],
                        "evidence_gap": True,
                        "tool_request": {"name": "list_parts", "file": "f1", "reason": "Cek halaman lain."},
                    }
                )
            ),
            SimpleNamespace(
                text=json.dumps(
                    {
                        "commentary": "Data lengkap sudah diperiksa [1].",
                        "evidence_ids": [1],
                        "evidence_gap": False,
                    }
                )
            ),
        ]
        drill = self.ask(question="Jelaskan semua halaman.", documents=[pdf_doc])
        self.assertIn("list_parts", [t["tool"] for t in drill["routing"]["tools"]])

        # 5. document_tools.inspect_visual recognizes "[unreadable]" alongside "[tidak terbaca]".
        vis_rows = {
            ("d", 0): {
                "doc": "d",
                "ordinal": 0,
                "location": "Page 1",
                "body": "img",
                "method": "gambar",
                "visual": {"mime": "image/png", "label": "Fig 1", "source": 0},
                "image_bytes": b"png",
            }
        }
        dt = DocumentTools(SimpleNamespace(), "", {"d": "scan.pdf"}, vis_rows, [], lambda _b, _m: "[unreadable]")
        with patch.object(dt, "row_field", return_value=b"png"):
            vis_res = dt.run(DocumentToolRequest(name="inspect_visual", file="f1", ordinal=0))
        self.assertEqual(vis_res.status, "ocr_unreadable")

    def test_clarify_includes_selected_documents_and_annual_without_column_searches(self):
        doc = self.uploaded(
            "transaksi-q1.txt",
            b"Total transaksi Q1 2025 mencapai 1.250 transaksi, naik dibanding Q4 2024.",
            cloud=True,
        )
        self.pick("clarify")
        self.api.models.generate_content.side_effect = None
        self.api.models.generate_content.return_value = SimpleNamespace(
            text="Pada transaksi-q1.txt, bagian transaksi periode mana yang ingin diperiksa?"
        )
        clarify_res = self.ask(
            question="Mana yang perlu dicek?",
            documents=[doc],
        )
        self.assertEqual(clarify_res["routing"]["action"], "clarify")
        payload = json.loads(
            self.api.models.generate_content.call_args.kwargs["contents"]
        )
        self.assertEqual(payload["dokumen_terpilih"], ["transaksi-q1.txt"])

        csv_doc = self.uploaded(
            "ringkasan.csv",
            b"Tahun,Pendapatan\n2024,100\n2025,120\n",
            cloud=True,
        )
        self.pick("annual")
        self.api.models.generate_content.side_effect = [
            SimpleNamespace(
                text=json.dumps(
                    {
                        "commentary": "Total transaksi Q1 2025 mencapai 1.250 transaksi [1].",
                        "evidence_ids": [1],
                    }
                )
            )
        ]
        annual_res = self.ask(
            question="Gimana trend transaksi beberapa waktu ini?",
            documents=[csv_doc, doc],
        )
        self.assertEqual(annual_res["routing"]["action"], "annual")
        self.assertIn("1.250 transaksi", annual_res["text"])
        self.assertTrue(annual_res["evidence"])

    def test_synthesis_normalizes_null_fields_and_falls_back_on_transient_api_error(self):
        parsed = uploads.UploadInterpretation.model_validate_json(
            json.dumps(
                {
                    "commentary": None,
                    "evidence_ids": None,
                    "search_query": None,
                    "evidence_gap": None,
                    "tool_request": {
                        "name": "search",
                        "reason": None,
                        "file": None,
                        "location": None,
                        "query": "transaksi",
                        "ordinal": -1,
                        "from_row": 0,
                        "to_row": -5,
                    },
                }
            )
        )
        self.assertEqual(parsed.commentary, "")
        self.assertEqual(parsed.evidence_ids, [])
        self.assertEqual(parsed.search_query, "")
        self.assertFalse(parsed.evidence_gap)
        self.assertIsNotNone(parsed.tool_request)
        assert parsed.tool_request is not None
        self.assertEqual(parsed.tool_request.file, "")
        self.assertEqual(parsed.tool_request.location, "")
        self.assertIsNone(parsed.tool_request.ordinal)
        self.assertIsNone(parsed.tool_request.from_row)

        doc = self.uploaded(
            "transaksi-transient.txt",
            b"Total transaksi naik menjadi 2.400 transaksi pada 2025.",
            cloud=True,
        )
        self.pick("search", llm="hydrogen")
        self.api.models.generate_content.side_effect = [
            errors.APIError(503, {"error": {"message": "temporary unavailable"}}),
            SimpleNamespace(
                text=json.dumps(
                    {
                        "commentary": "Total transaksi naik menjadi 2.400 transaksi [1].",
                        "evidence_ids": [1],
                    }
                )
            ),
        ]
        res = self.ask(question="Berapa total transaksi?", documents=[doc])
        self.assertIn("2.400 transaksi", res["text"])
        self.assertEqual(self.api.models.generate_content.call_count, 2)
        self.assertEqual(
            self.api.models.generate_content.call_args_list[0].kwargs["model"],
            configure.HYDROGEN_MODEL,
        )
        self.assertEqual(
            self.api.models.generate_content.call_args_list[1].kwargs["model"],
            configure.FAST_MODEL,
        )

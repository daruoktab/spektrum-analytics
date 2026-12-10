"""Metadata verification over synthetic, scope-separated uploads."""

import io
import unittest
from concurrent.futures import ThreadPoolExecutor
from threading import Event
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import HTTPException
from openpyxl import Workbook

from . import uploads
from .document_tools import DocumentToolRequest, DocumentTools, ToolResult
from .store import EvidenceStore
from .upload_decisions import UploadPlan


def workbook_bytes(fields):
    book = Workbook()
    sheet = book.active
    sheet.title = "Filing details"
    sheet.append(["Report information"])
    for label, value in fields:
        sheet.append([label, value])
    stream = io.BytesIO()
    book.save(stream)
    return stream.getvalue()


class MetadataRetrievalTest(unittest.TestCase):
    def setUp(self):
        self.store = EvidenceStore(None)
        self.addCleanup(self.store.close)
        uploads.initialize(self.store)
        self.cash = self.save("prior.txt", b"Cash flow bridge: Opening cash was 98765. Closing cash was 123456.")
        self.cover_bytes = workbook_bytes([
            ("Company name", "Blue Alder Co"),
            ("Reporting currency", "EUR"),
            ("Presentation units", "Thousands"),
            ("Current period end date", "2026-09-30"),
            ("Prior period end date", "2025-09-30"),
            ("Document status", "Approved"),
        ])
        self.cover = self.save("cover.xlsx", self.cover_bytes)
        self.hidden = self.save("private.xlsx", workbook_bytes([("Reporting currency", "USD")]), owner="other")
        self.unselected = self.save("unselected.xlsx", workbook_bytes([("Reporting currency", "AUD")]))
        self.ref = uploads.Reference(doc=self.cash, ordinal=0, evidence_id=7)

    def save(self, name, data, *, owner="chat"):
        return uploads.save(self.store, owner, name, data, False)["doc"]

    def ask(self, question, *, lang="id", action="write", selected=None, previous=True):
        q = uploads.Question(
            question=question,
            documents=selected if selected is not None else [self.cash, self.cover],
            previous="Explain the cash reconciliation" if previous else "",
            previous_answer="Opening cash 98765 [7]; I did not look for metadata." if previous else "",
            references=[self.ref] if previous else [],
        )
        with (
            patch.object(uploads, "model_enabled", return_value=True),
            patch.object(uploads, "decide_upload", return_value=UploadPlan(
                action, "test", followup=previous, source=self.cash, reference=7, language=lang,
            )),
            patch.object(uploads, "ask_for_synthesis", side_effect=uploads.UnverifiedSynthesis("rejected")) as draft,
        ):
            result = uploads.answer(self.store, "chat", q)
            return result, draft.call_count

    def test_correction_checks_all_selected_sources_not_the_previous_citation(self):
        result, drafts = self.ask(
            "That cited the wrong passage. Recheck the company's name, reporting currency, presentation units, and both period-end dates.",
            lang="en", action="reopen",
        )
        self.assertEqual(drafts, 0)  # Native labels do not need an unverified model draft.
        self.assertEqual(result["routing"]["action"], "search")
        for value in ("Blue Alder Co", "EUR", "Thousands", "2026-09-30", "2025-09-30", "Filing details!B5", "Filing details!B6"):
            self.assertIn(value, result["text"])
        for value in ("Cash", "98765", "123456", "USD", "AUD", "Approved"):
            self.assertNotIn(value, result["text"])
        self.assertEqual({row["doc"] for row in result["evidence"]}, {self.cover})
        citation = result["evidence"][0]
        self.assertRegex(citation["source_key"], r"^[a-f0-9]{64}$")
        self.assertIn(f"[{citation['id']}]", result["text"])
        reopened = uploads.resolve_reference(self.store, "chat", uploads.Reference(
            doc=self.cover, ordinal=citation["ordinal"], source_key=citation["source_key"],
        ))
        self.assertEqual(reopened["body"], citation["body"])

    def test_field_retrieval_and_partial_wording_in_indonesian(self):
        euro_only = self.save("lembar.xlsx", workbook_bytes([("Mata uang laporan", "SGD")]))
        result, _ = self.ask(
            "Coba pastikan mata uang dan satuan penyajian yang tertulis. Jangan pakai hitungan lama.",
            selected=[self.cash, euro_only],
        )
        self.assertEqual(result["used"], [1])
        self.assertTrue(result["partial"])
        self.assertIn("SGD", result["text"])
        self.assertIn("bukan bahwa isian lain tidak ada", result["text"])
        self.assertNotIn("98765", result["text"])

    def test_unsearched_fields_are_not_reported_absent_after_rejected_draft(self):
        result, _ = self.ask("Mata uang pelaporan yang benar apa? Periksa lagi.", selected=[self.cash])
        self.assertEqual(result["used"], [])
        self.assertNotIn("98765", result["text"])
        self.assertNotIn("tidak tercantum", result["text"])
        self.assertEqual(result["evidence"], [])

    def test_nonfinancial_document_fields_can_be_verified(self):
        result, _ = self.ask("Please verify the document status from the selected records.", lang="en")
        self.assertIn("Approved", result["text"])
        self.assertNotIn("EUR", result["text"])

    def test_compound_question_keeps_non_metadata_evidence_in_search(self):
        runbook = self.save("runbook.txt", b"Reimbursement procedure: send the expense form to Accounting.")
        question = "What is the reimbursement procedure, and what is the reporting currency?"
        outcome, drafts = self.ask(
            question, lang="en", action="search", selected=[runbook, self.cover], previous=False,
        )
        self.assertGreater(drafts, 0)
        self.assertEqual({row["doc"] for row in outcome["evidence"]}, {runbook, self.cover})

    def test_independent_field_clause_stays_in_the_five_passage_budget(self):
        register = self.save('register.txt', ('The title register records who administers the consolidated statement. ' * 200).encode())
        cover = self.save('audited.xlsx', workbook_bytes([
            ('Audit firm', 'Silver Oak LLP'), ('Audit report date', '2026-10-21'),
            *((f'Miscellaneous note {i}', 'Filler without an audit finding. ' * 25) for i in range(30)),
        ]))
        request = uploads.Question(
            question=('The title register lists the consolidated statement. Who administers the statement, '
                      'and who is the auditor, and what is the audit report date in the workbook?'),
            documents=[register, cover],
        )

        def full_query_prefers_register(rows, names, clause, **kwargs):
            if clause == request.question:
                return [key for key in rows if key[0] == register]
            return match_passages(rows, names, clause, **kwargs)

        match_passages = uploads.match_passages
        find_header = uploads.UploadInterpretation(
            commentary='', evidence_ids=[], evidence_gap=True,
            tool_request=DocumentToolRequest(name='search', file='f1', query='register column headers'),
        )
        find_audit = uploads.UploadInterpretation(
            commentary='', evidence_ids=[], evidence_gap=True,
            tool_request=DocumentToolRequest(name='search', file='f2', query='audit details'),
        )
        draft = uploads.UploadInterpretation(commentary='See the register [1].', evidence_ids=[1])
        register_hits, audit_hits = [
            [(doc, row['ordinal']) for row in self.store.query(
                'SELECT ordinal FROM passage WHERE scope=$scope AND doc=$doc ORDER BY ordinal DESC LIMIT 5',
                {'scope': 'chat', 'doc': doc},
            )]
            for doc in (register, cover)
        ]
        self.assertEqual(len(audit_hits), 5)
        with (
            patch.object(uploads, 'model_enabled', return_value=True),
            patch.object(uploads, 'decide_upload', return_value=UploadPlan('search', 'test')),
            patch.object(uploads, 'match_passages', side_effect=full_query_prefers_register),
            patch.object(DocumentTools, 'run', side_effect=[
                ToolResult('ok', evidence=register_hits), ToolResult('ok', evidence=audit_hits),
            ]),
            patch.object(uploads, 'ask_for_synthesis', side_effect=[find_header, find_audit, draft]) as synthesize,
        ):
            uploads.answer(self.store, 'chat', request)
        self.assertEqual(synthesize.call_count, 3)
        for call in synthesize.call_args_list:
            evidence = call.args[2]
            self.assertEqual(len(evidence), 5)
            self.assertEqual({row['doc'] for row in evidence}, {register, cover})
            self.assertTrue(any('Silver Oak LLP' in row['body'] for row in evidence))
            self.assertTrue(any('2026-10-21' in row['body'] for row in evidence))
        final_keys = {(row['doc'], row['ordinal']) for row in evidence}
        self.assertIn(register_hits[0], final_keys)
        self.assertIn(audit_hits[0], final_keys)

    def test_cross_scope_selection_is_rejected(self):
        with self.assertRaises(HTTPException) as denied:
            self.ask("What is the reporting currency?", selected=[self.hidden, self.cover])
        self.assertEqual(denied.exception.status_code, 404)

    def test_previous_sheet_index_is_readable_but_cannot_ground_an_ask(self):
        self.store.query("UPDATE attachment SET extraction_version=3 WHERE scope='chat' AND doc=$doc", {"doc": self.cover})
        with self.assertRaises(HTTPException) as stale:
            self.ask("Which company issued it?", selected=[self.cover])
        self.assertEqual(stale.exception.status_code, 409)
        stored = self.store.query("SELECT original FROM ONLY type::record('attachment',['chat',$doc])", {"doc": self.cover})
        self.assertEqual(stored["original"], self.cover_bytes)
        self.assertEqual(self.save("cover.xlsx", self.cover_bytes), self.cover)
        result, _ = self.ask("What is the company name?", lang="en", selected=[self.cover])
        self.assertIn("Blue Alder Co", result["text"])

    def test_rejects_legacy_client_data_before_store_or_provider_calls(self):
        for payload in ({"unknown": "client payload"}, None):
            q = uploads.Question(question="Show findings", corpus=payload)
            with self.assertRaises(HTTPException) as denied:
                uploads.answer(None, "chat", q, require_agent=True)
            self.assertEqual(denied.exception.status_code, 422)

    def test_rejected_draft_only_falls_back_to_relevant_prose(self):
        report = self.save("memo.txt", b"Figures are presented in euros. The exchange policy was unchanged.")
        result, drafts = self.ask("Please verify the reporting currency.", lang="en", selected=[self.cash, report])
        self.assertEqual(drafts, 1)
        self.assertTrue(result["partial"])
        self.assertIn("presented in euros", result["text"])
        self.assertNotIn("98765", result["text"])
        self.assertEqual({row["doc"] for row in result["evidence"]}, {report})

    def test_concurrent_clear_invalidates_only_inflight_writes_in_its_scope(self):
        started, resume = Event(), Event()
        request = SimpleNamespace(app=SimpleNamespace(state=SimpleNamespace(uploads=self.store)))

        def waiting_embedding(texts):
            started.set()
            self.assertTrue(resume.wait(5))
            return [[0.01] * uploads.DIM for _ in texts]

        with ThreadPoolExecutor(max_workers=1) as pool, patch.object(uploads, "embed", side_effect=waiting_embedding):
            task = pool.submit(uploads.save, self.store, "chat", "pending.txt", b"Pending upload", True)
            try:
                self.assertTrue(started.wait(5))
                with patch.object(uploads, "scope", return_value="chat"):
                    self.assertEqual(uploads.clear(request), {"cleared": True})
            finally:
                resume.set()
            with self.assertRaises(HTTPException) as stale:
                task.result(timeout=5)
        self.assertEqual(stale.exception.status_code, 409)
        self.assertEqual(self.store.query("SELECT doc FROM attachment WHERE scope='chat'"), [])
        self.assertEqual(self.store.query("SELECT doc FROM attachment WHERE scope='other'"), [{"doc": self.hidden}])
        self.assertTrue(self.save("new.txt", b"New chat upload"))

    def test_document_tools_expands_search_to_selected_passages_only(self):
        docs = {self.cover: "cover.xlsx", self.cash: "prior.txt"}
        rows = self.store.query("SELECT doc,ordinal,location,body,method,metadata FROM passage")
        tools = DocumentTools(self.store, "chat", docs, {(r["doc"], r["ordinal"]): r for r in rows}, uploads.match_passages, None)
        found = tools.run(DocumentToolRequest(name="search", query="verify the currency"))
        self.assertEqual({doc for doc, _ in found.evidence}, {self.cover})
        forbidden = tools.run(DocumentToolRequest(name="read_part", file=self.hidden, ordinal=0))
        self.assertEqual(forbidden.status, "out_of_scope")
        self.assertIsNone(tools.row_field((self.hidden, 0), "grid"))

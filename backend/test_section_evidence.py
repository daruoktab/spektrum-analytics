"""Direct item retrieval and citation checks using synthetic, scoped uploads."""

import io
import unittest
from unittest.mock import patch

from docx import Document

from . import uploads
from .document_tools import DocumentToolRequest
from .section_evidence import section_target
from .store import EvidenceStore
from .upload_decisions import UploadPlan


class SectionEvidenceTest(unittest.TestCase):
    def setUp(self):
        self.store = EvidenceStore(None)
        self.addCleanup(self.store.close)
        uploads.initialize(self.store)
        self.report = self.save("policy.txt", ("Refunds close at noon under the policy. " * 250).encode())

    def save(self, name, data):
        return uploads.save(self.store, "chat", name, data, False)["doc"]

    def form(self, *, complete=True):
        doc = Document()
        doc.add_heading("Review period: 6 months")
        doc.add_heading("1. Do you support the proposed policy?", level=2)
        if complete:
            doc.add_heading("2. Would six months of notice affect your booking? Give examples.", level=2)
        data = io.BytesIO()
        doc.save(data)
        return self.save("review.docx" if complete else "short.docx", data.getvalue())

    def ask(self, form, drafts, action="compare_documents"):
        q = uploads.Question(
            question="When do refunds close under the policy? Does the six-month question require a refund?",
            documents=[self.report, form],
        )

        def biased_rank(rows, names, query, **kwargs):
            # Simulate a whole-query ranker dominated by the policy and the wrong sibling.
            if query == "refund policy":
                return [key for key in reversed(rows) if key[0] == self.report]
            return [
                key for key, row in rows.items() if row["body"].startswith("1.")
            ] + [key for key in rows if key[0] == self.report]

        with (
            patch.object(uploads, "model_enabled", return_value=True),
            patch.object(uploads, "decide_upload", return_value=UploadPlan(action, "test", language="en")),
            patch.object(uploads, "match_passages", side_effect=biased_rank),
            patch.object(uploads, "ask_for_synthesis", side_effect=drafts) as synthesize,
        ):
            result = uploads.answer(self.store, "chat", q)
        return result, [call.args[2] for call in synthesize.call_args_list]

    def test_direct_question_survives_tool_repacking_within_budget(self):
        form = self.form()
        more = uploads.UploadInterpretation(
            commentary="", evidence_ids=[], evidence_gap=True,
            tool_request=DocumentToolRequest(name="search", query="refund policy"),
        )
        final = uploads.UploadInterpretation(
            commentary="The form asks about bookings [1]. Refunds close at noon [2].", evidence_ids=[1, 2]
        )
        result, rounds = self.ask(form, [more, final])
        self.assertEqual([len(rows) for rows in rounds], [5, 5])
        for rows in rounds:
            self.assertTrue(rows[0]["body"].startswith("2. Would six months"))
            self.assertEqual(rows[1]["doc"], self.report)
        self.assertEqual(result["used"], [1, 2])
        self.assertFalse(result.get("partial"))
        self.assertTrue(result["evidence"][0]["source_key"])

    def test_unused_id_cannot_validate_a_wrong_sibling_citation(self):
        form = self.form()
        wrong = uploads.UploadInterpretation(
            commentary="Only the first question was found [2]. Refunds close at noon [3].",
            evidence_ids=[1, 2, 3],
        )
        result, rounds = self.ask(form, [wrong], "search")
        self.assertEqual(len(rounds), 1)
        self.assertTrue(rounds[0][1]["body"].startswith("1. Do you"))
        self.assertTrue(result["partial"])
        self.assertNotIn("Only the first", result["text"])
        self.assertIn("six months of notice", result["text"])
        self.assertIn("Refunds close at noon", result["text"])
        self.assertEqual(result["used"], [1, 3])

    def test_unselected_direct_question_is_not_used_to_fill_a_gap(self):
        self.form()
        wrong = uploads.UploadInterpretation(
            commentary="The form mandates refunds [1]. Refunds close at noon [2].", evidence_ids=[1, 2]
        )
        result, rounds = self.ask(self.form(complete=False), [wrong])
        self.assertEqual(len(rounds), 1)
        self.assertTrue(result["partial"])
        self.assertIn("could not verify", result["text"])
        self.assertNotIn("mandates refunds", result["text"])
        self.assertNotIn("six months of notice", result["text"])
        self.assertIn("Refunds close at noon", result["text"])
        self.assertEqual(result["used"], [2])

    def test_specific_qualifiers_and_ordinary_queries(self):
        target = section_target("What does the six-week question say?")
        self.assertTrue(target.matches({"body": "2. Was 6 weeks enough?"}))
        self.assertFalse(target.matches({"body": "6 weeks\n1. Was the policy effective?"}))
        self.assertFalse(target.matches({"body": "Was 16 weeks enough?"}))
        self.assertTrue(section_target("Apa isi pertanyaan nomor 3?").matches({"body": "3. Setuju?"}))
        section = section_target("Read Section 4.")
        self.assertFalse(section.matches({"body": "Section 4.1\nOther terms."}))
        self.assertTrue(section.matches({"body": "Section 4\nTerms apply."}))
        named = section_target('What does the "Limitation of liability" section say?')
        self.assertFalse(named.matches({"body": "Limitation of liability"}))
        self.assertTrue(named.matches({"body": "Liability is capped.", "location": "Limitation of liability"}))
        for query in ("What is the six-month total?", "Summarize the questions.", "Compare section 1 and section 2."):
            self.assertIsNone(section_target(query))

"""Rank ordinary answers globally while retaining coverage for comparisons."""

import unittest
from unittest.mock import patch

from . import uploads
from .document_tools import DocumentToolRequest
from .store import EvidenceStore
from .upload_decisions import UploadPlan


class UploadSearchBudgetTest(unittest.TestCase):
    def setUp(self):
        self.store = EvidenceStore(None)
        self.addCleanup(self.store.close)
        uploads.initialize(self.store)
        detailed = "Prosedur reset terminal jaringan dijalankan oleh operator. " * 220
        self.main = self.save("prosedur.txt", detailed)
        self.supplements = [
            self.save(f"catatan-{index}.txt", f"Catatan jaringan cabang {index}.")
            for index in range(4)
        ]
        self.recovery = self.save("cadangan.txt", "Jalur cadangan Tirtaya tersedia bagi tim pemulihan jaringan.")
        self.documents = [self.main, *self.supplements, self.recovery]

    def save(self, name, text):
        return uploads.save(self.store, "chat", name, text.encode(), False)["doc"]

    def ask(self, question, *, action="search", drafts=None, documents=None):
        request = uploads.Question(
            question=question,
            documents=self.documents if documents is None else documents,
            cloud=True,
        )
        final = uploads.UploadInterpretation(commentary="Prosedur tersedia [1].", evidence_ids=[1])
        with (
            patch.object(uploads, "model_enabled", return_value=True),
            patch.object(uploads, "decide_upload", return_value=UploadPlan(action, "test")),
            patch.object(uploads, "ask_for_synthesis", side_effect=drafts or [final]) as synthesize,
        ):
            response = uploads.answer(self.store, "chat", request)
        return response, [call.args[2] for call in synthesize.call_args_list]

    def test_search_prioritizes_passage_rank_over_number_of_represented_files(self):
        response, rounds = self.ask("Bagaimana prosedur reset terminal jaringan?")
        self.assertEqual(len(rounds), 1)
        self.assertEqual([row["doc"] for row in rounds[0]], [self.main] * 5)
        self.assertEqual([row["id"] for row in response["evidence"]], [1, 2, 3, 4, 5])
        self.assertEqual(response["used"], [1])
        self.assertTrue(response["evidence"][0]["source_key"])

    def test_comparison_keeps_one_candidate_per_file_when_more_than_five_are_selected(self):
        response, rounds = self.ask(
            "Bandingkan prosedur reset terminal jaringan dari berkas yang dipilih.",
            action="compare_documents",
        )
        self.assertEqual(len(rounds[0]), 6)
        self.assertCountEqual([row["doc"] for row in response["evidence"]], self.documents)

    def test_tool_search_promotes_new_evidence_without_expanding_the_package(self):
        follow_up = uploads.UploadInterpretation(
            commentary="",
            evidence_ids=[],
            evidence_gap=True,
            tool_request=DocumentToolRequest(name="search", query="Tirtaya"),
        )
        final = uploads.UploadInterpretation(commentary="Jalur Tirtaya tersedia [1].", evidence_ids=[1])
        response, rounds = self.ask(
            "Bagaimana prosedur reset terminal jaringan?", drafts=[follow_up, final],
        )
        self.assertEqual([len(rows) for rows in rounds], [5, 5])
        self.assertEqual(rounds[1][0]["doc"], self.recovery)
        self.assertEqual(response["evidence"][0]["doc"], self.recovery)
        self.assertEqual(response["used"], [1])

    def test_table_tool_rows_outside_current_citations_are_omitted(self):
        outputs = [{
            "tool": "table_rows", "status": "ok", "table": "Data",
            "sources": [{"file": "f1", "ordinal": 2}, {"file": "f1", "ordinal": 3}],
            "rows": [{"row": 8, "ordinal": 2, "values": ["can cite"]},
                     {"row": 9, "ordinal": 3, "values": ["cannot cite"]}],
        }]
        current = [{"doc": "a", "ordinal": 2}, {"doc": "b", "ordinal": 3}]
        [trimmed] = uploads.tool_outputs_for_evidence(outputs, current, {"a": "f1", "b": "f2"})
        self.assertEqual(trimmed["sources"], [outputs[0]["sources"][0]])
        self.assertEqual(trimmed["rows"], [outputs[0]["rows"][0]])
        self.assertTrue(trimmed["truncated"])
        self.assertEqual(len(outputs[0]["rows"]), 2)

    def test_native_chart_shortcut_preserves_explicit_value_order(self):
        doc = self.save(
            "periode.csv",
            "Time Period,Bay Periodic Delay Minutes\n"
            "Apr 2030 to Mar 2031 (Period 01),40\n"
            "Apr 2030 to Mar 2031 (Period 02),13\n",
        )
        response, rounds = self.ask(
            "Draw a line chart of Bay periodic delay minutes for 2030–31 Periods 01 to 02. "
            "Sort by value ascending.",
            action="plot", documents=[doc],
        )
        self.assertFalse(rounds)
        self.assertEqual([point["label"] for point in response["chart"]["points"]], ["P02", "P01"])
        self.assertTrue(all(point["source_key"] for point in response["chart"]["points"]))

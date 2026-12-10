"""Segment reconciliation uses original PDF coordinates and scoped citations."""

import io
import unittest
from unittest.mock import Mock

from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject, NameObject

from .pdf_reconciliation import verify_pdf_reconciliation
from .test_ingest_media import excerpt_pdf

QUESTION = (
    "Reconcile 1H31 gross revenue, inter-segment and consolidated revenue. "
    "Show the North share to one decimal place."
)
SOURCE = {
    "doc": "chosen",
    "ordinal": 7,
    "location": "Halaman 1",
    "method": "Markdown",
    "body": "Gross Revenue    120   180\nConsolidated Revenue    275   110   165\nInter-segment    025   010   015",
}


def segment_pdf(*, move_internal=0):
    writer = PdfWriter(clone_from=PdfReader(io.BytesIO(excerpt_pdf())))
    page = writer.pages[0]
    page.mediabox.upper_right = (600, 600)
    drawn = [
        (40, 560, "1H31 Segment Revenue"),
        (320, 379, "North"),
        (455, 379, "South"),
        (40, 352, "Revenue \\(Rp bn\\)"),
        (40, 332, "Gross Revenue"),
        (320, 332, "120"),
        (455, 332, "180"),
        (40, 312, "Consolidated Revenue"),
        (200, 312, "275"),
        (320, 312, "110"),
        (455, 312, "165"),
        (40, 292, "Inter-segment"),
        (200, 292, "025"),
        (320 + move_internal, 292, "010"),
        (455, 292, "015"),
    ]
    stream = DecodedStreamObject()
    commands = [
        f"BT /F1 11 Tf {x} {y} Td ({text}) Tj ET" for x, y, text in reversed(drawn)
    ]
    stream.set_data("\n".join(commands).encode("ascii"))
    page[NameObject("/Contents")] = writer._add_object(stream)
    output = io.BytesIO()
    writer.write(output)
    return output.getvalue()


class PdfSegmentReconciliationTest(unittest.TestCase):
    def setUp(self):
        self.store = Mock()
        self.store.query.return_value = [{"original": segment_pdf()}]

    def answer(self, question=QUESTION, sources=(SOURCE,)):
        return verify_pdf_reconciliation(
            self.store,
            {"scope": "chat", "docs": ["chosen"]},
            question,
            sources,
            {"chosen": "report.pdf"},
            "en",
        )

    def test_reconciles_published_rows_and_keeps_the_native_citation(self):
        result = self.answer()
        self.assertIn("120 + 180 = 300", result["text"])
        self.assertIn("300 − 25 = 275", result["text"])
        self.assertIn("North", result["text"])
        self.assertIn("10 / 25 = 40.0%", result["text"])
        self.assertEqual(result["used"], [1])
        self.assertEqual(result["evidence"][0]["ordinal"], 7)
        self.assertEqual(
            self.store.query.call_args.args[1], {"scope": "chat", "doc": "chosen"}
        )

    def test_declines_missing_period_impersonation_and_unaligned_columns(self):
        self.assertIsNone(self.answer(QUESTION.replace("1H31", "1H30")))
        self.assertIsNone(self.answer(QUESTION.replace("North", "East")))
        self.assertIsNone(self.answer(sources=(SOURCE | {"doc": "unselected"},)))
        self.store.query.return_value = [{"original": segment_pdf(move_internal=22)}]
        self.assertIsNone(self.answer())

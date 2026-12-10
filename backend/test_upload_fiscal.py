"""Boundary tests for fiscal comparisons drawn from a single native evidence row."""

import unittest
from unittest.mock import Mock

from .upload_fiscal import fiscal_choices, fiscal_comparison


class FiscalComparisonTest(unittest.TestCase):
    def setUp(self):
        self.params = {"scope": "chat", "docs": ["chosen"]}
        self.names = {"chosen": "report.xlsx"}
        self.choice = {"doc": "chosen", "ordinal": 3, "name": "metric", "years": (2024, 2025)}
        self.grid = {
            "table": "metric",
            "sheet": "3312000",
            "source_unit": "IDR million",
            "first": 6,
            "rows": [["56518141", "55886870"]],
            "cell_types": {"0:0": "number", "0:1": "number"},
            "fiscal_periods": [{"year": 2025, "cell": "B6"}, {"year": 2024, "cell": "C6"}],
        }
        self.row = {
            "doc": "chosen",
            "ordinal": 3,
            "location": "Sheet 3312000 · sel B6, C6",
            "body": "ISAT · Pendapatan",
            "method": "tabel",
            "grid": self.grid,
        }
        self.store = Mock()
        self.store.query.return_value = [self.row]

    def compare(self, lang="id"):
        return fiscal_comparison(self.store, self.params, self.names, self.choice, lang=lang)

    def test_matches_exactly_two_explicit_years_regardless_of_mention_order(self):
        self.store.query.return_value = [{"periods": self.grid["fiscal_periods"]}]
        self.assertEqual(fiscal_choices(self.store, self.params, "FY2025 dan FY2024")["g0"]["years"], (2024, 2025))
        for asking in ("FY2025", "FY2025 dan FY2023", "2023, FY2024 dan FY2025"):
            with self.subTest(asking=asking):
                self.assertEqual(fiscal_choices(self.store, self.params, asking), {})

    def test_compares_raw_millions_and_cites_the_original_passage(self):
        result = self.compare("en")
        self.assertIsNotNone(result)
        self.assertIn("FY2024: 55,886,870 IDR million (`3312000!C6`)", result["text"])
        self.assertIn("FY2025: 56,518,141 IDR million (`3312000!B6`)", result["text"])
        self.assertIn("up 631,271 IDR million (1.13%)", result["text"])
        self.assertEqual(result["used"], [1])
        self.assertEqual(result["evidence"][0]["body"], self.row["body"])
        self.assertEqual(result["evidence"][0]["ordinal"], 3)
        self.assertEqual(self.store.query.call_args.args[1], {"scope": "chat", "doc": "chosen", "ordinal": 3})

    def test_omits_percentage_when_baseline_is_zero_or_negative(self):
        for base in ("0", "-20"):
            with self.subTest(base=base):
                self.grid["rows"] = [["100", base]]
                result = self.compare()
                self.assertIsNotNone(result)
                self.assertIn("nilai awal nol atau negatif", result["text"])
                self.assertNotIn("%", result["text"])

    def test_does_not_read_unselected_document_or_accept_invalid_metadata(self):
        self.choice["doc"] = "other"
        self.assertIsNone(self.compare())
        self.store.query.assert_not_called()
        self.choice["doc"] = "chosen"
        self.grid["fiscal_periods"][0]["cell"] = "B7"
        self.assertIsNone(self.compare())

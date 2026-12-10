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
            "sheet": "Invented ledger",
            "source_unit": "IDR million",
            "first": 6,
            "first_column": 27,
            "header_row": 3,
            "rows": [["1484", "unused", "1390"]],
            "cell_types": {"0:0": "number", "0:2": "number"},
            "fiscal_periods": [
                {"year": 2025, "cell": "AA6", "column": 27, "header_cell": "AA3"},
                {"year": 2024, "cell": "AC6", "column": 29, "header_cell": "AC3"},
            ],
        }
        self.row = {
            "doc": "chosen",
            "ordinal": 3,
            "location": "Sheet Invented ledger · sel AA6, AC6",
            "body": "Copper Grain · Revenue",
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
        self.assertIn("FY2024: 1,390 IDR million (`Invented ledger!AC6`)", result["text"])
        self.assertIn("FY2025: 1,484 IDR million (`Invented ledger!AA6`)", result["text"])
        self.assertIn("up 94 IDR million (6.76%)", result["text"])
        self.assertEqual(result["used"], [1])
        self.assertEqual(result["evidence"][0]["body"], self.row["body"])
        self.assertEqual(result["evidence"][0]["ordinal"], 3)
        self.assertEqual(self.store.query.call_args.args[1], {"scope": "chat", "doc": "chosen", "ordinal": 3})

    def test_omits_percentage_when_baseline_is_zero_or_negative(self):
        for base in ("0", "-20"):
            with self.subTest(base=base):
                self.grid["rows"] = [["100", "unused", base]]
                result = self.compare()
                self.assertIsNotNone(result)
                self.assertIn("nilai awal nol atau negatif", result["text"])
                self.assertNotIn("%", result["text"])

    def test_does_not_read_unselected_document_or_accept_invalid_metadata(self):
        self.choice["doc"] = "other"
        self.assertIsNone(self.compare())
        self.store.query.assert_not_called()
        self.choice["doc"] = "chosen"
        self.grid["fiscal_periods"][0]["cell"] = "AA7"
        self.assertIsNone(self.compare())

    def test_synthetic_workbook_profiles_issuer_periods_and_accounting_coordinates(self):
        from io import BytesIO
        from openpyxl import Workbook
        from .ingest import extract
        from .structured_plot import structured_chart

        wb = Workbook()
        sheet = wb.active
        sheet.title = 'Invented P&L'
        for address, value in {
            'J4': 'Issuer', 'L4': 'Copper Grain', 'J5': 'Units', 'L5': 'IDR million',
            'G17': 'FY2031', 'AA17': 'FY2029', 'AC17': 'FY2030', 'AD17': 'Account',
            'G18': 40, 'AA18': 51, 'AC18': 43, 'AD18': 'Revenue',
            'G19': 60, 'AA19': 46, 'AC19': 52, 'AD19': 'Total assets',
            'G20': 25, 'AA20': 17, 'AC20': 20, 'AD20': 'Total liabilities',
            'G21': 35, 'AA21': 29, 'AC21': 32, 'AD21': 'Total equity',
        }.items():
            sheet[address] = value
        buffer = BytesIO()
        wb.save(buffer)
        chunks, _ = extract('private.xlsx', buffer.getvalue())
        grids = [chunk | {'doc': 'chosen', 'ordinal': i} for i, chunk in enumerate(chunks)
                 if (chunk.get('grid') or {}).get('fiscal_periods')]
        records = [dict(doc=r['doc'], ordinal=r['ordinal'], name=r['grid']['table'],
                        label=r['grid']['fiscal_label'], aliases=r['grid']['fiscal_aliases'],
                        periods=r['grid']['fiscal_periods'], entity=r['grid']['fiscal_entity']) for r in grids]
        self.store.query.side_effect = lambda sql, p: records if 'IN $docs' in sql else [
            r for r in grids if r['ordinal'] == p['ordinal']]
        question = 'Plot Copper Grain revenue from FY2029 through FY2031.'
        handled, result = structured_chart(self.store, self.params, self.names, [], question, 'en')
        self.assertTrue(handled)
        self.assertEqual([(p['label'], p['value'], p['cell']) for p in result['points']], [
            ('FY2029', '51', 'Invented P&L!AA18'), ('FY2030', '43', 'Invented P&L!AC18'),
            ('FY2031', '40', 'Invented P&L!G18'),
        ])
        self.assertEqual(structured_chart(self.store, self.params, self.names, [],
                                          question.replace('Copper Grain', 'Rose Mill'), 'en'), (True, None))
        checks = [(chunk.get('metadata') or {}).get('accounting_check') for chunk in chunks]
        check = next(check for check in checks if check and check['year'] == 2030)
        self.assertEqual(check['cells']['assets']['header_ref'], 'AC17')
        self.assertEqual(check['cells']['assets']['ref'], 'AC19')

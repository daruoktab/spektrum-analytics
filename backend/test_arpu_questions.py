"""Natural-language ARPU requests stay within the observed source series."""

import json
import unittest
from datetime import date
from unittest.mock import patch

from . import timeseries
from .schema import Ask


class ArpuQuestionTest(unittest.TestCase):
    def setUp(self):
        self.snapshot = json.loads(timeseries.DATA.read_bytes())
        loader = patch.object(timeseries, "read_series", side_effect=self.series)
        self.read_series = loader.start()
        self.addCleanup(loader.stop)

    def series(self, store, window):
        return self.snapshot | {
            "observations": [
                point
                for point in self.snapshot["observations"]
                if window.start <= date.fromisoformat(point["date"]) <= window.end
            ],
            "trace": [],
        }

    def ask(self, question, previous=""):
        return timeseries.chat_series(
            None,
            Ask(
                question=question,
                previousQuestion=previous,
                context={
                    "intent": "compare",
                    "ticker": "EXCL",
                    "metric": "revenue",
                    "year": 2025,
                },
            ),
        )

    def test_polite_quarterly_trend(self):
        answer = self.ask(
            "Boleh minta tolong jelasin dong, gimana tren ARPU Telkomsel "
            "per kuartal untuk tahun 2026 ya?"
        )
        result = answer["result"]
        self.assertIn("naik 0,9", result["text"])
        self.assertEqual([row[0] for row in result["items"]], ["Q1 2026", "Q2 2026"])
        self.assertEqual(result["citations"][0]["page"], 10)

    def test_reports_supported_quarter_without_widening(self):
        answer = self.ask("Tolong kasih tahu ARPU Telkomsel pada triwulan II 2026.")
        self.assertEqual(answer["plan"]["start"], "2026-04-01")
        self.assertEqual(answer["plan"]["end"], "2026-06-30")
        self.assertEqual(
            answer["result"]["items"],
            [["Q2 2026", "46,0 ribu rupiah per pelanggan per bulan"]],
        )

    def test_unsupported_and_unspecified_quarters_have_no_values(self):
        for question in (
            "Berapa ARPU Telkomsel Q3 2026?",
            "Berapa ARPU Telkomsel kuartal ketiga 2026?",
            "Berapa ARPU Telkomsel Q1 2025?",
            "Berapa ARPU Telkomsel Q2?",
            "Bagaimana tren ARPU Telkomsel Q5 2026?",
        ):
            with self.subTest(question=question):
                answer = self.ask(question)
                self.assertEqual(answer["plan"]["intent"], "unknown")
                result = answer["result"]
                self.assertEqual(result["items"], [])
                self.assertIn("belum", result["text"])
                self.assertIn("Halaman 10", result["text"])

    def test_other_issuer_or_year_gets_no_series_query(self):
        for question in (
            "Tolong tampilkan tren ARPU ISAT tahun 2026.",
            "Bagaimana tren ARPU Telkomsel dan XL Axiata tahun 2025?",
            "Mengapa ARPU Telkomsel naik tahun 2024?",
            "Berapa ARPU Telkomsel per tahun?",
            "Berapa % ARPU Telkomsel naik tahun 2026?",
        ):
            with self.subTest(question=question):
                answer = self.ask(question)
                self.assertEqual(answer["plan"]["intent"], "unknown")
                self.assertEqual(answer["result"]["items"], [])
                self.assertEqual(answer["result"]["citations"], [])
        self.read_series.assert_not_called()

    def test_causal_question_points_to_the_chart_without_a_causal_claim(self):
        question = "Kenapa kok ARPU Telkomsel naik menurut paparan publik halaman 10?"
        for answer in (
            self.ask(question),
            self.ask("Kalo tahun 2025 ya?", question),
            self.ask("Apa alasan ARPU naik menurut Public Expose Live TLKM 2026?"),
        ):
            result = answer["result"]
            self.assertIn("diperlukan penjelasan manajemen", result["text"])
            self.assertIn("Halaman 10", result["text"])
            self.assertEqual(result["items"], [])
            self.assertEqual(result["citations"][0]["page"], 10)
        self.assertIsNone(self.ask("Buka dokumen ARPU Telkomsel halaman 10"))

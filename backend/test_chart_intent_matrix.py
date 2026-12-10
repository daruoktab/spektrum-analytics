"""Frozen bilingual intent expectations; pure functions, no provider calls."""
import unittest
from . import upload_followup as intent


CASES = [
    ("Create a chart of monthly sales.", {"chart_request": True, "no_chart": False}),
    ("Tolong buat grafik penjualan bulanan.", {"chart_request": True, "no_chart": False}),
    ("No chart, please; text only.", {"chart_request": False, "no_chart": True}),
    ("Tanpa membuat grafik, teks saja.", {"chart_request": False, "no_chart": True}),
    ("Do not create a chart.", {"chart_request": False, "no_chart": True}),
    ("Jangan membuat grafik baru.", {"chart_request": False, "no_chart": True}),
    ("It is not true that I should not create a chart; please make one.", {"chart_request": True, "no_chart": False}),
    ("Bukan berarti jangan buat grafik; tolong buat grafik penjualan.", {"chart_request": True, "no_chart": False}),
    ("Show me the peak in the existing chart.", {"chart_request": False, "no_chart": False}),
    ("Tampilkan puncak pada grafik yang sudah ada.", {"chart_request": False, "no_chart": False}),
    ("There is no need to create another chart; tell me which month was the peak in the existing graph.", {"chart_request": False, "no_chart": True, "peak_request": True}),
    ("Tidak perlu membuat grafik baru; beri tahu bulan apa yang menjadi puncak pada grafik yang ada.", {"chart_request": False, "no_chart": True, "peak_request": True}),
    ("What does the existing graph show?", {"chart_request": False, "no_chart": False}),
    ("Apa yang ditunjukkan grafik yang sudah ada?", {"chart_request": False, "no_chart": False}),
    ("Forecast next quarter sales.", {"forecast_request": True}),
    ("Proyeksikan penjualan kuartal berikutnya.", {"forecast_request": True}),
    ("Do not forecast next quarter; report actuals only.", {"forecast_request": False}),
    ("Jangan membuat prediksi; laporkan data aktual saja.", {"forecast_request": False}),
    ("Do not forbid forecasting next quarter.", {"forecast_request": True}),
    ("Jangan melarang prediksi untuk kuartal berikutnya.", {"forecast_request": True}),
    ("Which month was the peak in the existing graph?", {"peak_request": True, "chart_request": False}),
    ("Bulan apa yang menjadi puncak pada grafik yang sudah ada?", {"peak_request": True, "chart_request": False}),
    ("Which month had the highest value in the chart?", {"peak_request": True, "chart_request": False}),
    ("Pada bulan apa nilai tertinggi terjadi?", {"peak_request": True, "chart_request": False}),
    ("Which month was not the highest in the chart?", {"peak_request": False, "chart_request": False}),
    ("Bulan apa yang bukan tertinggi pada grafik tersebut?", {"peak_request": False, "chart_request": False}),
    ("Which month was not not the highest in the chart?", {"peak_request": True, "chart_request": False}),
    ("Bulan apa yang tidak bukan tertinggi pada grafik itu?", {"peak_request": True, "chart_request": False}),
]


class ChartIntentTest(unittest.TestCase):
    def test_bilingual_requests_and_negation(self):
        for question, checks in CASES:
            for helper, expected in checks.items():
                with self.subTest(question=question, helper=helper):
                    self.assertEqual(getattr(intent, helper)(question), expected)

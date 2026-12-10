"""Whole-column arithmetic for uploaded tables and their source locations."""

import io
import unittest

from openpyxl import Workbook

from .ingest import extract
from .upload_tables import aggregate


class UploadAggregationTest(unittest.TestCase):
    def calculate(self, name, data, question):
        chunks, _ = extract(name, data)
        blocks = [chunk | {"doc": "doc"} for chunk in reversed(chunks)]
        return aggregate(question, blocks, {"doc": name})

    def test_whole_column_total_reads_beyond_the_retrieval_pack(self):
        blocks = [dict(doc='d', ordinal=i, grid=dict(table='Data', header=['Value'], first=i+2,
                                                     rows=[[str(i+1)]])) for i in range(11)]
        result = aggregate('Hitung total kolom Value', blocks, {'d': 'data.csv'})
        self.assertIn('66 [1]', result['text'])
        self.assertEqual(result['used'], [1])
        self.assertIn('2–12', result['evidence'][0]['location'])

    def test_skips_summary_rows_for_every_operation_across_blocks(self):
        rows = [
            "Wilayah;Nilai;Keterangan",
            f"Jakarta;100;{'x' * 900}",
            f"Subtotal Jawa;9900;{'y' * 900}",
            "Totalindo;50;",
            "Bandung;;",
            "Surabaya;150;",
            "Grand total;300;",
            "Jumlah keseluruhan;300;",
            "Rata-rata;750;",
        ]
        data = "\n".join(rows).encode()
        chunks, _ = extract("nilai.csv", data)
        self.assertGreater(len(chunks), 1)
        for operation, expected in {
            "total": "300",
            "jumlah": "300",
            "rata-rata": "100",
            "minimum": "50",
            "maksimum": "150",
        }.items():
            with self.subTest(operation=operation):
                result = self.calculate(
                    "nilai.csv", data, f"Berapa {operation} kolom Nilai?"
                )
                self.assertIn(f"{expected} [1]", result["text"])
                self.assertIn("4 baris ringkasan dilewati", result["text"])
                self.assertEqual(result["used"], [1])
                evidence = result["evidence"][0]
                self.assertEqual(evidence["location"], "Tabel · baris 2–9")
                self.assertIn("3 nilai numerik", evidence["body"])
                self.assertIn("4 baris ringkasan dan 1 sel kosong", evidence["body"])

    def test_reads_unambiguous_currency_and_percentage_strings(self):
        data = """Produk;Penjualan;Diskon
A;Rp 1.250,50;12,5%
B;IDR 1,250.50;7.5%
C;(Rp. 50,25);−2,0%
D;Rp +49,25;0%
E;125 IDR;2%
Sub total;tidak terbaca;tidak terbaca
""".encode()
        for operation, label, expected in [
            ("total", "Penjualan", "Rp 2625"),
            ("minimum", "Penjualan", "Rp -50.25"),
            ("total", "Diskon", "20%"),
            ("rata-rata", "Diskon", "4%"),
        ]:
            with self.subTest(operation=operation, label=label):
                result = self.calculate(
                    "produk.csv", data, f"Hitung {operation} kolom {label}"
                )
                self.assertIn(f"{expected} [1]", result["text"])
                self.assertIn("1 baris ringkasan dilewati", result["text"])

    def test_refuses_ambiguous_strings_and_mixed_units(self):
        for values, message in [
            (["Rp 1.234"], "format angka ambigu"),
            (["1.250,50", "1.234"], "format angka ambigu"),
            (["12,345"], "format angka ambigu"),
            (["Rp 12,3,4"], "format angka ambigu"),
            (["$12.50"], "format angka ambigu"),
            (["12,5%", "0.125"], "satuan campuran"),
            (["USD 12.50", "Rp 10,50"], "satuan campuran"),
            (["Rp 12,50", "10,50"], "satuan campuran"),
        ]:
            with self.subTest(values=values):
                data = "\n".join(
                    ["Merek;Nilai", *(f"Merek {i};{v}" for i, v in enumerate(values))]
                ).encode()
                result = self.calculate("merek.csv", data, "Hitung total kolom Nilai")
                self.assertIn(message, result["text"])
                self.assertIn(f"baris {len(values) + 1}", result["text"])
                self.assertEqual(result["used"], [])
                self.assertEqual(result["evidence"], [])

    def test_large_decimal_sum_keeps_small_difference_and_sign(self):
        result = self.calculate(
            "saldo.tsv",
            b"Baris\tSaldo\nA\t123456789012345678901234567890.01\n"
            b"B\t-123456789012345678901234567890.02",
            "Hitung total kolom Saldo",
        )
        self.assertIn("-0.01 [1]", result["text"])

    def test_csv_delimiter_uses_the_first_nonempty_record_and_honors_quotes(self):
        for data in (
            b"\n\nKanal;Volume\nQRIS;12\nTransfer;8",
            b'"Kanal; jenis; sumber",Volume\nQRIS,12\nTransfer,8',
        ):
            with self.subTest(data=data):
                result = self.calculate("sumber.csv", data, "Hitung total kolom Volume")
                self.assertIn("20 [1]", result["text"])

    def test_explicit_us_dollars_and_signed_values(self):
        result = self.calculate(
            "saldo.tsv",
            b"Baris\tSaldo\nA\tUS$ -12.50\nB\t+USD 11.25",
            "Hitung total kolom Saldo",
        )
        self.assertIn("USD -1.25 [1]", result["text"])

    def test_reports_when_all_matched_rows_are_summaries(self):
        result = self.calculate(
            "rekap.tsv",
            b"Nilai\tWilayah\n250\tTotal\n250\tGrand Total",
            "Hitung total kolom Nilai",
        )
        self.assertIn("tidak ada nilai pada baris detail", result["text"])
        self.assertIn("2 baris ringkasan dilewati", result["text"])
        self.assertEqual(result["used"], [1])

    def test_excel_keeps_native_decimal_and_reads_percent_formats(self):
        book = Workbook()
        sheet = book.active
        sheet.append(["Kanal", "Nilai", "Diskon"])
        sheet.append(["QRIS", 1.234, 0.125])
        sheet.append(["Transfer", 2.5, "7,5%"])
        sheet["C2"].number_format = "0.0%"
        sheet.append(["Grand total", 3.734, 0.2])
        sheet["C4"].number_format = "0.0%"
        data = io.BytesIO()
        book.save(data)
        for label, expected in [("Nilai", "3.734"), ("Diskon", "20%")]:
            with self.subTest(label=label):
                result = self.calculate(
                    "native.xlsx", data.getvalue(), f"Hitung total kolom {label}"
                )
                self.assertIn(f"{expected} [1]", result["text"])
                self.assertIn("1 baris ringkasan dilewati", result["text"])

    def test_excel_currency_and_subtotal_formula(self):
        book = Workbook()
        sheet = book.active
        sheet.append(["Kanal", "Penjualan"])
        sheet.append(["QRIS", 1.234])
        sheet["B2"].number_format = '"Rp" #,##0.000'
        sheet.append(["Transfer", "IDR 1.250,50"])
        sheet.append(["Rekap wilayah", "=SUBTOTAL(9,B2:B3)"])
        data = io.BytesIO()
        book.save(data)
        result = self.calculate(
            "penjualan.xlsx", data.getvalue(), "Hitung total kolom Penjualan"
        )
        self.assertIn("Rp 1251.734 [1]", result["text"])
        self.assertIn("1 baris ringkasan dilewati", result["text"])

    def test_excel_unavailable_detail_formula_cannot_be_mistaken_for_empty(self):
        book = Workbook()
        sheet = book.active
        sheet.append(["Kanal", "Nilai"])
        sheet.append(["QRIS", 100])
        sheet.append(["Transfer", "=B2*2"])
        data = io.BytesIO()
        book.save(data)
        result = self.calculate(
            "formula.xlsx", data.getvalue(), "Hitung total kolom Nilai"
        )
        self.assertIn("baris 3", result["text"])
        self.assertIn("belum memiliki hasil tersimpan", result["text"])
        self.assertEqual(result["evidence"], [])

    def test_total_prefix_is_a_detail_category_and_notes_are_not_row_labels(self):
        result = self.calculate(
            'service.csv',
            b'Area,Amount,Notes\nTotal Logistics,12,Total\nEast Dock,8,Subtotal\nGrand Total,20,',
            'Hitung total kolom Amount',
        )
        self.assertIn('20 [1]', result['text'])
        self.assertIn('1 baris ringkasan dilewati', result['text'])

"""Workbook upload regressions for layout, bounds, and source coordinates."""

import io
import unittest
from datetime import date
from xml.etree import ElementTree as ET
from zipfile import ZipFile

from openpyxl import Workbook
from openpyxl.worksheet.table import Table, TableColumn

from .ingest import extract
from .upload_tables import aggregate

NS = {"x": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}


def workbook_bytes(book, *, dimension=None, caches=None):
    stream = io.BytesIO()
    book.save(stream)
    if dimension is None and caches is None:
        return stream.getvalue()
    edited = io.BytesIO()
    with ZipFile(stream) as source, ZipFile(edited, "w") as output:
        for name in source.namelist():
            data = source.read(name)
            if name == "xl/worksheets/sheet1.xml":
                sheet = ET.fromstring(data)
                if dimension is not None:
                    dim = sheet.find("x:dimension", NS)
                    assert dim is not None
                    dim.set("ref", dimension)
                for coordinate, value in (caches or {}).items():
                    cell = sheet.find(f".//x:c[@r='{coordinate}']/x:v", NS)
                    assert cell is not None
                    cell.text = value
                data = ET.tostring(sheet)
            output.writestr(name, data)
    return edited.getvalue()


class ExcelIngestTest(unittest.TestCase):
    def test_hidden_and_very_hidden_sheets_are_skipped(self):
        book = Workbook()
        visible = book.active
        visible.title = "Publik"
        visible.append(["Kanal", "Volume"])
        visible.append(["QRIS", 12])
        for state, title in [("hidden", "Internal"), ("veryHidden", "Rahasia")]:
            hidden = book.create_sheet(title=title)
            hidden.sheet_state = state
            hidden["A1"] = "Data internal"
            hidden["XFD5000"] = "Di luar batas"

        chunks, warnings = extract("hasil.xlsx", workbook_bytes(book))

        self.assertEqual([c["location"] for c in chunks], ["Sheet Publik · baris 2–2"])
        self.assertEqual(len(warnings), 2)
        self.assertTrue(any("Internal" in warning for warning in warnings))
        self.assertTrue(any("Rahasia" in warning for warning in warnings))

    def test_overreported_and_underreported_dimensions_keep_actual_rows(self):
        book = Workbook()
        sheet = book.active
        sheet["A1"] = "Kanal"
        sheet["B1"] = "Volume"
        sheet["A2"] = "QRIS"
        sheet["B2"] = 12
        sheet["A20"] = "Transfer"
        sheet["B20"] = 8
        sheet["XFD5000"].number_format = "0.00"

        for dimension in (None, "A1", "A1:XFD1048576"):
            with self.subTest(dimension=dimension):
                payload = workbook_bytes(book, dimension=dimension)
                chunks, _ = extract("hasil.xlsx", payload)
                grid = chunks[0]["grid"]
                self.assertEqual(chunks[0]["location"], "Sheet Sheet · baris 2–20")
                self.assertEqual(grid["rows"][0], ["QRIS", "12"])
                self.assertEqual(grid["rows"][-2:], [["", ""], ["Transfer", "8"]])
                self.assertEqual(len(grid["rows"]), 19)

    def test_populated_cells_beyond_row_or_column_limit_are_rejected(self):
        for overflow in ("A3001", "CW2"):
            with self.subTest(overflow=overflow):
                book = Workbook()
                sheet = book.active
                sheet.append(["Kanal", "Volume"])
                sheet.append(["QRIS", 12])
                sheet[overflow] = 5
                payload = workbook_bytes(book, dimension="A1")

                with self.assertRaisesRegex(ValueError, "3.000 baris atau 100 kolom"):
                    extract("hasil.xlsx", payload)

    def test_header_after_banners_and_gaps_retains_physical_positions(self):
        book = Workbook()
        sheet = book.active
        sheet.merge_cells("G5003:H5003")
        sheet["G5003"] = "Laporan kanal"
        sheet["G5007"] = "Periode Desember"
        sheet["G5011"] = "Kanal"
        sheet["H5011"] = "Volume"
        sheet["G5012"] = "QRIS"
        sheet["H5012"] = 12
        sheet["G5014"] = "Transfer"
        sheet["H5014"] = 8

        chunks, _ = extract("hasil.xlsx", workbook_bytes(book))

        self.assertEqual(len(chunks), 1)
        self.assertEqual(chunks[0]["location"], "Sheet Sheet · baris 5012–5014")
        self.assertTrue(
            chunks[0]["body"].startswith("Laporan kanal\nPeriode Desember\n\n")
        )
        grid = chunks[0]["grid"]
        self.assertEqual(grid["title_rows"], [5003, 5007])
        self.assertEqual(grid["header_row"], 5011)
        self.assertEqual(grid["header"], ["Kanal", "Volume"])
        self.assertEqual(grid["first_column"], 7)
        self.assertEqual(grid["first"], 5012)
        self.assertEqual(grid["rows"], [["QRIS", "12"], ["", ""], ["Transfer", "8"]])

    def test_fully_textual_body_does_not_displace_an_earlier_header(self):
        book = Workbook()
        sheet = book.active
        sheet.append(["Laporan Cabang"])
        sheet.append(["Cabang", "Lokasi"])
        sheet.append(["Bandung", "Jawa Barat", "Aktif"])

        chunks, _ = extract("hasil.xlsx", workbook_bytes(book))

        self.assertEqual(chunks[0]["grid"]["header"], ["Cabang", "Lokasi", ""])
        self.assertEqual(
            chunks[0]["grid"]["rows"], [["Bandung", "Jawa Barat", "Aktif"]]
        )

    def test_preserves_excel_cell_units_and_formula_cache_status(self):
        book = Workbook()
        sheet = book.active
        sheet.append(["Kanal", "Nilai", "Tanggal", "%", "Formula", "USD"])
        sheet.append(["QRIS", 12, date(2026, 12, 1), 0.15, "=B2*2", 20])
        sheet.append(["Rekap", "=SUBTOTAL(9,B2:B2)", None, None, "=B3*2", None])
        sheet["B2"].number_format = '"Rp" #,##0.00'
        sheet["D2"].number_format = "0.0%"
        sheet["F2"].number_format = '"US$" 0.00'
        sheet["B3"].number_format = '"Rp" #,##0.00'
        sheet["F3"] = 18
        sheet["F3"].number_format = '"$" 0.00'
        payload = workbook_bytes(book, caches={"B3": "12", "E2": "24"})

        chunks, _ = extract("hasil.xlsx", payload)

        grid = chunks[0]["grid"]
        self.assertEqual(
            grid["cell_types"],
            {
                "0:1": "IDR",
                "0:2": "unsupported",
                "0:3": "percent",
                "0:4": "number",
                "0:5": "USD",
                "1:1": "IDR",
                "1:4": "unavailable",
                "1:5": "unsupported",
            },
        )
        self.assertEqual(grid["summary_rows"], [1])
        self.assertEqual(grid["rows"][0][4], "24")
        self.assertEqual(grid["rows"][1][4], "")

    def test_native_tables_keep_disjoint_ranges_totals_and_searchable_notes(self):
        book = Workbook()
        sheet = book.active
        sheet.title = "Data"
        for coordinate, value in {
            "A1": "Laporan bulanan menggunakan penerimaan tercatat.",
            "B5": "Tahun",
            "C5": "Nilai",
            "D5": "Tahun",
            "E5": "Nilai",
            "B6": 2024,
            "C6": 10,
            "D6": 2024,
            "E6": 30,
            "B7": 2025,
            "C7": 20,
            "D7": 2025,
            "E7": 40,
            "B8": "Rekap penjualan",
            "C8": 30,
            "B12": "Tahun",
            "C12": "Nilai",
            "B13": 2024,
            "C13": 50,
            "B14": 2025,
            "C14": 60,
            "H9": "Batasan: lembur tidak dimasukkan dalam laporan ini.",
        }.items():
            sheet[coordinate] = value
        sheet.add_table(Table(displayName="Penjualan", ref="B5:C8", totalsRowCount=1))
        sheet.add_table(Table(displayName="Biaya", ref="D5:E7"))
        sheet.add_table(Table(displayName="Inventaris", ref="B12:C14"))
        chunks, warnings = extract("gabungan.xlsx", workbook_bytes(book))
        self.assertEqual(warnings, [])
        grids = [c["grid"] for c in chunks if "grid" in c]
        self.assertEqual([g["ref"] for g in grids], ["B5:C8", "D5:E7", "B12:C14"])
        self.assertEqual([g["first_column"] for g in grids], [2, 4, 2])
        self.assertEqual([g["first"] for g in grids], [6, 6, 13])
        self.assertEqual([g["header_row"] for g in grids], [5, 5, 12])
        self.assertEqual(grids[0]["summary_rows"], [2])
        self.assertEqual(grids[1]["rows"], [["2024", "30"], ["2025", "40"]])
        self.assertTrue(all(g["sheet"] == "Data" for g in grids))
        result = aggregate(
            "total kolom Nilai",
            [dict(c, doc="u") for c in chunks],
            {"u": "gabungan.xlsx"},
        )
        self.assertEqual(len(result["evidence"]), 3)
        for name, total in (("Penjualan", 30), ("Biaya", 70), ("Inventaris", 110)):
            self.assertRegex(result["text"], rf"Tabel {name} .*: {total} \[")
        notes = next(c for c in chunks if c["method"] == "teks")
        self.assertIn("A1: Laporan bulanan", notes["body"])
        self.assertIn("H9: Batasan: lembur", notes["body"])
        self.assertNotIn("C6:", notes["body"])

    def test_headerless_native_table_uses_declared_labels_on_physical_data_rows(self):
        book = Workbook()
        sheet = book.active
        sheet["E8"], sheet["F8"] = 2024, 200
        sheet["E9"], sheet["F9"] = 2025, 300
        sheet.add_table(
            Table(
                displayName="SeriTanpaHeader",
                ref="E8:F9",
                headerRowCount=0,
                tableColumns=[
                    TableColumn(id=1, name="Tahun"),
                    TableColumn(id=2, name="Nilai"),
                ],
            )
        )
        chunks, _ = extract("seri.xlsx", workbook_bytes(book))
        grid = chunks[0]["grid"]
        self.assertEqual(grid["header"], ["Tahun", "Nilai"])
        self.assertEqual(grid["first"], 8)
        self.assertEqual(grid["rows"], [["2024", "200"], ["2025", "300"]])
        self.assertNotIn("header_row", grid)

    def test_trend_uses_only_the_matching_native_range_on_the_sheet(self):
        from . import uploads
        from .store import EvidenceStore

        book = Workbook()
        sheet = book.active
        sheet.title = "Hasil"
        series = [
            ["Tahun", "Volume", "Tahun", "Biaya"],
            [2024, 18, 2024, 200],
            [2025, 20, 2025, 300],
        ]
        for row, values in enumerate(series, 4):
            for column, value in enumerate(values, 2):
                sheet.cell(row, column, value)
        sheet.add_table(Table(displayName="HasilVolume", ref="B4:C6"))
        sheet.add_table(Table(displayName="AnggaranBiaya", ref="D4:E6"))
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        saved = uploads.save(
            store, "test", "gabungan.xlsx", workbook_bytes(book), False
        )
        answer = uploads.answer(
            store,
            "test",
            uploads.Question(
                question="Jelaskan tren Volume menurut tahun.",
                documents=[saved["doc"]],
                cloud=False,
            ),
        )
        self.assertEqual(
            answer["chart"]["table"], "Sheet Hasil · Tabel HasilVolume (B4:C6)"
        )
        points = answer["chart"]["points"]
        self.assertEqual(
            [(point["row"], point["label"], point["value"], point["cell"]) for point in points],
            [(5, "2024", "18", "Hasil!C5"), (6, "2025", "20", "Hasil!C6")],
        )
        self.assertTrue(all(point["ordinal"] == answer["evidence"][0]["ordinal"] for point in points))
        self.assertIn("B4:C6", answer["evidence"][0]["location"])
        self.assertNotIn("AnggaranBiaya", answer["text"])

    def test_source_addressed_metadata_is_persisted_with_the_uploaded_passage(self):
        from . import uploads
        from .store import EvidenceStore

        book = Workbook()
        sheet = book.active
        sheet.title = "Pemantauan wilayah"
        sheet["J810"], sheet["M810"] = "Tanggal diterbitkan", date(2039, 6, 17)
        sheet["J818"], sheet["L818"] = "Reporting currency", "EUR"
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        scope = "native-workbook"
        saved = uploads.save(store, scope, "pengamatan.xlsx", workbook_bytes(book), False)
        records = store.query(
            "SELECT body,metadata FROM passage WHERE scope=$scope AND doc=$doc "
            "AND metadata.kind='xlsx_metadata'",
            {"scope": scope, "doc": saved["doc"]},
        )
        entry, = records
        fields = entry["metadata"]["cells"]
        self.assertIn("Pemantauan wilayah!M810", entry["body"])
        self.assertEqual(
            [(f["label_cell"], f["value_cell"], f["value"]) for f in fields],
            [("J810", "M810", "2039-06-17"), ("J818", "L818", "EUR")],
        )

    def test_unbounded_and_overlapping_native_declarations_fail_explicitly(self):
        for extra, message in (
            ("D1:E3001", "3.000 baris"),
            ("B2:C5", "bertumpang tindih"),
        ):
            with self.subTest(extra=extra):
                book = Workbook()
                sheet = book.active
                sheet.append(["Tahun", "Nilai", "Label", "Hitung", "Grup"])
                sheet.append(["2025", "100", "Satu", "2", "X"])
                sheet.add_table(Table(displayName="Normal", ref="A1:B2"))
                sheet.add_table(Table(displayName="Batas", ref=extra))
                with self.assertRaisesRegex(ValueError, message):
                    extract("batas.xlsx", workbook_bytes(book))

    def test_infers_independent_tables_with_blank_separator_and_preserves_notes(self):
        book = Workbook()
        sheet = book.active
        for coordinate, value in {
            "A1": "Jenis",
            "B1": "Jumlah",
            "E1": "Jenis",
            "F1": "Jumlah",
            "A2": "Apel",
            "B2": 3,
            "E2": "Jus",
            "F2": 2,
            "A3": "Jeruk",
            "B3": 4,
            "E3": "Air",
            "F3": 8,
            "E5": "Catatan: stok minuman menggunakan penghitungan terpisah.",
            "A7": "Kelompok kebutuhan",
            "A8": "Jenis",
            "B8": "Jumlah",
            "A9": "Buku",
            "B9": 6,
            "A10": "Pensil",
            "B10": 7,
        }.items():
            sheet[coordinate] = value
        chunks, _ = extract("stok.xlsx", workbook_bytes(book))
        self.assertEqual(
            [c["grid"]["ref"] for c in chunks if "grid" in c],
            ["A1:B3", "E1:F3", "A8:B10"],
        )
        self.assertEqual(chunks[2]["grid"]["title_rows"], [7])
        self.assertEqual(chunks[2]["grid"]["title"], "Kelompok kebutuhan")
        self.assertEqual(chunks[3]["location"], "Sheet Sheet · sel E5")

    def test_interior_blank_column_and_text_only_gap_stay_in_one_table(self):
        book = Workbook()
        sheet = book.active
        for row, channel, site in [
            (1, "Kanal", "Lokasi"),
            (2, "QRIS", "Barat"),
            (4, "Transfer", "Timur"),
            (5, "Kartu", "Utara"),
        ]:
            sheet.cell(row, 1, channel)
            sheet.cell(row, 3, site)
        chunks, _ = extract("lokasi.xlsx", workbook_bytes(book))
        self.assertEqual(len(chunks), 1)
        self.assertEqual(chunks[0]["grid"]["ref"], "A1:C5")
        self.assertEqual(chunks[0]["grid"]["header"], ["Kanal", "", "Lokasi"])
        self.assertEqual(
            chunks[0]["grid"]["rows"][-2:],
            [["Transfer", "", "Timur"], ["Kartu", "", "Utara"]],
        )


class CsvEncodingTest(unittest.TestCase):
    def test_supported_encodings_preserve_accents_and_currency(self):
        text = "Cabang,Nilai\nCafé,€12"
        for encoding in ("utf-8-sig", "utf-16", "cp1252"):
            with self.subTest(encoding=encoding):
                chunks, warnings = extract("cabang.csv", text.encode(encoding))
                self.assertEqual(chunks[0]["grid"]["rows"], [["Café", "€12"]])
                self.assertEqual(bool(warnings), encoding == "cp1252")

    def test_invalid_text_is_rejected(self):
        for payload in (b"Cabang,Nilai\n\x8112", b"Cabang,Nilai\nx\x0012"):
            with self.subTest(payload=payload), self.assertRaises(ValueError):
                extract("cabang.csv", payload)

    def test_spoofed_zip_bomb_is_rejected_by_streaming_cap(self):
        from zipfile import ZIP_DEFLATED

        bomb = io.BytesIO()
        with ZipFile(bomb, "w", compression=ZIP_DEFLATED) as archive:
            archive.writestr("xl/dummy.txt", b"0" * 40_500_000)
        raw = bytearray(bomb.getvalue())
        with ZipFile(io.BytesIO(raw)) as check:
            self.assertGreater(check.infolist()[0].file_size, 40_000_000)
        with self.assertRaises(ValueError):
            extract("bom.xlsx", bytes(raw))

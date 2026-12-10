"""Portable, generated workbooks exercise source-derived upload evidence."""

import io
import unittest
from datetime import date

from openpyxl import Workbook, load_workbook

from .ingest import MAX_CHUNKS, extract


def _bytes(book):
    stream = io.BytesIO()
    book.save(stream)
    return stream.getvalue()


def _fields(chunks):
    return [
        field
        for chunk in chunks
        if (chunk.get("metadata") or {}).get("kind") == "xlsx_metadata"
        for field in chunk["metadata"]["cells"]
    ]


def _fiscal(chunks):
    return [c["grid"] for c in chunks if (c.get("grid") or {}).get("fiscal_periods")]


def _statement(*, start=14, offset=8, year=2037, amount=2410):
    book = Workbook()
    profile = book.active
    profile.title = "Profil operasi"
    profile.cell(start, offset, "Informasi umum")
    declarations = [
        ("Nama perusahaan", "PT Rekaan Samudra"),
        ("Tanggal akhir periode berjalan", date(year, 10, 31)),
        ("Tanggal akhir periode sebelumnya", f"31/10/{year - 1}"),
        ("Tanggal awal periode berjalan", date(year - 1, 11, 1)),
        ("Mata uang pelaporan", "Indonesian Rupiah (IDR)"),
        ("Pembulatan yang digunakan dalam penyajian jumlah dalam laporan keuangan", "Jutaan / Millions"),
        ("Penanggung jawab", "Cabang Selatan"),
    ]
    for row, (label, value) in enumerate(declarations, start + 1):
        profile.cell(row, offset, label)
        profile.cell(row, offset + 3, value)
    result = book.create_sheet("Rekap sisi-kiri")
    for row, entries in enumerate([
        ("Uraian", "PriorEndYearInstant", None, "CurrentYearInstant", "English"),
        ("Aset keseluruhan", 1730, None, amount, "Total assets"),
        ("Liabilitas keseluruhan", 130, None, 410, "Total liabilities"),
        ("Ekuitas keseluruhan", 1600, None, 2000, "Total equity"),
    ], start + 10):
        for column, value in enumerate(entries, offset):
            if value is not None:
                result.cell(row, column, value)
    return book


class XlsxProfileTest(unittest.TestCase):
    def test_shifted_metadata_and_fiscal_amounts_have_exact_provenance(self):
        chunks, warnings = extract("acak.xlsx", _bytes(_statement()))
        self.assertEqual(warnings, [])
        fields = {f["label"]: f for f in _fields(chunks)}
        current = fields["Tanggal akhir periode berjalan"]
        self.assertEqual((current["label_cell"], current["value_cell"], current["value"]), ("H16", "K16", "2037-10-31"))
        self.assertEqual((current["sheet"], current["year"]), ("Profil operasi", 2037))
        self.assertEqual(fields["Penanggung jawab"]["value"], "Cabang Selatan")
        self.assertIn("Profil operasi!K16", chunks[0]["body"])
        self.assertEqual(len(_fiscal(chunks)), 3)
        assets = _fiscal(chunks)[0]
        self.assertEqual(assets["fiscal_entity"], "PT Rekaan Samudra")
        self.assertEqual(assets["fiscal_aliases"], ["Aset keseluruhan", "Total assets"])
        self.assertEqual((assets["first_column"], assets["header_row"], assets["ref"]), (9, 24, "I25:K25"))
        self.assertEqual(assets["rows"], [["1730", "", "2410"]])
        previous, current = assets["fiscal_periods"]
        self.assertEqual((previous["year"], previous["column"], previous["cell"]), (2036, 9, "I25"))
        self.assertEqual((current["year"], current["header_cell"], current["cell"]), (2037, "K24", "K25"))
        self.assertEqual(current["period_source"], {"sheet": "Profil operasi", "cell": "K16"})
        self.assertEqual(current["value_rp_billion"], "2.41")
        checks = [c["metadata"]["accounting_check"] for c in chunks if "accounting_check" in c.get("metadata", {})]
        self.assertEqual({c["year"] for c in checks}, {2036, 2037})
        self.assertEqual(next(c for c in checks if c["year"] == 2037)["cells"]["assets"]["ref"], "K25")

    def test_renaming_resaving_and_changing_input_changes_only_source_evidence(self):
        original = _bytes(_statement())
        before, _ = extract("version-one.xlsx", original)
        reopened = load_workbook(io.BytesIO(original))
        payload = _bytes(reopened)
        after, _ = extract("totally-different-name.xlsx", payload)
        self.assertEqual(before, after)
        reopened.worksheets[0].title = "A new label"
        reopened.worksheets[1].title = "Different statement name"
        renamed, _ = extract("different-name.xlsx", _bytes(reopened))
        self.assertEqual(_fiscal(renamed)[0]["fiscal_periods"][1]["period_source"]["sheet"], "A new label")
        self.assertEqual(_fiscal(renamed)[0]["sheet"], "Different statement name")
        revised, _ = extract("version-one.xlsx", _bytes(_statement(start=32, offset=16, year=2044, amount=919)))
        asset = _fiscal(revised)[0]
        self.assertEqual(asset["rows"], [["1730", "", "919"]])
        self.assertEqual(asset["fiscal_periods"][1]["cell"], "S43")
        self.assertEqual(asset["fiscal_periods"][1]["year"], 2044)

    def test_large_workbook_keeps_late_metadata_not_partial_native_tables(self):
        book = Workbook()
        sheet = book.active
        sheet.title = "Large native table"
        sheet.append(["Location", "Count"])
        for row in range(1, 1300):
            sheet.append([f"{row} " + ("long annotation " * 17), row])
        late = book.create_sheet("Tail of records")
        late["BB982"] = "Currency: EUR"
        late["BB991"] = "Date of issuance"
        late["BE991"] = date(2081, 4, 9)
        late["BB995"] = "Unit of measure"
        late["BF995"] = "thousands"
        chunks, warnings = extract("large.xlsx", _bytes(book))
        values = {f["kind"]: f for f in _fields(chunks)}
        self.assertLessEqual(len(chunks), MAX_CHUNKS)
        self.assertEqual(values["date"]["value_cell"], "BE991")
        self.assertEqual(values["currency"]["label_cell"], "BB982")
        self.assertEqual(values["currency"]["value_cell"], "BB982")
        self.assertEqual(values["unit"]["value_cell"], "BF995")
        self.assertTrue(any("Large native table" in w and "batas indeks" in w for w in warnings))
        self.assertFalse(any((c.get("grid") or {}).get("sheet") == sheet.title for c in chunks))

    def test_metadata_remains_searchable_inside_oversized_sheet(self):
        book = Workbook()
        sheet = book.active
        sheet.title = "Tanpa format"
        sheet["B1"], sheet["C1"], sheet["B2"], sheet["C2"] = "Measurement", "Count", "Sample", 74
        sheet["D6501"], sheet["H6501"] = "Tanggal diterbitkan", date(2062, 6, 10)
        sheet["D6506"], sheet["K6506"] = "Satuan", "kilogram"
        chunks, warnings = extract("raw.xlsx", _bytes(book))
        self.assertTrue(any("Tabel dilewati" in w for w in warnings))
        self.assertEqual({f["value_cell"] for f in _fields(chunks)}, {"H6501", "K6506"})
        self.assertTrue(all(c.get("grid") is None for c in chunks))

    def test_named_columns_are_optional_and_years_can_be_explicit(self):
        book = Workbook()
        sheet = book.active
        sheet.title = "Random holdings"
        sheet["K22"] = "Reporting units: USD thousands"
        for cell, value in {"I60": "Metric", "J60": "FY 2070", "L60": 2073, "N60": "Fiscal year 2085",
                            "I61": "Operating earnings", "J61": 11, "L61": 12, "N61": 14}.items():
            sheet[cell] = value
        chunks, _ = extract("whatever.xlsx", _bytes(book))
        grid, = _fiscal(chunks)
        self.assertNotIn("fiscal_entity", grid)
        self.assertEqual(grid["source_unit"], "USD thousand")
        self.assertEqual(grid["rows"], [["11", "", "12", "", "14"]])
        self.assertEqual([p["year"] for p in grid["fiscal_periods"]], [2070, 2073, 2085])
        self.assertTrue(all("value_rp_billion" not in p for p in grid["fiscal_periods"]))

    def test_conflicting_declarations_do_not_guess_period_or_unit(self):
        book = _statement()
        conflict = book.create_sheet("Another declaration")
        conflict["E14"], conflict["L14"] = "Reporting currency", "USD"
        chunks, _ = extract("ambiguous.xlsx", _bytes(book))
        self.assertEqual(_fiscal(chunks), [])
        self.assertEqual({f["value"] for f in _fields(chunks) if f["kind"] == "currency"}, {"Indonesian Rupiah (IDR)", "USD"})

    def test_ordinary_typed_columns_do_not_become_worksheet_metadata(self):
        book = Workbook()
        sheet = book.active
        sheet.append(["Date", "Currency", "Unit"])
        sheet.append([date(2034, 5, 1), "USD", "kg"])
        sheet.append([date(2034, 5, 2), "EUR", "m³"])
        chunks, _ = extract("measurements.xlsx", _bytes(book))
        self.assertEqual(_fields(chunks), [])
        self.assertEqual(_fiscal(chunks), [])

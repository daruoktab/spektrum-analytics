"""CSV separator detection and tabular parsing regressions."""

import unittest

from .ingest import extract


class CsvDialectTests(unittest.TestCase):
    def assert_table(self, text, header, rows, *, name="data.csv"):
        chunks, warnings = extract(name, text.encode())
        grids = [chunk["grid"] for chunk in chunks]
        self.assertTrue(grids)
        for grid in grids:
            self.assertEqual(grid["header"], header)
        self.assertEqual([row for grid in grids for row in grid["rows"]], rows)
        return warnings

    def test_header_comma_does_not_outvote_consistent_semicolon_rows(self):
        for name_header in ("Nama, lengkap", "Nama, lengkap, resmi"):
            with self.subTest(name_header=name_header):
                self.assert_table(
                    f"{name_header};Pendapatan\nAndi;12\nBudi;34",
                    [name_header, "Pendapatan"],
                    [["Andi", "12"], ["Budi", "34"]],
                )

    def test_quoted_native_delimiters_and_multiline_fields(self):
        for separator, other in ((",", ";"), (";", ",")):
            with self.subTest(separator=separator):
                header = f"Nama{separator} lengkap"
                note = f"Andi{separator} A{other} B\n(lanjutan)"
                self.assert_table(
                    f'\n"{header}"{separator}Pendapatan\r\n'
                    f'"{note}"{separator}12\r\nBudi{separator}34',
                    [header, "Pendapatan"],
                    [[note, "12"], ["Budi", "34"]],
                )

    def test_a_ragged_row_does_not_override_a_consistent_majority(self):
        self.assert_table(
            "Nama, lengkap;Pendapatan\nAndi;12\nBelum ada\nBudi;34",
            ["Nama, lengkap", "Pendapatan"],
            [["Andi", "12"], ["Belum ada"], ["Budi", "34"]],
        )

    def test_one_column_keeps_punctuation_when_semicolon_evidence_is_weak(self):
        self.assert_table(
            'Catatan; contoh\n"Jakarta, Indonesia"\nBandung',
            ["Catatan; contoh"],
            [["Jakarta, Indonesia"], ["Bandung"]],
        )

    def test_tsv_uses_tabs_even_with_consistent_commas_and_semicolons(self):
        self.assert_table(
            'Nama, lengkap; resmi\tPendapatan\nAndi, A; B\t12\nBudi, C; D\t34',
            ["Nama, lengkap; resmi", "Pendapatan"],
            [["Andi, A; B", "12"], ["Budi, C; D", "34"]],
            name="data.tsv",
        )

    def test_equally_consistent_dialects_default_to_comma_and_warn(self):
        warnings = self.assert_table(
            "Nama; lengkap; resmi,Pendapatan\nAndi; A; B,12\nBudi; C; D,34",
            ["Nama; lengkap; resmi", "Pendapatan"],
            [["Andi; A; B", "12"], ["Budi; C; D", "34"]],
        )
        self.assertTrue(any("Pemisah CSV ambigu" in warning for warning in warnings))

    def test_later_rows_are_parsed_but_do_not_change_the_sampled_separator(self):
        prefix = [f"Nama {i};{i}" for i in range(31)]
        suffix = [f"Nama {i},{i}" for i in range(31, 70)]
        self.assert_table(
            "\n".join(["Nama, lengkap;Pendapatan", *prefix, *suffix]),
            ["Nama, lengkap", "Pendapatan"],
            [row.split(";") for row in prefix] + [[row] for row in suffix],
        )

"""Generic native charts must preserve an exact passage and cell per plotted value."""

import unittest
from unittest.mock import Mock

from .passage_identity import MAX_PACKED_PASSAGES, passage_source_key
from .upload_charts import PlotColumns, _read_plot, annual_result


class NativeProvenanceTest(unittest.TestCase):
    def setUp(self):
        self.store = Mock()
        self.params = {"scope": "mine", "docs": ["d"]}
        self.names = {"d": "metrics.xlsx"}
        self.schema = {"doc": "d", "name": "Table", "columns": ["Year", "Count", "Area"]}

    def block(self, ordinal, first, rows):
        return {
            "ordinal": ordinal, "doc": "d", "location": f"Sheet Data rows {first}+",
            "body": str(rows), "method": "tabel",
            "grid": {
                "header": self.schema["columns"], "first": first, "first_column": 26,
                "sheet": "Data", "rows": rows,
            },
        }

    def plot(self, blocks, **kwargs):
        self.store.query.return_value = blocks
        plan = PlotColumns(table_id="T1", x="Year", y="Count", kind="line", **kwargs)
        return _read_plot(self.store, self.params, self.names, self.schema, plan)

    def annual(self, blocks, through):
        self.store.query.return_value = blocks
        return annual_result(self.store, self.params, self.names, self.schema,
                             "Year", "Count", through, False, lang="en")

    def test_plot_tracks_selected_windows_and_physical_column_not_header_index(self):
        blocks = [
            self.block(2, 5, [["2001", "9", "B"]]),
            self.block(3, 6, [["2001", "12", "A"], ["2002", "13", "A"]]),
            self.block(6, 8, [["2003", "14", "A"]]),
        ]
        chart = self.plot(blocks, filter_column="Area", filter_value="A")
        self.assertEqual((chart["ordinal"], chart["ordinals"]), (3, [3, 6]))
        self.assertEqual([(p["ordinal"], p["row"], p["column"], p["cell"]) for p in chart["points"]],
                         [(3, 6, 27, "Data!AA6"), (3, 7, 27, "Data!AA7"), (6, 8, 27, "Data!AA8")])

    def test_sorted_annual_points_resolve_to_every_window_but_no_later_windows(self):
        # 2002 is neither first, last, previous, nor peak. Its window must still be cited.
        blocks = [self.block(i, 15+i, [[str(year), str(value), "A"]])
                  for i, (year, value) in enumerate([(2007, 1), (2003, 5), (2001, 99),
                                                     (2004, 4), (2002, 5), (2005, 8)])]
        result = self.annual(blocks, 2005)
        chart = result["chart"]
        self.assertEqual(chart["ordinal"], 2)
        self.assertEqual(chart["ordinals"], [2, 4, 1, 3, 5])
        self.assertEqual(result["used"], [1, 2, 3, 4, 5])
        self.assertEqual([e["ordinal"] for e in result["evidence"]], chart["ordinals"])
        for point, source in zip(chart["points"], result["evidence"], strict=True):
            self.assertEqual((point["ordinal"], point["evidence_id"], point["source_key"]),
                             (source["ordinal"], source["id"], passage_source_key(source)))
            self.assertEqual(point["cell"], f"Data!AA{blocks[source['ordinal']]['grid']['first']}")
            self.assertNotIn("grid", source)
        self.store.query.assert_called_once()  # facts and cited passage bodies share one read

    def test_repeated_annual_window_retains_one_citation_even_after_sort(self):
        blocks = [self.block(8, 9, [["2010", "1", "A"], ["2012", "3", "A"]]),
                  self.block(9, 11, [["2011", "2", "A"]])]
        result = self.annual(blocks, None)
        self.assertEqual(result["used"], [1, 2])
        self.assertEqual([(p["label"], p["ordinal"], p["evidence_id"])
                          for p in result["chart"]["points"]],
                         [("2010", 8, 1), ("2011", 9, 2), ("2012", 8, 1)])

    def test_limits_apply_to_the_selected_points_not_the_full_year_table(self):
        blocks = [self.block(i, 2+i, [[str(2000+i), str(i), "A"]])
                  for i in range(MAX_PACKED_PASSAGES+1)]
        self.assertIsNotNone(self.plot(blocks[:-1]))
        self.assertIsNone(self.plot(blocks))
        self.assertNotIn("chart", self.annual(blocks, None))
        sliced = self.annual(blocks, 2000+MAX_PACKED_PASSAGES-1)
        self.assertEqual(len(sliced["evidence"]), MAX_PACKED_PASSAGES)
        self.assertEqual(sliced["chart"]["ordinals"], list(range(MAX_PACKED_PASSAGES)))
        one = self.annual(blocks, 2000)
        self.assertNotIn("chart", one)
        self.assertEqual([e["ordinal"] for e in one["evidence"]], [0])
        before = self.annual(blocks, 1999)
        self.assertEqual(before["evidence"], [])
        self.assertIn("starts in 2000", before["text"])

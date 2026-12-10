"""Exercise the storage primitive without a preloaded index or fixture files."""

import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from .store import EvidenceQueryError, EvidenceStore


class StoreTest(unittest.TestCase):
    def test_empty_store_contains_no_datasources(self):
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        info = store.query(
            "DEFINE NAMESPACE IF NOT EXISTS spektrum; "
            "DEFINE DATABASE IF NOT EXISTS portfolio; INFO FOR DB;"
        )
        self.assertEqual(info["tables"], {})
        self.assertFalse(hasattr(store, "load"))

    def test_parallel_parameterized_reads(self):
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        store.query("FOR $value IN $values { CREATE type::record('recorded',$value) SET value=$value; };", {"values": list(range(6))})

        def read(value):
            return store.query("SELECT VALUE value FROM recorded WHERE value = $value", {"value": value})

        values = [2, 1, 5, 0, 4, 3] * 2
        with ThreadPoolExecutor(max_workers=4) as pool:
            self.assertEqual(list(pool.map(read, values)), [[n] for n in values])

    def test_persistence_and_failed_transaction(self):
        with tempfile.TemporaryDirectory() as folder:
            location = Path(folder) / "db"
            store = EvidenceStore(location)
            try:
                store.query("CREATE item:retained SET value=$value", {"value": "entered during this test"})
                with self.assertRaises(EvidenceQueryError):
                    store.query("BEGIN TRANSACTION; CREATE item:aborted; THROW 'rollback'; COMMIT TRANSACTION;")
            finally:
                store.close()
            store = EvidenceStore(location)
            try:
                self.assertEqual(store.query("SELECT VALUE value FROM item"), ["entered during this test"])
                self.assertEqual(store.query("SELECT * FROM item:aborted"), [])
            finally:
                store.close()

    def test_database_supports_linked_temporal_queries_without_seed(self):
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        points = [
            {"at": "2031-03-03T00:00:00Z", "value": 11},
            {"at": "2031-03-01T00:00:00Z", "value": 2},
            {"at": "2031-03-02T00:00:00Z", "value": 7},
        ]
        store.query(
            "DEFINE TABLE observed TYPE RELATION IN series OUT reading ENFORCED; "
            "CREATE series:input; "
            "FOR $point IN $points { "
            " LET $at = <datetime>$point.at; "
            " LET $id = type::record('reading', [$at]); "
            " CREATE $id SET observed_at=$at, measurement=$point.value; "
            " RELATE series:input->observed->$id; "
            "};",
            {"points": points},
        )
        result = store.query(
            "LET $linked = (SELECT VALUE ->observed->reading.id FROM ONLY series:input); "
            "SELECT measurement, observed_at FROM reading WHERE id IN $linked "
            "AND observed_at >= <datetime>$start AND observed_at <= <datetime>$end ORDER BY observed_at;",
            {"start": points[1]["at"], "end": points[2]["at"]},
        )
        self.assertEqual([row["measurement"] for row in result], [2, 7])

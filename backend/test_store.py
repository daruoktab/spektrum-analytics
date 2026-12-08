"""Regression checks for persistence, graph provenance and citation retrieval."""

import json
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import Mock

from .agent import run
from .build import INDEX
from .schema import Ask, Interpretation, Plan
from .store import EvidenceStore
from .tools import EvidenceTools


class StoreTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.seed = INDEX / "evidence.json"
        cls.store = EvidenceStore(None)
        cls.addClassCleanup(cls.store.close)
        cls.store.load(cls.seed)

    def test_graph_and_chunk_import(self):
        seed = json.loads(self.seed.read_bytes())
        rows = self.store.query(
            "SELECT file,page,body,extraction,publicationYear,ordinal,ticker FROM chunk ORDER BY ordinal"
        )
        keys = rows[0].keys()
        self.assertEqual(rows, [{k: row[k] for k in keys} for row in seed["chunks"]])
        for table, expected in (
            ("fact", 70),
            ("issuer", 5),
            ("document", 10),
            ("published", 10),
            ("sourced_from", 70),
            ("contains_chunk", 68),
        ):
            self.assertEqual(
                self.store.query(f"SELECT count() AS n FROM {table} GROUP ALL"),
                [{"n": expected}],
            )
        actual = self.store.query(
            "SELECT ticker,file, ->sourced_from->document<-published<-issuer.ticker AS issuers FROM fact"
        )
        self.assertTrue(all(row["issuers"] == [row["ticker"]] for row in actual))

    def test_persistence_and_failed_transaction(self):
        with tempfile.TemporaryDirectory() as root:
            folder = Path(root)
            seed = json.loads(self.seed.read_bytes())
            seed["chunks"][0]["page"] = 0
            broken = folder / "invalid.json"
            broken.write_text(json.dumps(seed), encoding="utf8")
            db = EvidenceStore(folder / "persistent")
            try:
                with self.assertRaises(RuntimeError):
                    db.load(broken)
                self.assertEqual(db.database, "portfolio")
                db.load(self.seed)
            finally:
                db.close()
            db = EvidenceStore(folder / "persistent")
            try:
                db.load(self.seed)
                with self.assertRaises(RuntimeError):
                    db.load(broken)
                self.assertEqual(
                    db.query("SELECT count() AS n FROM fact GROUP ALL"), [{"n": 70}]
                )
            finally:
                db.close()

    def test_parallel_reads(self):
        def read(ticker):
            tools = EvidenceTools(self.store)
            p = Plan(intent="overview", ticker=ticker, year=2025, metric="assets")
            return tools.financial(p)[0]["ticker"]

        tickers = ["EXCL", "MTEL", "TLKM", "TBIG", "ISAT"] * 3
        with ThreadPoolExecutor(max_workers=4) as pool:
            self.assertEqual(list(pool.map(read, tickers)), tickers)

    def test_rank_changes_and_missing_year(self):
        plan = Plan(
            intent="ranking",
            ranking_basis="change",
            ticker="MTEL",
            year=2025,
            metric="revenue",
        )
        model = Mock(routing={}, decide=Mock(return_value=plan))
        out = run(
            Ask(context=plan, question="Urutkan perubahan pendapatan"),
            model,
            self.store,
        )
        self.assertEqual(out["result"]["items"][0], ["EXCL", "8.054,363"])
        self.assertEqual(out["result"]["items"][-1], ["TLKM", "-3.225"])
        self.assertEqual(len(out["result"]["citations"]), 10)
        model.decide.return_value = plan.model_copy(update={"year": 2024})
        missing = run(Ask(context=plan, question="Kalau FY2024?"), model, self.store)
        self.assertFalse(missing["result"]["items"])
        self.assertIn("belum tersedia", missing["result"]["text"])

    def test_wrong_year_in_model_commentary(self):
        plan = Plan(intent="investigate", ticker="EXCL", year=2025, metric="revenue")
        model = Mock(routing={}, decide=Mock(return_value=plan))
        model.explain.return_value = Interpretation(
            commentary="Paparan manajemen tahun 2025 membahas jaringan.",
            evidence_ids=[1],
        )
        out = run(
            Ask(context=plan, question="Pendapatan dan jaringan"), model, self.store
        )
        self.assertIn("tahun terbit", out["result"]["notes"][0])

    def test_retrieval_targets(self):
        for ticker, question, page, snippet in [
            ("EXCL", "Berapa EBITDA normalisasi?", 10, "20.138"),
            ("MTEL", "Apa strategi energi PaaS?", 3, "energi"),
            ("TLKM", "Bagaimana tahap InfraNexia?", 9, "2025"),
        ]:
            with self.subTest(ticker=ticker):
                plan = Plan(
                    intent="document", ticker=ticker, metric="revenue", year=2025
                )
                tools = EvidenceTools(self.store)
                hits = tools.search(Ask(question=question, context=plan), plan)
                self.assertTrue(
                    any(
                        h["page"] == page and snippet in h["body"].lower() for h in hits
                    )
                )
                self.assertEqual(len(tools.trace), 2)
                self.assertTrue(all(row["rows"] > 0 for row in tools.trace))
        self.assertEqual(tools.search(Ask(question="xyzzyq", context=plan), plan), [])

    def test_two_issuer_citations(self):
        plan = Plan(
            intent="document", ticker="EXCL", peer="MTEL", metric="revenue", year=2025
        )
        model = Mock(routing={}, decide=Mock(return_value=plan))
        model.explain.return_value = Interpretation(
            commentary="Menurut paparan.", evidence_ids=[1]
        )
        out = run(
            Ask(
                context=plan, question="Bandingkan pendapatan EXCL dan MTEL di paparan"
            ),
            model,
            self.store,
        )
        self.assertIn("kedua emiten", out["result"]["notes"][0])
        refs = out["trail"]["pages"]
        self.assertEqual({r["ticker"] for r in refs}, {"EXCL", "MTEL"})
        i = next(i for i, r in enumerate(refs, 1) if r["ticker"] == "MTEL")
        replay = run(
            Ask(context=plan, question=f"Buka sumber [{i}]", trail=out["trail"]),
            model,
            self.store,
        )
        self.assertTrue(replay["result"]["citations"])
        self.assertTrue(
            all(c["file"] == refs[i - 1]["file"] for c in replay["result"]["citations"])
        )
        model.decide.assert_called_once()

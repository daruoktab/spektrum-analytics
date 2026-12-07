"""Offline checks against the portable database, without Gemini calls."""

import json
import sqlite3
import unittest
from unittest.mock import Mock

from .agent import run
from .build import DOCS, INDEX
from .gemini import DecisionAgent
from .schema import Ask, Interpretation, Plan


class EngineTest(unittest.TestCase):
    path = INDEX / "spektrum.sqlite"

    def ask(self, intent, question="pendapatan EBITDA menurut paparan", **kw):
        scope = {"ticker": "EXCL", "metric": "revenue", "year": 2025}
        plan = Plan(**(scope | {"intent": intent} | kw))
        model = Mock()
        model.decide.return_value = plan
        model.explain.return_value = Interpretation(
            commentary="Konteks dari paparan.", evidence_ids=[1]
        )
        out = run(
            Ask(question=question, context=Plan(**scope, intent="overview")),
            model,
            self.path,
        )
        return out, model

    def test_workbooks(self):
        expected = json.loads((DOCS / "financials.json").read_text())
        with sqlite3.connect(self.path) as conn:
            conn.row_factory = sqlite3.Row
            rows = {
                (r["ticker"], r["year"], r["metric"]): dict(r)
                for r in conn.execute("SELECT * FROM facts")
            }
        self.assertEqual(len(rows), len(expected))
        for f in expected:
            for name, v in rows[f["ticker"], f["year"], f["metric"]].items():
                self.assertEqual(v, f[name])

    def test_numeric(self):
        for intent in ("overview", "compare", "peer", "ranking"):
            with self.subTest(intent=intent):
                out, m = self.ask(
                    intent, **({"peer": "MTEL"} if intent == "peer" else {})
                )
                m.explain.assert_not_called()
                self.assertIn("?", out["trace"][0]["sql"])
                self.assertTrue(out["result"]["citations"])
        self.assertEqual(self.ask("compare")[0]["result"]["items"][2][1], "8.054,363")

    def test_pages(self):
        out, _ = self.ask("document", ticker="MTEL", document_tool="page", page=3)
        self.assertTrue(
            any(
                c["page"] == 3 and "energi" in c["body"].lower() and "ocr" in c["title"]
                for c in out["result"]["citations"]
            )
        )
        out, m = self.ask("document", document_tool="page", page=9999)
        m.explain.assert_not_called()
        self.assertFalse(out["result"]["citations"])

    def test_agent_contract(self):
        for intent, kw in [
            ("unknown", {}),
            ("document", {"document_tool": "catalog"}),
            ("investigate", {"ticker": "ISAT"}),
        ]:
            out, m = self.ask(intent, **kw)
            m.explain.assert_not_called()
        out, m = self.ask("investigate")
        self.assertEqual(len(out["trace"]), 2)
        self.assertIn(10, [c.get("page") for c in out["result"]["citations"]])
        m.explain.assert_called_once()
        agent = object.__new__(DecisionAgent)
        agent.router = "example"
        agent.generate = Mock(return_value=out["plan"])
        agent.decide(
            Ask(context=Plan.model_validate(out["plan"]), question="Kalau MTEL?")
        )
        self.assertEqual(len(agent.generate.call_args.args), 4)

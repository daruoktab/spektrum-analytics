"""Offline checks against the portable database, without Gemini calls."""

import json
import unittest
from typing import Any
from unittest.mock import Mock, patch

import httpx2
from google import genai
from google.genai import types
from google.genai.decisions import ChoiceAnswer

from . import configure, prompts
from .agent import run
from .build import DOCS, INDEX, fiscal_columns
from .gemini import DecisionAgent, ProviderUnavailable
from .schema import Ask, Interpretation, Plan
from .store import EvidenceStore


class EngineTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.path = EvidenceStore(None)
        cls.addClassCleanup(cls.path.close)
        cls.path.load(INDEX / "evidence.json")

    def ask(self, intent, question="pendapatan EBITDA menurut paparan", **kw):
        scope: dict[str, Any] = {"ticker": "EXCL", "metric": "revenue", "year": 2025}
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
        rows = {
            (r["ticker"], r["year"], r["metric"]): r
            for r in self.path.query(
                "SELECT ticker,year,metric,value,raw,sheet,cell,label,sourceUnit FROM fact"
            )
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
                self.assertIn("$", out["trace"][0]["sql"])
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
        self.assertEqual(len(out["trace"]), 3)
        self.assertIn(10, [c.get("page") for c in out["result"]["citations"]])
        m.explain.assert_called_once()

    def test_decisions_and_hydrogen(self):
        plan = Plan(intent="overview", ticker="MTEL", metric="revenue", year=2025)
        ask = Ask(context=plan, question="Berapa pendapatan MTEL?")
        with (
            patch.dict("os.environ", GEMINI_API_KEY="offline"),
            patch("backend.gemini.genai.Client") as client,
        ):
            agent = DecisionAgent()
            sdk = client.return_value.__enter__.return_value
            decision = ChoiceAnswer(
                choice="overview", confidence=0.96, probabilities={"overview": 0.96}
            )
            sdk.decisions.create.return_value.answers = {"route": decision}
            sdk.models.generate_content.return_value.text = plan.model_dump_json()
            self.assertEqual(agent.decide(ask), plan)
            self.assertEqual(
                sdk.decisions.create.call_args.kwargs["model"], configure.DECISION_MODEL
            )
            self.assertEqual(
                sdk.models.generate_content.call_args.kwargs["model"],
                configure.FAST_MODEL,
            )
            client.assert_called_once()
            self.assertEqual(
                client.call_args.kwargs["http_options"].retry_options.attempts, 2
            )
            self.assertIn("llm", sdk.decisions.create.call_args.kwargs["questions"])
            self.assertIn("lang", sdk.decisions.create.call_args.kwargs["questions"])
            self.assertEqual(agent.language, "id")
            self.assertEqual(agent.routing["language"], "id")
            sdk.models.generate_content.return_value.text = Interpretation(
                commentary="Penjelasan [1].", evidence_ids=[1]
            ).model_dump_json()
            agent.explain("{}")
            self.assertEqual(
                sdk.models.generate_content.call_args.kwargs["model"],
                configure.SYNTHESIS_MODEL,
            )
            # Dynamic LLM tier and language selection driven by Decision 1.
            for tier, expected_model in (
                ("fast", configure.FAST_MODEL),
                ("hydrogen", configure.HYDROGEN_MODEL),
            ):
                for lang in ("id", "en"):
                    sdk.decisions.create.return_value.answers = {
                        "route": ChoiceAnswer(
                            choice="overview", confidence=0.96, probabilities={"overview": 0.96}
                        ),
                        "llm": ChoiceAnswer(
                            choice=tier, confidence=0.92, probabilities={tier: 0.92}
                        ),
                        "lang": ChoiceAnswer(
                            choice=lang, confidence=0.95, probabilities={lang: 0.95}
                        ),
                    }
                    sdk.models.generate_content.return_value.text = plan.model_dump_json()
                    self.assertEqual(agent.decide(ask), plan)
                    self.assertEqual(
                        sdk.models.generate_content.call_args.kwargs["model"],
                        expected_model,
                    )
                    self.assertEqual(
                        sdk.models.generate_content.call_args.kwargs["config"].system_instruction,
                        prompts.corpus_router_prompt(lang),
                    )
                    self.assertEqual(agent.language, lang)
                    self.assertEqual(agent.routing["language"], lang)
                    self.assertEqual(agent.routing["generative_model"], expected_model)
                    sdk.models.generate_content.return_value.text = Interpretation(
                        commentary="Explanation [1]." if lang == "en" else "Penjelasan [1].",
                        evidence_ids=[1],
                    ).model_dump_json()
                    agent.explain("{}")
                    self.assertEqual(
                        sdk.models.generate_content.call_args.kwargs["model"],
                        expected_model,
                    )
                    self.assertEqual(
                        sdk.models.generate_content.call_args.kwargs["config"].system_instruction,
                        prompts.corpus_explain_prompt(lang),
                    )
            sdk.decisions.create.return_value.answers = {
                "route": decision,
                "lang": ChoiceAnswer(choice="fr", confidence=0.9, probabilities={"fr": 0.9}),
            }
            with self.assertRaises(ProviderUnavailable):
                agent.decide(ask)
            sdk.decisions.create.return_value.answers = {"route": decision}
            decision.choice = "unknown"
            self.assertEqual(agent.decide(ask).intent, "unknown")
            decision.choice = "overview"
            sdk.models.generate_content.return_value.text = None
            with self.assertRaises(ProviderUnavailable):
                agent.decide(ask)

    def test_decisions_sdk_errors_and_invalid_answers_signal_fallback(self):
        plan = Plan(intent="overview", ticker="MTEL", metric="revenue", year=2025)
        ask = Ask(context=plan, question="Berapa pendapatan MTEL?")
        for status, body in (
            (429, {"error": {"message": "quota exceeded"}}),
            (200, {"answers": {"route": {"type": "unsupported"}}}),
        ):
            with (
                self.subTest(status=status),
                patch.dict("os.environ", GEMINI_API_KEY="offline", MODEL_ID="offline"),
                httpx2.Client(
                    transport=httpx2.MockTransport(
                        lambda request, status=status, body=body: httpx2.Response(
                            status, json=body
                        )
                    )
                ) as http,
            ):
                sdk = genai.Client(
                    api_key="offline",
                    http_options=types.HttpOptions(
                        httpx_client=http,
                        retry_options=types.HttpRetryOptions(attempts=1),
                    ),
                )
                agent = DecisionAgent()
                with (
                    patch.object(agent, "client", return_value=sdk),
                    self.assertRaises(ProviderUnavailable),
                ):
                    agent.decide(ask)

    def test_header_periods(self):
        self.assertEqual(
            fiscal_columns(
                ["PriorYearDuration", "CurrentYearDuration"], [2025, 2024], "3312000"
            ),
            [(1, 2024), (2, 2025)],
        )
        with self.assertRaises(ValueError):
            fiscal_columns(["CurrentYearDuration"] * 2, [2025, 2024], "3312000")

    def test_excel_pdf_followup(self):
        out, model = self.ask("compare")

        def follow(question, previous):
            return run(
                Ask(
                    question=question, context=previous["plan"], trail=previous["trail"]
                ),
                model,
                self.path,
            )

        model.decide.return_value = Plan(**(out["plan"] | {"intent": "document"}))
        pdf = follow("Apa kata paparan soal angka tadi?", out)
        self.assertTrue(pdf["trail"]["pages"])
        self.assertEqual(pdf["result"]["items"], out["result"]["items"])
        page = follow("Buka sumber [1]", pdf)
        self.assertEqual(page["trail"]["pages"][0], pdf["trail"]["pages"][0])
        excel = follow("Kembali ke Excel tadi", page)
        self.assertEqual(excel["result"], out["result"])
        self.assertEqual(model.decide.call_count, 2)
        self.assertEqual(model.explain.call_count, 1)
        self.assertEqual(follow("Buka sumber [99]", pdf)["plan"]["intent"], "unknown")

    def test_ranking_followup(self):
        ranking, model = self.ask("ranking")
        plan = Plan(**(ranking["plan"] | {"intent": "document"}))
        model.decide.return_value = plan

        def follow(q):
            return run(
                Ask(question=q, context=ranking["plan"], trail=ranking["trail"]),
                model,
                self.path,
            )

        self.assertEqual(
            follow("Apa isi paparan emiten tadi?")["plan"]["intent"], "unknown"
        )
        winner = follow("Cari pendapatan di paparan emiten tertinggi tadi")
        self.assertEqual(winner["plan"]["ticker"], ranking["result"]["items"][0][0])
        self.assertEqual(winner["trail"]["excel"], ranking["trail"]["excel"])
        model.decide.return_value = plan.model_copy(update={"ticker": "MTEL"})
        named = follow("Cari pendapatan di paparan Mitratel tadi")
        self.assertEqual(named["plan"]["intent"], "document")
        self.assertEqual(named["plan"]["ticker"], "MTEL")

        model.decide.return_value = plan.model_copy(update={"peer": "MTEL"})
        winner = follow("Cari pendapatan di paparan emiten tertinggi tadi")
        self.assertNotIn("peer", winner["plan"])

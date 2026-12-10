import os
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from google.genai.decisions import ChoiceAnswer

from . import configure, prompts, upload_charts, upload_tables, uploads
from .store import EvidenceStore
from .upload_charts import PlotColumns


class ChartToolTest(unittest.TestCase):
    def setUp(self):
        self.store = EvidenceStore(None)
        self.addCleanup(self.store.close)
        uploads.initialize(self.store)
        data = b"Periode,Area,Unit\nQ1,A,12\nQ1,B,75\nQ2,A,33\nSubtotal,A,45"
        self.doc = uploads.save(self.store, "mine", "hasil.csv", data, False)["doc"]
        self.filename = "hasil.csv"
        self.plan = PlotColumns(
            table_id="T1",
            x="Periode",
            y="Unit",
            kind="line",
            filter_column="Area",
            filter_value="A",
        )

    def plot(self, plan, owner="mine"):
        with patch.object(upload_charts, "choose_plot", return_value=plan):
            return upload_charts.chart_for_question(
                self.store,
                {"scope": owner, "docs": [self.doc]},
                {self.doc: self.filename},
                "Bagaimana tren unit untuk area A?",
                "",
                [],
                None,
            )

    def test_scope_filters_and_verified_values(self):
        chart = self.plot(self.plan)
        self.assertEqual(
            chart["points"],
            [
                {"label": "Q1", "value": "12", "row": 2, "column": 3, "cell": "C2", "ordinal": 0},
                {"label": "Q2", "value": "33", "row": 4, "column": 3, "cell": "C4", "ordinal": 0},
            ],
        )
        self.assertEqual(chart["doc"], self.doc)
        self.assertIsNone(self.plot(self.plan, owner="elsewhere"))
        for args in (
            {"table_id": "T9"},
            {"y": "Rekayasa"},
            {"filter_column": "", "filter_value": ""},
        ):
            self.assertIsNone(self.plot(self.plan.model_copy(update=args)))
        self.assertIsNone(self.plot(None))

    def test_category_with_total_prefix_remains_a_plotted_point(self):
        content = b'Area,Count,Type\nTotal Logistics,12,A\nEast Dock,8,A\nGrand Total,20,A'
        self.filename = 'shipments.csv'
        self.doc = uploads.save(self.store, 'mine', self.filename, content, False)['doc']
        plan = PlotColumns(table_id='T1', x='Area', y='Count', kind='bar', filter_column='Type', filter_value='A')
        points = self.plot(plan)['points']
        self.assertEqual([(p['label'], p['value'], p['cell']) for p in points], [
            ('Total Logistics', '12', 'B2'), ('East Dock', '8', 'B3'),
        ])

    def test_local_trend_reads_current_selection_in_year_order(self):
        question = "Jelaskan tren pendapatan menurut tahun pada tabel ini."

        def upload(name, data):
            return uploads.save(self.store, "mine", name, data.encode(), False)["doc"]

        def ask(*docs, prompt=question):
            with patch.object(
                uploads, "client", side_effect=AssertionError("Unexpected cloud call")
            ):
                return uploads.answer(
                    self.store,
                    "mine",
                    uploads.Question(
                        question=prompt, documents=list(docs), cloud=False
                    ),
                )

        a = upload(
            "baru.csv", "Tahun,Pendapatan miliar Rp\n2025,120\n2023,100\n2024,150"
        )
        b = upload("revisi.csv", "Tahun,Pendapatan miliar Rp\n2024,0\n2025,350")
        answer = ask(self.doc, a)
        self.assertEqual([p["row"] for p in answer["chart"]["points"]], [3, 4, 2])
        self.assertEqual(answer["used"], [1])
        self.assertEqual(answer["evidence"][0]["doc"], a)
        self.assertIn("turun 30 (20%)", answer["text"])
        self.assertIn("naik 350.", ask(b)["text"])
        small_change = upload(
            "stabil.csv", "Tahun,Pendapatan miliar Rp\n2024,75012\n2025,75013"
        )
        self.assertIn("naik 1 (kurang dari 0,01%)", ask(small_change)["text"])
        self.assertNotIn("chart", ask(a, b))
        self.assertNotIn("chart", ask(a, prompt=question[:-1] + " untuk area A."))
        volume = upload("asing.csv", "Year,Volume\n2030,721\n2029,412")
        self.assertIn(
            "naik 309 (75%)",
            ask(volume, prompt="Bagaimana tren volume per tahun?")["text"],
        )

    def test_decision_dispatches_paraphrases_without_matching_local_patterns(self):
        doc = uploads.save(
            self.store, "mine", "panen.csv", b"Tahun,Karung\n2023,10\n2024,15", False
        )["doc"]

        def run(question, action):
            with (
                patch.dict(os.environ, GEMINI_API_KEY="offline"),
                patch.object(uploads, "client") as factory,
            ):
                sdk = factory.return_value.__enter__.return_value

                def choose(**kwargs):
                    choices = kwargs["questions"]
                    selected = {
                        "action": action,
                        "column": next(
                            k
                            for k, v in choices["column"]["criteria"].items()
                            if v.endswith(" / Karung")
                        ),
                        "period": "all",
                        "metric_relation": "direct",
                    }
                    return SimpleNamespace(
                        answers={
                            k: ChoiceAnswer(
                                choice=v, confidence=1, probabilities={v: 1.0}
                            )
                            for k, v in selected.items()
                        }
                    )

                sdk.decisions.create.side_effect = choose
                sdk.models.generate_content.return_value.text = (
                    '{"commentary":"Hasil panen naik 50% [1].","evidence_ids":[1]}'
                )
                result = uploads.answer(
                    self.store,
                    "mine",
                    uploads.Question(question=question, documents=[doc], cloud=True),
                )
                sdk.decisions.create.assert_called_once()
                return result

        examples = {
            "sum": "25 [1]",
            "average": "12.5 [1]",
            "minimum": "10 [1]",
            "maximum": "15 [1]",
        }
        for op, expected in examples.items():
            with self.subTest(op=op):
                result = run("Tolong olah hasil panennya.", op)
                self.assertEqual(result["routing"]["action"], op)
                self.assertIn(expected, result["text"])
        result = run("Hasil panen belakangan ini membaik nggak?", "annual")
        self.assertIn("50%", result["text"])
        self.assertEqual(result["chart"]["y"], "Karung")
        with patch("backend.upload_decisions.jakarta_year", return_value=2026):
            current = run("Panen tahun ini membaik nggak?", "annual")
        self.assertIn("Nilai 2026 belum tersedia", current["text"])
        self.assertEqual(current["routing"]["year"], 2026)

    def test_choose_plot_uses_fast_model(self):
        with patch.object(uploads, "client") as factory:
            sdk = factory.return_value.__enter__.return_value
            sdk.models.generate_content.return_value.function_calls = []
            result = upload_charts.choose_plot(
                uploads.client,
                "Buat grafik unit per area",
                "",
                [{"table_id": "T1", "columns": ["Area", "Unit"]}],
                [],
                lang="en",
            )
        self.assertIsNone(result)
        self.assertEqual(
            sdk.models.generate_content.call_args.kwargs["model"],
            configure.FAST_MODEL,
        )
        self.assertEqual(
            sdk.models.generate_content.call_args.kwargs["config"].system_instruction,
            prompts.plot_prompt("en"),
        )

    def test_english_annual_result_and_aggregate_column(self):
        doc = uploads.save(
            self.store,
            "mine",
            "sales.csv",
            b"Year,Sales\n2023,1000\n2024,1000\n2025,1234.56\nTotal,3234.56",
            False,
        )["doc"]
        names = {doc: "sales.csv"}
        params = {"scope": "mine", "docs": [doc]}
        schema = upload_charts.table_schemas(self.store, params)[0]
        annual_en = upload_charts.annual_result(
            self.store, params, names, schema, "Year", "Sales", None, False, lang="en"
        )
        self.assertIn("From 2024 to 2025, Sales rose by 234.56 (23.46%)", annual_en["text"])
        self.assertIn("from 1,000 to 1,234.56", annual_en["text"])
        self.assertIn("peak was recorded in 2025 (1,234.56)", annual_en["text"])

        blocks = self.store.query(
            "SELECT grid,doc,ordinal FROM passage WHERE scope=$scope AND doc=$doc AND grid IS NOT NONE",
            {"scope": "mine", "doc": doc},
        )
        agg_en = upload_tables.aggregate_column(
            "rata-rata", "sales", blocks, names, lang="en"
        )
        self.assertIn("3 values calculated, 1 summary rows skipped", agg_en["text"])
        self.assertEqual(agg_en["evidence"][0]["method"], "table aggregation")
        self.assertIn("rows 2–5", agg_en["evidence"][0]["location"])
        self.assertIn("Average =", agg_en["evidence"][0]["body"])

        missing_col = upload_tables.aggregate_column(
            "total", "unknown_col", blocks, names, lang="en"
        )
        self.assertIn("was not found", missing_col["text"])

        ambig = uploads.save(
            self.store, "mine", "ambig.csv", b"Item,Amount\nA,Rp 1.234", False
        )["doc"]
        ambig_blocks = self.store.query(
            "SELECT grid,doc,ordinal FROM passage WHERE scope=$scope AND doc=$doc AND grid IS NOT NONE",
            {"scope": "mine", "doc": ambig},
        )
        err = upload_tables.aggregate_column(
            "total", "amount", ambig_blocks, {ambig: "ambig.csv"}, lang="en"
        )
        self.assertIn("row 2.", err["text"])
        self.assertIn("ambiguous number format", err["text"])

    def test_compare_documents_attaches_fast_model_chart_when_tabular_cued(self):
        doc = uploads.save(
            self.store,
            "mine",
            "routes.csv",
            b"Route,Cancellations\nAnglia,3.2\nSussex,4.9\nScotland,1.7",
            False,
        )["doc"]
        doc2 = uploads.save(
            self.store,
            "mine",
            "notes.txt",
            b"Sussex experienced disruption across Q1.",
            False,
        )["doc"]
        with (
            patch.dict("os.environ", GEMINI_API_KEY="offline"),
            patch.object(uploads, "client") as factory,
            patch.object(uploads, "embed", side_effect=uploads.ProviderUnavailable("offline")),
        ):
            sdk = factory.return_value.__enter__.return_value

            def choose(**kwargs):
                choices = kwargs["questions"]
                selected = (
                    {"next_step": "finish"}
                    if "next_step" in choices
                    else {
                        "action": "compare_documents",
                        "source": "selected",
                        "column": "none",
                        "period": "all",
                        "metric_relation": "direct",
                        "llm": "hydrogen",
                        "lang": "en",
                    }
                )
                return SimpleNamespace(
                    answers={
                        k: ChoiceAnswer(
                            choice=selected[k],
                            confidence=1.0,
                            probabilities={selected[k]: 1.0},
                        )
                        for k in choices
                        if k in selected
                    }
                )

            sdk.decisions.create.side_effect = choose
            chart_call = SimpleNamespace(
                name="plot_table",
                args={
                    "table_id": "T1",
                    "x": "Route",
                    "y": "Cancellations",
                    "kind": "bar",
                },
            )
            sdk.models.generate_content.side_effect = [
                SimpleNamespace(function_calls=[chart_call], text=""),
                SimpleNamespace(
                    text='{"commentary":"Sussex recorded 4.9% cancellations [1], driven by disruption [2].","evidence_ids":[1,2]}'
                ),
            ]
            result = uploads.answer(
                self.store,
                "mine",
                uploads.Question(
                    question="Compare cancellation rates by route in routes.csv and notes.txt.",
                    documents=[doc, doc2],
                    cloud=True,
                ),
            )
        self.assertIsNotNone(result.get("chart"))
        self.assertEqual(result["chart"]["kind"], "bar")
        self.assertEqual(result["chart"]["y"], "Cancellations")
        self.assertIn("Sussex recorded 4.9%", result["text"])
        first_model = sdk.models.generate_content.call_args_list[0].kwargs["model"]
        second_model = sdk.models.generate_content.call_args_list[1].kwargs["model"]
        self.assertEqual(first_model, configure.FAST_MODEL)
        self.assertEqual(second_model, configure.HYDROGEN_MODEL)

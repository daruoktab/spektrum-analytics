"""Holdout cases: no model, original dataset, or native backend required."""
import unittest
from types import SimpleNamespace as Obj

from .upload_followup import analytical_followup, chart_request, endpoint_comparison, unsupported_rewrite_literals


class FollowupTest(unittest.TestCase):
    def test_reopen_sparse_and_legacy_numbers(self):
        from .upload_followup import reference_markers, requested_marker
        a, b = Obj(doc='a', ordinal=2, evidence_id=12), Obj(doc='b', ordinal=5, evidence_id=3)
        refs = reference_markers([a, b])
        self.assertIs(refs.get(requested_marker('Buka sumber [12] tadi.')), a)
        self.assertIs(refs.get(requested_marker('Open citation [3].')), b)
        self.assertNotIn(1, refs)
        self.assertNotIn(2, refs)
        legacy = [Obj(doc='first'), Obj(doc='second')]
        self.assertIs(reference_markers(legacy)[2], legacy[1])
        self.assertIsNone(requested_marker('Open source [12] or [3]'))

    def test_marker_collisions_fail_closed_before_scope_filter(self):
        from .upload_followup import reference_markers
        a = Obj(doc='allowed', evidence_id=2)
        b = Obj(doc='not-selected')
        self.assertEqual(reference_markers([a, b]), {})
        self.assertEqual(reference_markers([a, Obj(doc='another', evidence_id=2)]), {})

    def test_prior_plot_is_not_a_new_plot_request(self):
        for q in ['From that chart, compare the first and last steps.',
                  'From the plot, calculate the change.', 'Dari grafik tadi, berapa selisihnya?']:
            self.assertFalse(chart_request(q))
            self.assertTrue(analytical_followup(Obj(previous='Make a line chart', previous_answer='991 [99]', question=q), Obj(followup=True)))
        for q in ['Gambarkan volume per bulan.', 'Chart output over time.', 'Please make a bar chart.', 'Tolong buatkan grafik konsumsi.']:
            self.assertTrue(chart_request(q))

    def test_rewrites_preserve_literal_identifiers_and_numbers(self):
        supplied = 'Ticket WK-0042: 27% resolved in FY2031.'
        self.assertFalse(unsupported_rewrite_literals('In FY2031, 27% resolved (WK-0042).', supplied))
        for altered in ['WK-42', '72%', 'FY2032', '270']:
            self.assertTrue(unsupported_rewrite_literals(altered, supplied))

    def test_derive_only_from_verified_series(self):
        plot = {'chart': {'kind':'line','y':'Volume','unit':'cases','points':[
            {'label':k,'value':v} for k,v in zip('ABC',['9.7','10.1','11.2'])]}, 'used':[2], 'evidence':[{'id':2}]}
        question = 'Compare the change from first to last and the first and last steps.'
        result = endpoint_comparison(question, plot, 'en')
        self.assertNotIn('chart', result)
        self.assertEqual(result['used'], [2])
        for part in ['1.5 cases', '0.4 cases', '1.1 cases', 'Larger change: last', '[2]']:
            self.assertIn(part, result['text'])
        self.assertIsNone(endpoint_comparison(question+' Why?', plot, 'en'))
        self.assertIsNone(endpoint_comparison(question, plot | {'used': []}, 'en'))
        plot['chart']['points'][0]['value'] = 'NaN'
        self.assertIsNone(endpoint_comparison(question, plot, 'en'))

    def test_does_not_answer_explicit_unit_conversion_with_raw_delta(self):
        plot = {'chart': {'kind': 'line', 'y': 'Volume', 'unit': 'million rupiah', 'points': [
            {'label': 'A', 'value': '1200'}, {'label': 'B', 'value': '2900'},
        ]}, 'used': [1], 'evidence': [{'id': 1}]}
        base = 'What is the change from first to last'
        self.assertIn('1700 million rupiah', endpoint_comparison(base + '?', plot, 'en')['text'])
        for q in (base + ' in billions?', base + ' in USD?', base + ' in furlongs?',
                  base + '? Convert the answer.', base + '? Express it using new units.',
                  base + ' in the requested units: barrels?', base + ' in the base currency?',
                  'Berapa selisih dari awal ke akhir dalam miliar rupiah?',
                  'Berapa perubahan dari awal ke akhir? Ganti satuannya.'):
            with self.subTest(q=q):
                self.assertIsNone(endpoint_comparison(q, plot, 'en'))

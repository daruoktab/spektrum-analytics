"""Native projections: reordered columns/periods, exact values, and provenance."""

import json
import unittest
from decimal import Decimal
from pathlib import Path
from unittest.mock import Mock

from .structured_plot import structured_chart


class NativePlotTest(unittest.TestCase):
    def setUp(self):
        self.store = Mock()
        self.params = {'scope': 'owner', 'docs': ['selected']}
        self.ref = {'doc': 'selected', 'name': 'Source', 'columns': []}
        self.names = {'selected': 'private.xlsx'}

    def chart(self, question, lang='en'):
        handled, chart = structured_chart(
            self.store, self.params, self.names, [self.ref], question, lang
        )
        self.assertTrue(handled)
        return chart

    def block(self, ordinal, first, headers, rows, **extra):
        self.ref['columns'] = headers
        return {'ordinal': ordinal, 'grid': dict(header=headers, rows=rows, first=first, **extra)}

    def test_time_axis_filters_year_and_reorders_points_without_scaling_text_percent(self):
        headers = ['Time Period', 'A Moving Annual Average Percentage', 'A Periodic Percentage']
        first = self.block(7, 88, headers, [
            ['Apr 2030 to Mar 2031 (Period 02)', '97', '1.37'],
            ['Apr 2029 to Mar 2030 (Period 01)', '98', '9.62'],
        ], sheet='Network', first_column=3)
        second = self.block(8, 90, headers, [
            ['Apr 2030 to Mar 2031 (Period 01)', '99', '2.70']
        ], sheet='Network', first_column=3)
        self.store.query.return_value = [first, second]
        question = 'Chart A periodic cancellation percentage for 2030–31 Periods 01 to 02 as a line.'
        chart = self.chart(question)
        self.assertEqual((chart['kind'], chart['unit'], chart['ordinals']), ('line', 'percent', [8, 7]))
        self.assertEqual(chart['points'], [
            dict(label='P01', value='2.70', row=90, column=5, cell='Network!E90', ordinal=8),
            dict(label='P02', value='1.37', row=88, column=5, cell='Network!E88', ordinal=7),
        ])
        self.assertEqual(self.store.query.call_args.args[1], {'scope': 'owner', 'doc': 'selected', 'table': 'Source'})
        self.assertEqual(self.chart(question + ' Order P02, P01.')['points'], chart['points'][::-1])
        for replacement in ['[z]', '', 'Infinity', 'USD 12']:
            with self.subTest(replacement=replacement):
                second['grid']['rows'][0][-1] = replacement
                self.assertIsNone(self.chart(question))
        second['grid']['rows'][0][-1] = '0.25'
        second['grid']['cell_types'] = {'0:2': 'percent'}
        self.assertEqual(Decimal(self.chart(question)['points'][0]['value']), Decimal('25'))
        self.store.query.return_value = [first, second, second]
        self.assertIsNone(self.chart(question))
        self.store.query.return_value = [first]
        self.assertIsNone(self.chart(question))
        self.assertIsNone(self.chart(question.replace('02', '999')))

    def test_wide_bar_preserves_requested_category_order_and_checks_every_field(self):
        metric = 'Delay Minutes Per 1000 Train Miles'
        headers = ['Time Period', f'Bay Periodic {metric}', f'North And East Moving Annual Average {metric}', f'North And East Periodic {metric}']
        block = self.block(11, 5, headers, [
            ['Apr 2034 to Mar 2035 (Period 08)', '32.0', '80.3', '12.5'],
        ])
        self.store.query.return_value = [block]
        question = 'Make a bar chart of periodic delay minutes per 1,000 train miles for all regions in 2034–35 Period 08. Order: North And East, Bay.'
        chart = self.chart(question)
        self.assertEqual((chart['kind'], chart['x'], chart['unit']), ('bar', 'Region', metric))
        self.assertEqual([(p['label'], p['value'], p['cell']) for p in chart['points']], [('North And East', '12.5', 'D5'), ('Bay', '32.0', 'B5')])
        for tail in ['Bay', 'Bay, Bay', 'Bay, Unknown']:
            self.assertIsNone(self.chart(question.split(':')[0] + ': ' + tail))
        self.assertIsNone(self.chart(question.replace('2034–35', '2033–34')))
        self.assertIsNone(self.chart(question.replace('Periodic', 'Extra').replace('periodic', 'unrelated')))

    def test_fiscal_source_pair_uses_verified_cells_years_and_units(self):
        periods = [{'year': 2041, 'cell': 'B12'}, {'year': 2040, 'cell': 'C12'}]
        choice = dict(doc='selected', ordinal=3, name='row', title='TICK · Aset (Assets) · Satuan sumber: IDR million', periods=periods)
        grid = dict(table='row', sheet='Totals', first=12, source_unit='IDR million',
                    rows=[['1000', '910.50']], cell_types={'0:0': 'number', '0:1': 'number'}, fiscal_periods=periods)
        self.store.query.side_effect = lambda sql, params: [choice] if 'IN $docs' in sql else [dict(ordinal=3, grid=grid)]
        question = 'Grafik batang aset FY2040 dan FY2041 dalam Rp miliar. Urutkan dari terlama.'
        chart = self.chart(question, 'id')
        self.assertEqual((chart['kind'], chart['x'], chart['unit']), ('bar', 'Tahun fiskal', 'Rp miliar'))
        self.assertEqual([(p['label'], Decimal(p['value']), p['cell']) for p in chart['points']], [('FY2040', Decimal('.91050'), 'Totals!C12'), ('FY2041', Decimal('1'), 'Totals!B12')])
        self.assertEqual(self.chart(question.replace('terlama', 'terbaru'), 'id')['points'], chart['points'][::-1])
        self.assertIsNone(self.chart(question.replace('aset', 'utang'), 'id'))
        self.assertIsNone(self.chart(question.replace('Rp miliar', 'USD million'), 'id'))
        periods[0]['cell'] = 'C12'
        self.assertIsNone(self.chart(question, 'id'))


class LocalOriginalFilesTest(unittest.TestCase):
    def test_native_ingest_to_chart_entry_on_originals_when_present(self):
        from . import upload_charts, uploads
        from .store import EvidenceStore

        root = Path(__file__).resolve().parents[1]
        originals = root / 'catatan-lokal' / 'berkas-presentasi'
        if not originals.exists():
            self.skipTest('optional original benchmark pack is not installed')
        store = EvidenceStore(None)
        self.addCleanup(store.close)
        uploads.initialize(store)
        factory = Mock(side_effect=AssertionError('a structured chart must not call a provider'))
        for pack, ids, lang in [('orr', {'orr-01', 'orr-06'}, 'en'), ('telkom', {'telkom-34'}, 'id')]:
            for case in json.loads((root / 'benchmark' / 'demo' / f'{pack}.json').read_text('utf-8')):
                if case['id'] not in ids:
                    continue
                with self.subTest(case=case['id']):
                    filename = case['docs'][0]
                    source = next(originals.rglob(filename))
                    doc = uploads.save(store, 'owner', filename, source.read_bytes(), False)['doc']
                    chart = upload_charts.chart_for_question(store, {'scope': 'owner', 'docs': [doc]},
                                {doc: filename}, case['question'], '', [], factory, lang=lang)
                    self.assertEqual([(p['label'], Decimal(p['value'])) for p in chart['points']],
                                     [(l, Decimal(v)) for l, v in case['checks']['points']])
                    self.assertEqual(chart['kind'], 'line' if 'line' in case['question'] else 'bar')
                    self.assertEqual(chart['file'], filename)
                    self.assertTrue(all(p['cell'] and p['column'] >= 1 and p['row'] >= 1 for p in chart['points']))
        factory.assert_not_called()

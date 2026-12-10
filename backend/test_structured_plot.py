"""Native projections: reordered columns/periods, exact values, and provenance."""

import unittest
from decimal import Decimal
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

    def test_compact_label_range_expands_and_agrees_with_the_data_scope(self):
        headers = ['Time Period', 'Bay Periodic Percentage']
        self.store.query.return_value = [self.block(7, 40, headers, [
            ['Apr 2030 to Mar 2031 (Period 03)', '3.6'],
            ['Apr 2030 to Mar 2031 (Period 01)', '7.2'],
            ['Apr 2030 to Mar 2031 (Period 02)', '5.1'],
        ])]
        base = 'Draw a line chart of Bay periodic percentage for 2030–31 Periods 01 to 03. '
        self.assertEqual(
            [p['label'] for p in self.chart(base + 'Use labels P01 through P03.')['points']],
            ['P01', 'P02', 'P03'],
        )
        for invalid in ('Use labels P01 to P04.', 'Use labels P01, P03.', 'Use labels P03–P01.'):
            self.assertIsNone(self.chart(base + invalid))

    def test_fiscal_source_pair_uses_verified_cells_years_and_units(self):
        def source(doc, entity, start, end):
            periods = [{'year': 2041, 'cell': 'AC12', 'column': 29, 'header_cell': 'AC7'},
                       {'year': 2040, 'cell': 'AA12', 'column': 27, 'header_cell': 'AA7'},
                       {'year': 2039, 'cell': 'AB12', 'column': 28, 'header_cell': 'AB7'}]
            choice = dict(doc=doc, ordinal=3, name='row', entity=entity, label='Revenue',
                          aliases=['Pendapatan'], periods=periods)
            grid = dict(table='row', sheet='Data', first=12, first_column=27, header_row=7,
                        source_unit='IDR million', rows=[[start, '750', end]],
                        cell_types={'0:0': 'number', '0:1': 'number', '0:2': 'number'}, fiscal_periods=periods)
            return choice, dict(ordinal=3, grid=grid)

        alpha, a = source('selected', 'Maple Holdings', '910.50', '1000')
        beta, b = source('other', 'Fieldstone Partners', '410', '850')
        by_doc = {'selected': a, 'other': b}
        choices = [alpha]
        self.store.query.side_effect = lambda sql, params: choices if 'IN $docs' in sql else [by_doc[params['doc']]]
        question = 'Grafik batang pendapatan Maple Holdings FY2040 dan FY2041 dalam Rp miliar. Urutkan dari terlama.'
        chart = self.chart(question, 'id')
        self.assertEqual((chart['kind'], chart['x'], chart['unit']), ('bar', 'Tahun fiskal', 'Rp miliar'))
        self.assertEqual([(p['label'], Decimal(p['value']), p['column'], p['cell']) for p in chart['points']], [
            ('FY2040', Decimal('.91050'), 27, 'Data!AA12'), ('FY2041', Decimal('1'), 29, 'Data!AC12'),
        ])
        self.assertEqual(self.chart(question.replace('terlama', 'terbaru'), 'id')['points'], chart['points'][::-1])
        for invalid in (question.replace('pendapatan', 'utang'), question.replace('Rp miliar', 'USD million'),
                        question.replace('Maple Holdings', 'Fieldstone Partners'),
                        question.replace('Maple Holdings', 'BETA')):
            self.assertIsNone(self.chart(invalid, 'id'))
        self.assertIsNone(self.chart('Plot revenue BETA FY2040 and FY2041.'))
        self.assertEqual(self.chart('Plot revenue Maple Holdings FY2040 and FY2041.')['kind'], 'line')
        choices.append(beta)
        self.params['docs'].append('other')
        self.names['other'] = 'notes-2.xlsx'
        self.assertIsNone(self.chart(question.replace(' Maple Holdings', ''), 'id'))
        self.assertEqual(self.chart(question.replace('Maple Holdings', 'Fieldstone Partners'), 'id')['doc'], 'other')
        self.assertEqual(self.chart(question.replace('Maple Holdings', 'notes-2.xlsx'), 'id')['doc'], 'other')
        self.assertEqual(self.chart(question.replace('FY2040', 'FY2039, FY2040'), 'id')['points'][0]['cell'], 'Data!AB12')
        ranged = self.chart('Plot revenue Maple Holdings from FY2039 through FY2041.')
        self.assertEqual([p['label'] for p in ranged['points']], ['FY2039', 'FY2040', 'FY2041'])
        alpha['periods'][0]['column'] = 28
        self.assertIsNone(self.chart(question, 'id'))

    def test_synthetic_xlsx_ingest_uses_verifiable_nondefault_coordinates(self):
        from io import BytesIO
        from openpyxl import Workbook
        from .ingest import extract

        wb = Workbook()
        ws = wb.active
        ws.title = 'Samples'
        rows = [
            ['Time Period', 'Total Logistics Periodic Delay Minutes', 'Other Periodic Delay Minutes'],
            ['Jan 2034 to Dec 2035 (Period 05)', 7.5, 11],
            ['Jan 2034 to Dec 2035 (Period 06)', 12.25, 3],
        ]
        for rn, row in enumerate(rows, 14):
            for col, value in enumerate(row, 27):
                ws.cell(rn, col, value)
        content = BytesIO()
        wb.save(content)
        chunks, _ = extract('invented.xlsx', content.getvalue())
        blocks = [dict(ordinal=i, grid=chunk['grid']) for i, chunk in enumerate(chunks) if chunk.get('grid')]
        self.assertEqual(len(blocks), 1)
        self.ref.update(name=blocks[0]['grid']['table'], columns=blocks[0]['grid']['header'])
        self.store.query.return_value = blocks
        question = 'Line chart of Total Logistics periodic delay minutes for 2034–35 Periods 05 to 06.'
        chart = self.chart(question)
        self.assertEqual([(p['label'], p['value'], p['cell']) for p in chart['points']], [
            ('P05', '7.5', 'Samples!AB15'), ('P06', '12.25', 'Samples!AB16'),
        ])
        del blocks[0]['grid']['first_column']
        self.assertIsNone(self.chart(question))

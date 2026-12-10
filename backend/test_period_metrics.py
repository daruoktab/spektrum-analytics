"""Bounded analytic intents, exact source coordinates from synthetic tables."""
import unittest

from .period_metrics import verified_period_answer


NAMES = {'selected': 'anonymous'}
YEAR = 'Jan 2037 to Dec 2038 (Period 03)'
PRIOR = 'Jan 2036 to Dec 2037 (Period 03)'
RANK = 'Which categories had the highest and lowest numeric periodic percentages in 2037–38 Period 03? Give the spread.'
SWITCH = 'Keep the same period and switch to moving annual averages. What are the extremes and spread?'
CHANGE = 'Compare Bay periodic percentages for Period 03 of 2037–38 and 2036–37. Give the year-on-year change in percentage points.'
AUDIT = 'Does Bay support zero for either the periodic or moving annual percentage in 2037–38 Period 03?'
METRIC = 'Staff Hours Per 100 Jobs'
CHART = 'Make a bar chart of periodic staff hours per 100 jobs for all three regions in 2037–38 Period 03. Order: East, Bay, West.'
GAPS = 'Which region in that chart was furthest above its own moving annual average? Give all three absolute gaps, not in percent.'
TOTAL = 'How many staff hours in total for Bay in 2037–38 Period 03?'


def block(ordinal, header, data, first=9, **kwargs):
    return dict(doc='selected', ordinal=ordinal, method='tabel', location=f'window {ordinal}',
                body='\n'.join(' | '.join(map(str, row)) for row in [header, *data]),
                grid=dict(table='raw', first=first, header=header, rows=data, **kwargs))


def headers(metric):
    # Deliberately interleave modes, move the time key and vary category order.
    return [f'East Moving Annual Average {metric}', f'Bay Periodic {metric}', 'Time Period',
            f'West Periodic {metric}', f'Bay Moving Annual Average {metric}',
            f'East Periodic {metric}', f'West Moving Annual Average {metric}']


def answer(q, rows, prev='', names=NAMES):
    return verified_period_answer(q, prev, rows, names)


class PeriodMetricsTest(unittest.TestCase):
    def setUp(self):
        self.h = headers('Percentage')
        self.row = ['9', '0.15', YEAR, '[z]', '7', '15.00', '3']
        self.kw = dict(first_column=2, sheet='Rates', header_row=4)
        self.b = block(11, self.h, [self.row], cell_types={'0:1': 'percent'}, **self.kw)

    def test_typed_percentage_ties_unknown_marker_and_scope(self):
        result = answer(RANK, [self.b, self.b | {'doc': 'unselected'}])
        text = result['text']
        self.assertIn('Bay: 15%', text)
        self.assertIn('East: 15.00%', text)
        self.assertIn('West: [z]', text)
        self.assertIn('Rates!D9', text)
        self.assertIn('Rates!C9', text)
        self.assertEqual([e['ordinal'] for e in result['evidence']], [11])
        self.assertNotIn('grid', result['evidence'][0])
        self.assertIsNone(answer(RANK, [self.b], names={**NAMES, 'second': 'ambiguous'}))
        for bad in ('USD 5', 'bad', 'Infinity', '--'):
            self.row[3] = bad
            self.assertIsNone(answer(RANK, [self.b]))

    def test_zero_and_missing_are_different(self):
        self.row[1], self.row[4] = '0', '[z]'
        text = answer(AUDIT, [self.b])['text']
        self.assertIn('Reported zero: periodic', text)
        self.assertIn('[z]', text)
        self.row[1] = '[z]'
        self.assertIn('Neither cell reports numeric zero', answer(AUDIT, [self.b])['text'])

    def test_two_windows_have_exact_citations_including_both_in_derived_claim(self):
        other = block(6, self.h, [['1', '19.02', PRIOR, '2', '3', '4', '5']], first=6, **self.kw)
        r = answer(CHANGE, [self.b, other])
        self.assertEqual(r['used'], [1, 2])
        text = r['text']
        self.assertIn('Rates!C6` [2]', text)
        self.assertIn('Rates!C9` [1]', text)
        self.assertRegex(text, r'Decrease: 4\.02 percentage points\. \[2\] \[1\]')
        for bad in ([self.b, self.b], [self.b], [self.b, other, other | {'ordinal': 99}],
                    [self.b, other | {'grid':other['grid'] | {'sheet':'Different'}}]):
            self.assertIsNone(answer(CHANGE, bad))

    def test_followup_requires_unique_scope_and_valid_mode(self):
        self.assertIn('East: 9%', answer(SWITCH, [self.b], RANK)['text'])
        for prev in ('', 'Show the time series.', RANK.replace('Period 03', 'Periods 03 to 07'), RANK + ' Also 2038–39.'):
            self.assertIsNone(answer(SWITCH, [self.b], prev))
        for q in (RANK + ' Excluding West.', RANK + ' Also 2031.', RANK + ' Within Period 04.',
                  RANK + ' and Period 03.', RANK.replace('03?', '03 and 04?'), RANK.replace('periodic', 'periodic and moving annual average'),
                  RANK.replace('numeric periodic percentages', 'periodic hours per job')):
            self.assertIsNone(answer(q, [self.b]), q)

    def test_native_rate_pairs_negative_gaps_tied_high_and_exposure(self):
        h = headers(METRIC)
        row = ['70', '18.5', YEAR, '61.5', '8', '45', '51']
        b = block(4, h, [row], first=22)
        text = answer(GAPS, [b], CHART)['text']
        self.assertIn('|gap| = 25', text)
        self.assertIn('Furthest above: Bay, West', text)
        self.assertIn('row 22, field(s) 2, 5', text)
        text = answer(TOTAL, [b])['text']
        self.assertIn('18.5 × actual jobs / 100', text)
        self.assertIn('header, field(s) 1–7', text)
        for q in (TOTAL + ' Assume 900 jobs.', TOTAL.replace('staff hours', 'delay minutes'), TOTAL.replace('Bay', 'Other')):
            self.assertIsNone(answer(q, [b]))
        for prev in (CHART.replace('East, Bay, West', 'Bay, West'), CHART.replace('three regions', 'four regions')):
            self.assertIsNone(answer(GAPS, [b], prev))
        for bad in ('[z]', '40%', 'GBP 7'):
            row[0] = bad
            self.assertIsNone(answer(GAPS, [b], CHART))
        h.append('Actual Jobs')
        row.append('250')
        self.assertIsNone(answer(TOTAL, [b]))

    def test_missing_columns_duplicate_axes_ambiguous_unit_and_summary(self):
        self.assertIsNone(answer(RANK, [self.b | {'grid': self.b['grid'] | {'summary_rows':[0]}}]))
        for pos, replacement in [(0, 'Period'), (0, self.h[4]), (1, 'Bay Periodic Revenue')]:
            h = self.h.copy()
            h[pos] = replacement
            self.assertIsNone(answer(RANK, [self.b | {'grid': self.b['grid'] | {'header':h}}]))

    def test_series_followup_pairs_native_rows_and_checks_the_original_scope(self):
        q = ('For the same region and three periods, subtract its moving annual average from each '
             "period's rate. Which period was furthest above its average, and by how much did "
             'the signed gap narrow from the peak to the last period?')
        previous = ('Draw a line chart of Bay periodic staff hours per 100 jobs for 2037–38 '
                    'Periods 03 through 05. Use labels P03 to P05.')
        first = block(4, headers(METRIC), [
            ['70', '23', YEAR, '61', '25', '45', '51'],
            ['70', '27', YEAR.replace('Period 03', 'Period 05'), '61', '25', '45', '51'],
        ], first=22)
        second = block(9, headers(METRIC), [
            ['70', '31', YEAR.replace('Period 03', 'Period 04'), '61', '25', '45', '51'],
        ], first=45)
        result = answer(q, [first, second], previous)
        self.assertIn('P03: 23 − 25 = -2', result['text'])
        self.assertIn('Furthest above: P04 (6 staff hours per 100 jobs)', result['text'])
        self.assertIn('Gap narrowed by 4 staff hours per 100 jobs by P05.', result['text'])
        self.assertIn('row 45, field(s) 2, 5', result['text'])
        self.assertEqual(result['used'], [1, 2])
        self.assertIsNone(answer(q, [first], previous))
        self.assertIsNone(answer(q, [first, second], ''))
        second['grid']['rows'][0][4] = '[z]'
        self.assertIsNone(answer(q, [first, second], previous))


    def test_sheet_without_a_native_column_origin_abstains(self):
        for bad in (None, 'B', 0, 16384):
            grid = self.b['grid'] | {'first_column': bad}
            if bad is None:
                del grid['first_column']
            self.assertIsNone(answer(RANK, [self.b | {'grid': grid}]))

    def test_synthetic_native_workbook_reads_offset_regions(self):
        from io import BytesIO
        from openpyxl import Workbook
        from .ingest import extract

        workbook = Workbook()
        sheet = workbook.active
        sheet.title = 'Fictional rates'
        samples = [self.h, self.row, ['1', '19.02', PRIOR, '2', '3', '4', '5']]
        for rn, values in enumerate(samples, 23):
            for col, value in enumerate(values, 26):
                sheet.cell(rn, col, value)
        sheet['AA24'].value = 0.15
        sheet['AA24'].number_format = '0.00%'
        buffer = BytesIO()
        workbook.save(buffer)
        chunks, _ = extract('invented.xlsx', buffer.getvalue())
        rows = [chunk | {'doc': 'selected', 'ordinal': i} for i, chunk in enumerate(chunks)]
        response = answer(CHANGE, rows)
        self.assertIn('Fictional rates!AA24', response['text'])
        self.assertIn('Fictional rates!AA25', response['text'])
        self.assertIn('4.02 percentage points', response['text'])

"""Bounded analytic intents, exact source coordinates and optional original raw tables."""
import csv
import json
import re
import unittest
from pathlib import Path

from openpyxl import load_workbook

from .period_metrics import verified_period_answer


ROOT = Path(__file__).resolve().parents[1]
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


@unittest.skipUnless((ROOT / 'benchmark/demo/orr.json').is_file(), 'optional private benchmark manifest not installed')
class OriginalWideTablesTest(unittest.TestCase):
    def test_all_six_original_prompts_from_original_raw_files(self):
        # Keep this runnable with just openpyxl (no DB, provider or PDFs).
        packs = ROOT / 'catatan-lokal' / 'berkas-presentasi'
        cases = {c['id']: c for c in json.loads((ROOT / 'benchmark/demo/orr.json').read_text(encoding='utf-8'))}
        checks = {'orr-02': ['Sheet 1!L100', 'Sheet 1!E100', 'Sheet 1!B100:O100'],
                  'orr-03': ['Sheet 1!AB100', 'Sheet 1!X100', 'Sheet 1!P100:AC100'],
                  'orr-04': ['Sheet 1!F100', 'Sheet 1!T100'], 'orr-05': ['Sheet 1!M81', 'Sheet 1!M94'],
                  'orr-07': ['row 100, field(s) 4, 9', 'row 100, field(s) 5, 10'],
                  'orr-09': ['row 100, field(s) 5', 'header, field(s) 1–11']}
        for key, refs in checks.items():
            with self.subTest(key=key):
                case = cases[key]
                path = next(packs.rglob(case['docs'][0]), None)
                if path is None:
                    self.skipTest('optional original input pack is not installed')
                if path.suffix == '.xlsx':
                    wb = load_workbook(path, data_only=True, read_only=True)
                    try:
                        sheet = wb.active
                        raw = list(sheet.values)
                        extra = {'sheet':sheet.title, 'header_row':1}
                    finally:
                        wb.close()
                else:
                    with path.open(encoding='utf-8-sig', newline='') as f:
                        raw = list(csv.reader(f))
                    extra = {}
                blocks = [block(i, raw[0], raw[i:i+8], first=i+1, **extra) for i in range(1,len(raw),8)]
                prev = cases.get(case.get('previous_case'), {}).get('question', '')
                result = answer(case['question'], blocks, prev, {'selected':path.name})
                self.assertIsNotNone(result)
                text = result['text']
                for pattern in case['checks']['all']:
                    self.assertRegex(text, re.compile(pattern, re.I))
                for ref in refs:
                    self.assertIn(ref, text)
                self.assertEqual(len(result['used']), 2 if key == 'orr-05' else 1)
                for ev in result['evidence']:
                    self.assertEqual(ev['name'], path.name)
                    self.assertIn(f"[{ev['id']}]", text)

    def test_originals_through_native_ingestor_when_dependencies_present(self):
        try:
            from .ingest import extract
        except ImportError as exc:
            self.skipTest(f'optional full backend runtime unavailable: {exc}')
        cases = {c['id']: c for c in json.loads((ROOT / 'benchmark/demo/orr.json').read_text('utf-8'))}
        packs = ROOT / 'catatan-lokal' / 'berkas-presentasi'
        cache = {}
        for key in ('orr-02', 'orr-03', 'orr-04', 'orr-05', 'orr-07', 'orr-09'):
            with self.subTest(case=key):
                c = cases[key]
                source = next(packs.rglob(c['docs'][0]), None)
                if not source:
                    self.skipTest('optional original input pack is not installed')
                if source not in cache:
                    chunks, _ = extract(source.name, source.read_bytes())
                    cache[source] = [r | {'doc': 'selected', 'ordinal': j} for j, r in enumerate(chunks)]
                prev = cases.get(c.get('previous_case'), {}).get('question', '')
                result = answer(c['question'], cache[source], prev, {'selected': source.name})
                self.assertIsNotNone(result)
                for pat in c['checks']['all']:
                    self.assertRegex(result['text'], re.compile(pat, re.I))
                self.assertEqual(len(result['used']), 2 if key == 'orr-05' else 1)

"""Offline regression tests, including alternate dates, layouts, signs, scope and missing data."""
import unittest

from .upload_reconciliation import accounting_checks, conflict_items, render_check, statement_operands, verified_source_answer


def row(doc='a', loc='Sheet Example', **kwargs):
    return {'doc': doc, 'location': loc, 'method': 'teks', 'ordinal': 8, 'body': '', **kwargs}


class ReconciliationTest(unittest.TestCase):
    def test_reversed_periods_and_nonzero_residual(self):
        rows = {4: {2: {'value': 'PriorEndYearInstant'}, 3: {'value': 'CurrentYearInstant'}}}
        for i, (k, v) in enumerate([('Total liabilities', 8), ('Total assets', 11), ('Total equity', 4)], 19):
            rows[i] = {2: {'value': 70, 'data_type': 'n'}, 3: {'value': v, 'data_type': 'n'}, 4: {'value': k}}
        values = list(statement_operands('example', rows, {'current': 2031, 'prior': 2030}))
        checks = list(accounting_checks(values, 'IDR million'))
        check = next(c for c in checks if c['year'] == 2031)
        self.assertIn('8 + 4 = 12', render_check(check, 'en'))
        source = row(metadata={'accounting_check': check}, body=render_check(check, 'id'))
        ans = verified_source_answer('Is the FY2031 balance sheet balanced? Use assets and equity.', [source], {'a':'x.xlsx'}, lang='en')
        self.assertIn('Not balanced', ans['text']); self.assertIn('example!C20', ans['text']); self.assertIn(': -1.', ans['text'])
        self.assertEqual(ans['evidence'][0]['ordinal'], 8)
        for q in ['Is the balance sheet balanced? Use assets.', 'FY2030 and FY2031: balanced balance sheet assets?']:
            self.assertIsNone(verified_source_answer(q, [source], {'a':'x.xlsx'}, lang='en'))
        self.assertEqual(list(accounting_checks(values + values, 'IDR million')), [])

    def test_optional_blank_is_not_a_cached_formula_or_zero(self):
        vals = [('open', 10), ('net', 3), ('fx', 2), ('decon', None), ('other', -1), ('close', 14), ('position', 14)]
        cells = [(2031, k, {'value': str(v) if v is not None else None, 'sheet': 'CF' if k != 'position' else 'BS', 'ref':f'B{i}', 'row':i, 'label_en':k, 'label_id':k, 'header':'CurrentYearDuration' if k != 'position' else 'CurrentYearInstant', 'blank':v is None}) for i,(k,v) in enumerate(vals, 21)]
        [check] = accounting_checks(cells, 'IDR billion')
        text = render_check(check, 'en'); self.assertIn('blank, no amount reported', text); self.assertIn('10 + 3 + 2 − 1 = 14', text)
        cells[3][2]['blank'] = False
        self.assertFalse(list(accounting_checks(cells, 'IDR billion')))

    def test_item_and_conflict_are_from_same_entry(self):
        text = '4.3 1H 2030 (First Half of 2030 Result)\n5.3 1H 2030 (First Half of 2029\nResult)'
        [item] = conflict_items(text); self.assertEqual(item, ('5.3','5.3 1H 2030 (First Half of 2029 Result)'))
        source = row(loc='Halaman 17', body=text)
        def ask(item, sources, names=None):
            return verified_source_answer(f'Item {item}: are the years consistent?', sources, names or {'a':'report.pdf'}, lang='en')
        result = ask('5.3',[source]); self.assertIn('does not establish the correct year', result['text']); self.assertIn('First Half of 2029 Result', result['text'])
        self.assertIsNone(ask('4.3',[source])); self.assertIsNone(ask('5.3',[source], {'b':'report.pdf'})); self.assertIsNone(ask('5.3',[source, source | {'location':'Halaman 18'}]))

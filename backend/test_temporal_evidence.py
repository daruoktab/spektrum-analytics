"""Regression fixtures for scoped evidence math, calendar axes and source binding."""
import unittest
from openpyxl import Workbook
from .temporal_evidence import calendar_key, order_chart, keyed_change, native_month_answer
from .narrative_counts import dated_count_answer
from .uploads import workbook_absence_claim, item_record_answer, item_stages
from .upload_followup import no_chart, chart_request, endpoint_comparison
from .test_xlsx_profile import _bytes, _fields
from .ingest import extract


def block(header, rows, ordinal=0):
    return dict(doc='d',ordinal=ordinal,location='Table',method='text',body='native data',grid=dict(table='Table',header=header,rows=rows,first=2))


class TemporalEvidenceTest(unittest.TestCase):
    def test_calendar_keys_do_not_guess_locale_or_invalid_dates(self):
        for s in ('03/04/2025','2025-02-29','2024-15','unknown'):self.assertIsNone(calendar_key(s))
        self.assertLess(calendar_key('4Q23'),calendar_key('1Q24'))
        self.assertLess(calendar_key('2024-02-29'),calendar_key('2025-03-01'))

    def test_whole_verified_points_sort_together_across_blocks(self):
        a={'label':'2026-08-01','value':'1','cell':'R2','ordinal':0};b={'label':'2026-02-01','value':'2','cell':'R3','ordinal':1}
        c={'x':'Date','points':[a,b]};s=order_chart(c,'Draw a line chart');self.assertEqual(s['points'],[b,a]);self.assertEqual(s['ordinals'],[1,0]);self.assertEqual(s['ordinal'],1)
        self.assertEqual(order_chart(c,'newest first')['points'],[a,b]);self.assertIs(order_chart(c,'in CSV order'),c)
        self.assertIsNone(order_chart({'x':'Date','points':[a,a]},'chronological order'))

    def test_explicit_metric_sort_is_not_calendar_sort(self):
        a = {'label':'2031-01','value':'3','ordinal':1}; b = {'label':'2031-02','value':'9','ordinal':0}
        chart = {'x':'Month','y':'Visits','points':[a,b]}
        result = order_chart(chart,'Draw a chart sorted by visits descending')
        self.assertEqual(result['points'],[b,a]); self.assertEqual(result['ordinals'],[0,1])
        self.assertEqual(order_chart(chart,'Draw a chronological chart')['points'],[a,b])

    def test_numeric_identifiers_are_not_years(self):
        c={'x':'Asset ID','points':[{'label':'2047'},{'label':'2011'}]};self.assertIs(order_chart(c,'bar chart'),c)
        self.assertIsNone(order_chart({'x':'Date','points':[{'label':'04/03'},{'label':'03/04'}]},'oldest first'))

    def test_month_lookup_delta_and_no_scope_guess(self):
        names={'d':'a.csv'}; b=block(['Month','Team','Orders'],[['2027-04','Jade','6'],['2027-05','Jade','13'],['2027-04','Slate','90']]);q='How many Orders for Jade in May 2027?'
        r=native_month_answer(q,'',[b],names,'en');self.assertIn('13 (C3)',r['text'])
        self.assertIn('+7',native_month_answer('How much change for the same team compared to April 2027?',q,[b],names,'en')['text'])
        self.assertIsNone(native_month_answer('How many Orders in May 2027?','',[b],names,'en'))
        b['grid']['rows'].append(['2027-05','Jade','15']);self.assertIsNone(native_month_answer(q,'',[b],names,'en'))

    def test_category_difference_and_zero_base_are_not_confused(self):
        n={'d':'x.csv'};b=block(['Area','Score'],[['Mica','8'],['Flint','6'],['Amber','0']]);f=lambda q:keyed_change(q,[b],n,'en')
        self.assertIn('-25%',f('Percentage change in Score from Mica to Flint?')['text'])
        self.assertIn('Δ 2',f('Absolute difference in Score from Mica to Flint?')['text']);self.assertIsNone(f('Percentage change in Score from Amber to Flint?'))
        b['grid']['rows'].append(['Mica','10']);self.assertIsNone(f('Percentage change in Score from Mica to Flint?'))

    def test_small_decimal_difference_is_not_rounded_to_zero(self):
        row = block(['Site','Mass'],[['West','0.000019'],['East','0.000021']]); names={'d':'masses.csv'}
        self.assertIn('Δ 0.000002',keyed_change('Change in Mass from West to East?',[row],names,'en')['text'])

    def test_count_ledger_must_match_status_category_scope_and_unit(self):
        row = dict(doc='d',ordinal=0,body='Shipment register.\n2030-07-09: 8 red, 7 clear bottles received.\n2030-07-23: 12 red, 3 clear bottles received.\n2030-07-28: 90 red bottles reserved; not received.')
        prev = 'How many bottles were actually received in July?'
        q = 'How many of those were red bottles?'
        call = lambda rows, p=prev: dated_count_answer(q,p,rows,{'d':'counts.txt'})
        self.assertIn('8 + 12 = 20 [1]',call([row])['text'])
        for p in (prev.replace('received','delivered'),prev.replace('July','June'),prev.replace('bottles','boxes'),prev[:-1]+' in the south?'):
            self.assertIsNone(call([row],p))
        self.assertIsNone(call([row,row])); self.assertIsNone(call([row|{'body':row['body'].replace('12 red','-12 red')}]))
        self.assertIsNone(call([row|{'body':row['body'].replace('07-23','07-09')}]))

    def test_roster_lists_names_but_no_documented_transfer(self):
        question='Which items does the roster list, and is their handover documented?'
        row = {'id':1, 'body':'Warehouse note. Inventory items: paper seals and steel clips. No transfer is documented here.'}
        stages = ('listed','fulfilled')
        text,refs=item_record_answer(None,[row],stages,question,'en')
        self.assertIn('paper seals and steel clips',text); self.assertIn('No transfer is documented here.',text); self.assertEqual(refs,[1])

    def test_checked_excerpt_does_not_prove_workbook_absence(self):
        self.assertTrue(workbook_absence_claim('This workbook does not contain a Margin column.'))
        self.assertTrue(workbook_absence_claim('Workbook ini tidak memiliki kolom biaya.'))
        self.assertFalse(workbook_absence_claim('The inspected table does not list a Margin column.'))

    def test_additional_filters_and_different_series_do_not_bind(self):
        n={'d':'fixture.csv'};b=block(['Month','Channel','Seats'],[['2030-05','Gate','19'],['2030-06','App','27']]);
        self.assertIsNone(keyed_change('Change in Seats from 2030-05 to 2030-06?',[b],n,'en'))
        self.assertIsNone(native_month_answer('How many Seats for App in June 2030 for Canada?','',[b],n,'en'))
        self.assertIsNone(native_month_answer('How many Seats for App in June 2030 per passenger?','',[b],n,'en'))

    def test_explicit_no_chart_and_text_only_bar_delta(self):
        self.assertTrue(no_chart('Compare these, no chart please'));self.assertFalse(chart_request('Tolong tampilkan angkanya saja, tanpa grafik.'))
        p={'chart':{'kind':'bar','y':'Score','unit':'number','points':[{'label':'A','value':'8'},{'label':'B','value':'2'}]},'used':[1],'evidence':[{'id':1}]}
        self.assertIn(': 6',endpoint_comparison('Absolute change from first to last?',p,'en')['text'])

    def test_adjacent_xlsx_headers_do_not_define_units(self):
        book=Workbook(); s=book.active;s.append(['Depot','Units','Margin']);s.append(['Cane',11,0.15]);s.append(['Moss',14,0.1]);s2=book.create_sheet('Notes');s2.append(['Measurement unit','kg']);chunks,_=extract('sample.xlsx',_bytes(book)); fields=_fields(chunks)
        self.assertFalse(any(f['value']=='Margin' for f in fields)); self.assertTrue(any(f['value']=='kg' for f in fields))

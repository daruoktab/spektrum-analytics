"""Offline regression tests. Actual local reports are optional; geometry tests are not."""
import unittest
from pathlib import Path

from . import document_plot as plot


def box(s, x, y, width=22, height=10):
    return plot.Box(s, x-width/2, y-height/2, x+width/2, y+height/2)


class Panels(unittest.TestCase):
    def setUp(self):
        self.labels = [box(s, x, 170) for s,x in zip(('4Q22','1Q23','2Q23'), (60,110,160))]
        self.ids = [plot._qid(w.text) for w in self.labels]
        self.values = [box(s,x,y) for s,x,y in [('4.2',161,80),('2.1',60,110),('3.0',110,90)]]
        self.heading = box('Bean sales (in Rp Million)', 102, 30, 140)
        self.query = 'Plot bean sales from 4Q22 to 2Q23 in million rupiah'

    def parse(self, values=None, heading=None, query=None):
        return list(plot._quarters(self.labels + (self.values if values is None else values),
                    [heading or self.heading], query or self.query, self.ids, 'en'))

    def test_coordinates_not_stream_order(self):
        self.assertEqual(self.parse(), [('Bean sales','million rupiah', [('4Q22','2.1'),('1Q23','3.0'),('2Q23','4.2')])])

    def test_no_interpolation_no_stacked_or_misaligned_series(self):
        for vs in (self.values[:-1], self.values+[box('17',110,135)],
                   self.values[:-1]+[box('3.0',137,90)]):
            self.assertEqual(self.parse(vs), [])

    def test_wrong_unit_metric_or_header(self):
        self.assertEqual(self.parse(query=self.query.replace('million','thousand')), [])
        self.assertEqual(self.parse(query=self.query.replace('million rupiah','rupiah')), [])
        self.assertEqual(self.parse(query=self.query.replace('million rupiah','petabyte')), [])
        self.assertEqual(self.parse(heading=box('Coffee inventory (in Rp Million)',102,30,140)), [])
        self.assertEqual(self.parse(heading=box('Bean sales',102,30,140)), [])

    def test_ambiguous_decimal_separator(self):
        nums = [box('12,345',20,50)]
        self.assertIsNone(plot._numbers(nums,nums))
        self.assertEqual(plot._numbers(nums,nums+[box('+1.2%',20,20)]), ['12345'])

    def test_mixed_periods_and_series_requests(self):
        for query in ('Revenue from 2Q22 to 2Q23 and 2025', 'Plot revenue and payload from 2Q22 to 1Q23',
                      'Plot ARPU from 3Q26 to 1Q26', 'grafik tahun 2020 sampai 2022 kecuali 2021'):
            self.assertIsNone(plot._request(query))

    def test_annual_boundaries(self):
        q = 'Plot permohonan ditolak 2018, 2019 dan 2020. Jangan masukkan 2021.'
        query, ids, quarterly = plot._request(q)
        self.assertEqual(ids,[2018,2019,2020]); self.assertFalse(quarterly)
        head = box('Permohonan Ditolak',80,140,120)
        value = box('9',95,165,12,20)
        year = box('2019',30,50)
        self.assertEqual(list(plot._annual([value], [head,year], query,ids,'id',400)), [('Permohonan Ditolak','permohonan',[('2019','9')])])
        self.assertEqual(list(plot._annual([value], [head,box('YTD 2019',30,50)],query,ids,'id',400)), [])
        self.assertEqual(list(plot._annual([value,box('5',97,185,12,20)], [head,year],query,ids,'id',400)), [])


ROOT = Path(__file__).resolve().parents[1] / 'catatan-lokal/berkas-presentasi/id-telkom-indonesia'


class Originals(unittest.TestCase):
    def original(self, pattern, page_numbers, question):
        import io
        from pypdf import PdfReader
        paths = list(ROOT.glob(pattern))
        if not paths:
            self.skipTest('Local benchmark originals are not distributed')
        data = paths[0].read_bytes()
        # Rename the file: evidence and geometry, never filename dispatch.
        name = 'Selected report.pdf'
        reader = PdfReader(io.BytesIO(data))
        rows = [{'doc':'selected','ordinal':n-1,'location':f'Halaman {n}', 'method':'Markdown',
                 'body':reader.pages[n-1].extract_text(extraction_mode='layout',layout_mode_strip_rotated=False)}
                for n in sorted(page_numbers)]
        tc = self
        class Store:
            def query(self, sql, params):
                tc.assertEqual(params, {'scope':'owner', 'doc':'selected'})
                tc.assertIn('expires_at > time::now()', sql)
                return [{'original':data}]
        result = plot.document_plot_for_question(Store(), {'scope':'owner','docs':['selected']},
                                                 {'selected':name}, question,rows)
        self.assertIsNotNone(result)
        for p in result['chart']['points']:
            s = result['evidence'][p['evidence_id']-1]
            self.assertEqual((p['source_key'],p['location'],p['ordinal']), (s['source_key'],s['location'],s['ordinal']))
            self.assertNotIn('row',p)
        return result

    def test_original_quarterly_panels(self):
        for q, unit, vals in [
            ('Grafik ARPU segmen mobile, 2Q25 sampai 2Q26. Gunakan label asli dan satuan ribu rupiah','ribu rupiah',['41.3','43.4','45.0','45.1','46.0']),
            ('Revenue total, 2Q25 ke 2Q26 dalam miliar rupiah','miliar rupiah',['26616','27530','27932','27587','28020']),
        ]:
            with self.subTest(unit=unit):
                result = self.original('*Public-Expose*.pdf', {10}, q)
                chart = result['chart']
                self.assertEqual(chart['language'],'id')
                self.assertEqual(chart['unit'],unit)
                self.assertEqual([p['value'] for p in chart['points']],vals)
                self.assertEqual([p['label'] for p in chart['points']],['2Q25','3Q25','4Q25','1Q26','2Q26'])

    def test_original_full_year_cards(self):
        result = self.original('*Pengelolaan*.pdf', {2,3,4,5},
              'Grafik jumlah permohonan yang ditolak 2023, 2024, dan 2025. Jangan masukkan 2026.')
        self.assertEqual([(p['label'],p['value'],p['location']) for p in result['chart']['points']],
                         [('2023','4','Halaman 5'),('2024','7','Halaman 4'),('2025','4','Halaman 3')])
        self.assertEqual(result['used'],[1,2,3])

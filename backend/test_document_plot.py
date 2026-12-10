"""Offline regression tests. Synthetic text geometry and native PDF evidence."""
import unittest
from io import BytesIO
from unittest.mock import Mock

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
        self.assertEqual(self.parse(heading=box('Bean sales (Forecast)',102,30,140),
                                    query='Plot bean sales from 4Q22 to 2Q23'), [])

    def test_ambiguous_decimal_separator(self):
        nums = [box('12,345',20,50)]
        self.assertIsNone(plot._numbers(nums,nums))
        self.assertEqual(plot._numbers(nums,nums+[box('+1.2%',20,20)]), ['12345'])

    def test_mixed_periods_and_series_requests(self):
        for query in ('Revenue from 2Q22 to 2Q23 and 2025', 'Plot revenue and payload from 2Q22 to 1Q23',
                      'Plot orders from 3Q26 to 1Q26', 'grafik tahun 2020 sampai 2022 kecuali 2021'):
            self.assertIsNone(plot._request(query))

    def test_annual_boundaries(self):
        q = 'Plot permohonan ditolak 2018, 2019 dan 2020. Jangan masukkan 2021.'
        query, ids, quarterly = plot._request(q)
        self.assertEqual(ids,[2018,2019,2020]); self.assertFalse(quarterly)
        head = box('Permohonan Ditolak',80,140,120)
        value = box('9',95,165,12,20)
        year = box('2019',30,50)
        self.assertEqual(list(plot._annual([value], [head,year], query,ids,'id',400)), [('Permohonan Ditolak','',[('2019','9')])])
        self.assertEqual(list(plot._annual([value], [head,box('YTD 2019',30,50)],query,ids,'id',400)), [])
        self.assertEqual(list(plot._annual([value,box('5',97,185,12,20)], [head,year],query,ids,'id',400)), [])


    def test_generated_pdf_kpi_uses_original_passages_without_an_invented_unit(self):
        from pypdf import PdfWriter
        from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

        writer = PdfWriter()
        n = NameObject
        font = DictionaryObject({n('/Type'): n('/Font'), n('/Subtype'): n('/Type1'),
                                 n('/BaseFont'): n('/Helvetica')})
        for year, value in [(2033, 17), (2032, 9)]:
            page = writer.add_blank_page(width=600, height=800)
            page[n('/Resources')] = DictionaryObject({n('/Font'): DictionaryObject({n('/F1'): font})})
            stream = DecodedStreamObject()
            # The raw content stream draws the value first, independent of visual reading order.
            stream.set_data((f'BT /F1 28 Tf 150 550 Td ({value}) Tj ET '
                             f'BT /F1 15 Tf 54 750 Td ({year}) Tj ET '
                             'BT /F1 12 Tf 120 600 Td (Return Exceptions) Tj ET').encode('ascii'))
            page[n('/Contents')] = writer._add_object(stream)
        stream = BytesIO()
        writer.write(stream)
        rows = [{'doc': 'chosen', 'ordinal': i + 7, 'location': f'Halaman {i + 1}', 'method': 'Markdown',
                 'body': f'{year} Return Exceptions: {value}'}
                for i, (year, value) in enumerate([(2033, 17), (2032, 9)])]
        store = Mock()
        store.query.return_value = [{'original': stream.getvalue()}]
        result = plot.document_plot_for_question(
            store, {'scope': 'owner', 'docs': ['chosen']}, {'chosen': 'generated.pdf'},
            'Plot return exceptions in 2032 and 2033.', rows, lang='en',
        )
        self.assertIsNotNone(result)
        self.assertEqual(result['chart']['unit'], '')
        self.assertEqual(result['text'], 'Return Exceptions: 2032: 9 [1]; 2033: 17 [2]. Highest: 2033 (17) [2].')
        self.assertEqual(result['used'], [1, 2])
        self.assertEqual([(p['label'], p['value'], p['location']) for p in result['chart']['points']],
                         [('2032', '9', 'Halaman 2'), ('2033', '17', 'Halaman 1')])
        for point, evidence in zip(result['chart']['points'], result['evidence']):
            self.assertEqual(point['source_key'], evidence['source_key'])
            self.assertEqual(point['ordinal'], evidence['ordinal'])
            self.assertNotIn('row', point)
        sql, params = store.query.call_args.args
        self.assertIn('expires_at > time::now()', sql)
        self.assertEqual(params, {'scope': 'owner', 'doc': 'chosen'})

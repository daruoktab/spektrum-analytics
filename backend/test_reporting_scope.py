"""Reporting scope must come from selected source cells, not names or financial figures."""
import io
import unittest
from openpyxl import Workbook

from . import uploads
from .store import EvidenceStore


class ReportingScopeTest(unittest.TestCase):
    def setUp(self):
        self.store = EvidenceStore(None)
        self.addCleanup(self.store.close)
        uploads.initialize(self.store)

    def source(self, owner, label, scope=None):
        book = Workbook()
        book.active.title = 'Operating detail'
        book.active.append(['Month', 'Sales'])
        book.active.append(['August', 48731])
        s = book.create_sheet('Declarations')
        s['C13'], s['F13'] = 'Company name', 'Synthetic Consolidated Group'
        s['C15'], s['F15'] = 'Reporting currency', 'CAD'
        if scope is not None:
            s['AA29'], s['AD29'] = label, scope
        file = io.BytesIO()
        book.save(file)
        book.close()
        return uploads.save(self.store, owner, 'consolidated.xlsx', file.getvalue(), False)['doc']

    def ask(self, doc, query):
        return uploads.answer(self.store, 'active', uploads.Question(question=query, documents=[doc], cloud=False))

    def test_reporting_scope_cites_the_literal_value_not_the_filename_or_entity(self):
        self.source('foreign', 'Reporting scope', 'Combined results')
        for label, query in [('Reporting scope', 'Verify the reporting currency and scope of consolidation.'),
                             ('Cakupan konsolidasi', 'Periksa mata uang dan cakupan konsolidasi.')]:
            with self.subTest(label=label):
                doc = self.source('active', label, 'Parent only')
                answer = self.ask(doc, query)
                for literal in ['Parent only', 'Declarations!AD29', 'CAD', 'Declarations!F15']:
                    self.assertIn(literal, answer['text'])
                self.assertFalse(answer.get('partial'))
                self.assertNotIn('Combined results', answer['text'])
                self.assertEqual({r['doc'] for r in answer['evidence']}, {doc})

    def test_missing_scope_or_unanswered_calculation_is_not_marked_complete(self):
        doc = self.source('active', 'Reporting scope')
        for query in ['Periksa mata uang dan cakupan konsolidasi.', 'Periksa mata uang dan hitung perubahan penjualan.']:
            with self.subTest(query=query):
                answer = self.ask(doc, query)
                self.assertTrue(answer['partial'])
                self.assertIn('Declarations!F15', answer['text'])
                self.assertNotIn('48731', answer['text'])
                self.assertNotIn('Synthetic Consolidated Group', answer['text'])

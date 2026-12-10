"""Synthetic item-level synthesis regressions, without a live provider."""

import json
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from . import prompts, uploads
from .upload_decisions import UploadPlan


def source(i, body, name, page, **extra):
    return dict(id=i, body=body, name=name, location=page, doc=f'doc{i}', ordinal=0, tabular=False, **extra)


def record(stage, i, quote):
    return dict(stage=stage, evidence_id=i, quote=quote)


class ItemEvidenceTest(unittest.TestCase):
    def answer(self, question, evidence, target, records, lang='en'):
        plan = UploadPlan('compare_documents', 'test', language=lang)
        payload = dict(commentary='No such item exists anywhere in the report. Annual total: 775 [3].',
                       evidence_ids=[3], target=target, records=records)
        with patch.object(uploads, 'client') as client:
            generate = client.return_value.__enter__.return_value.models.generate_content
            generate.return_value = SimpleNamespace(text=json.dumps(payload))
            output = uploads.interpret_evidence(uploads.Question(question=question), plan, evidence, None, None, None)
        schema = generate.call_args.kwargs['config'].response_json_schema
        self.assertIn('records', schema['required'])
        self.assertNotIn(payload['commentary'], output['text'])
        return output

    def test_named_item_individual_records(self):
        evidence = [source(1, '| Nimbus valve | listed |', 'inventory.txt', 'Section A'),
                    source(2, 'The lab requested Nimbus valve.', 'intake.txt', 'Page 2'),
                    source(3, 'Nimbus valve was delivered to the lab.', 'dispatch.txt', 'Page 6')]
        out = self.answer('Was Nimbus valve listed, requested and delivered?', evidence, 'Nimbus valve',
                          [record(stage, r['id'], r['body']) for stage, r in zip(('listed', 'requested', 'fulfilled'), evidence)])
        self.assertEqual(out['used'], [1, 2, 3])
        self.assertIn('dispatch.txt, Page 6', out['text'])
        self.assertNotIn('Not verified', out['text'])
        self.assertFalse(out.get('partial'))

    def test_pilih_satu_item_from_actual_list_then_request_and_provision(self):
        question = 'Pilih satu jenis dari daftar. Adakah permintaan dan bukti pemberian untuk jenis itu?'
        evidence = [source(1, 'Daftar jenis layanan:\nSalinan peta orbit', 'jenis.pdf', 'Halaman 5'),
                    source(2, 'Register permohonan:\nSalinan peta orbit | diterima', 'log.pdf', 'Halaman 8'),
                    source(3, 'Petugas menyerahkan Salinan peta orbit kepada pemohon.', 'serah.txt', 'Bagian B')]
        out = self.answer(question, evidence, 'Salinan peta orbit',
                          [record(stage, row['id'], row['body'].splitlines()[-1]) for stage, row in zip(('listed', 'requested', 'fulfilled'), evidence)], 'id')
        self.assertEqual(out['used'], [1, 2, 3])
        self.assertIn('jenis.pdf, Halaman 5', out['text'])
        self.assertIn('Pemenuhan: «Petugas menyerahkan', out['text'])
        # A name introduced only by a request or aggregate cannot become the chosen list entry.
        wrong = self.answer(question, evidence[1:], 'Salinan peta orbit', [record('fulfilled', 3, evidence[2]['body'])], 'id')
        self.assertEqual(wrong['used'], [])

    def test_annual_totals_and_accepted_are_not_provision(self):
        question = 'Apakah Pita Lumut tercantum, diminta dan diberikan?'
        item = source(1, 'Pita Lumut tercantum pada inventaris.', 'stok.txt', 'Bagian A')
        summary = source(2, 'Pita Lumut: total tahunan 775 permohonan dipenuhi.', 'ikhtisar.txt', 'Bagian B')
        accepted = source(3, 'Permintaan Pita Lumut diterima.', 'buku.txt', 'Baris 7')
        for row in (summary, accepted):
            out = self.answer(question, [item, summary, accepted], 'Pita Lumut',
                              [record('listed', 1, item['body']), record('requested', 3, accepted['body']),
                               record('fulfilled', row['id'], row['body'])], 'id')
            self.assertEqual(out['used'], [1, 3])
            self.assertTrue(out['partial'])
            self.assertIn('Pemenuhan: Belum terverifikasi dari cuplikan yang diperiksa.', out['text'])
            self.assertNotIn('775', out['text'])
            self.assertNotIn('[2]', out['text'])

    def test_partial_evidence_never_licenses_whole_document_absence(self):
        question = 'Was Lime key requested or delivered?'
        for body, quote in [('Lime key was requested.\nMauve key was delivered.', 'Mauve key was delivered.'),
                            ('Lime key will be delivered.', 'Lime key will be delivered.'),
                            ('Lime key was requested and Rose key was delivered.', 'Lime key was requested and Rose key was delivered.'),
                            ('Annual summary: Lime key delivered.', 'Lime key delivered.'),
                            ('A request for Lime key was sent.', 'A request for Lime key was sent.')]:
            rows = [source(1, body, 'fragment.txt', 'Page 9')]
            out = self.answer(question, rows, 'Lime key', [record('fulfilled', 1, quote)])
            self.assertEqual(out['used'], [])
            self.assertEqual(out['text'].count('Not verified in the passages examined.'), 2)
        # Explicit non-delivery is a cited record, not an absence inferred from silence.
        row = source(1, 'Lime key was not delivered.', 'decision.txt', 'Section B')
        out = self.answer(question, [row], 'Lime key', [record('fulfilled', 1, row['body'])])
        self.assertEqual(out['used'], [1])
        self.assertIn(row['body'], out['text'])

    def test_choose_from_list_heading_not_from_filenames_or_group_rows(self):
        q = 'Choose one entry from the list and tell me whether it was requested or delivered.'
        rows = [source(1, '| Violet canvas |', 'manual.pdf', 'Page 3', metadata={'headings': ['List of materials']}),
                source(2, 'Violet canvas', 'requests.txt', 'Page 2'),
                source(3, '# Annual totals per item\n| Violet canvas | fulfilled |', 'log.txt', 'Page 4')]
        records = [record(stage, r['id'], r['body'].splitlines()[-1]) for stage, r in zip(('listed','requested','fulfilled'), rows)]
        out = self.answer(q, rows, 'Violet canvas', records)
        self.assertEqual(out['used'], [1])
        self.assertIn('manual.pdf, Page 3', out['text'])
        self.assertEqual(out['text'].count('Not verified in the passages examined.'), 2)

    def test_aggregate_questions_and_supplied_files_keep_general_synthesis(self):
        self.assertFalse(uploads.item_stages('How many requests were fulfilled by year?'))
        self.assertFalse(uploads.item_stages('What was requested in the provided reports?'))
        for lang in ('en', 'id'):
            self.assertIn('records', prompts.ITEM_RECORD_INSTRUCTION[lang])

    def test_hypothetical_ask_and_sufficiency_of_sources_are_not_item_stages(self):
        question = ('Kalau reviewer meminta hasil suara aktual, bukti apa yang perlu saya cari? '
                    'Apakah dokumen ini cukup untuk memberikan jumlah suara aktual?')
        self.assertFalse(uploads.item_stages(question))
        self.assertEqual(
            uploads.item_stages('Kalau daftar ini berlaku, adakah permintaan dan bukti pemberian untuk peta?'),
            ('requested', 'fulfilled'),
        )

"""Offline paired upload-retrieval benchmark. Run: python -m benchmark.retrieval [--details].

Runs production search_answer through the first context pack. Synthetic passage store,
exact top-24 hashed lexical cosine (NOT Gemini/HNSW), scripted routing and no synthesis.
Cap comparisons patch uploads.MAX_SEARCH_PASSAGES in this single-process CLI only.
Gold labels refer to passage identities, independent of ordinal, ranking and layout.
"""
import argparse
import hashlib
import random
from collections import Counter
from dataclasses import dataclass
from functools import partial
from threading import Lock
from types import SimpleNamespace
from unittest.mock import patch

from backend import uploads as u
from backend.retrieval import lexical_vector


# Manually annotated excerpts. Each tuple is (stable label, text); the file is a
# separate namespace in the store, but labels are unique in each selected corpus.
CORPUS = {
    'desk': [('code', 'The cobalt locker opens with code 4931.'),
             ('key', 'The amber locker needs a brass key.'), ('door', 'Doors close at dusk.')],
    'west': [('wdelay', 'West dispatch: rail delay lasted six hours.'),
             ('wrefund', 'West dispatch: compensation for rail cancellation is eighty tokens.'),
             ('wsolar', 'Solar power supplied seventeen percent of west network energy.'),
             ('wcontact', 'Dispatch coordinator for the Cobalt team: Nira.'),
             ('wroom', 'The night dispatcher meets at Juniper Hall.')],
    'east': [('edelay', 'East dispatch: rail delay lasted eleven hours.'),
             ('erefund', 'East dispatch: compensation for rail cancellation is forty tokens.'),
             ('esolar', 'Energi surya memasok dua puluh persen kebutuhan jaringan timur.'),
             ('enote', 'East rail archive retains obsolete compensation forms.')],
    'ledger': [('lcash', 'Kas cadangan disimpan di brankas ungu.'),
               ('lprofit', 'Laba bersih tumbuh setelah biaya jaringan turun.'),
               ('lexp', 'Beban pemeliharaan menara meliputi inspeksi dan cat.')],
    'checklist': [(f'gate{i:02}', f'Meridian release gate {i:02} requires {test}.')
                  for i, test in enumerate(('seal inspection', 'load test', 'wiring review',
                      'bond check', 'heat trial', 'pressure reading', 'sensor check', 'coolant test',
                      'alarm check', 'valve review', 'tension test', 'drain inspection'), 1)],
    'archive': [('obsolete', 'Meridian release gate schedule from a withdrawn draft.'),
                ('training', 'Meridian release briefing for new staff; not a gate requirement.')],
}


@dataclass(frozen=True)
class Case:
    name: str
    kind: str
    docs: tuple
    question: str
    gold: str  # space-separated manually assigned passage labels, never inferred from output
    previous: str = ''
    prior: str = ''
    follow: bool = False


CASES = (
    Case('locker', 'small lookup', ('desk',), 'What is the cobalt locker code?', 'code'),
    Case('hall', 'lookup', ('west',), 'Where does the night dispatcher meet?', 'wroom'),
    Case('west-refund', 'lookup', ('west', 'east'), 'How much compensation does West dispatch pay for rail cancellation?', 'wrefund'),
    Case('id-to-en', 'cross-language', ('west', 'east'), 'Berapa lama keterlambatan west rail?', 'wdelay'),
    Case('en-to-id', 'cross-language', ('ledger', 'west'), 'Where is the cash reserve stored?', 'lcash'),
    Case('paired-energy', 'cross-language', ('west', 'east', 'ledger'), 'Berapa kontribusi energi surya untuk jaringan west dan timur?', 'wsolar esolar'),
    Case('compare-delays', 'multi-document', ('west', 'east', 'ledger'), 'Compare east and west rail delay durations.', 'wdelay edelay'),
    Case('compare-refunds', 'multi-document', ('west', 'east', 'desk'), 'Contrast the east and west compensation amounts for rail cancellation.', 'wrefund erefund'),
    Case('all-gates', 'dense 12', ('checklist', 'archive'), 'List every Meridian release gate requirement.',
         'gate01 gate02 gate03 gate04 gate05 gate06 gate07 gate08 gate09 gate10 gate11 gate12'),
    Case('same-dispatch', 'follow-up', ('west', 'east'), 'Also give the meeting place for the night dispatcher.', 'wcontact wroom',
         'Who coordinates the Cobalt team?', 'wcontact', True),
    Case('extend-comparison', 'follow-up', ('east', 'west', 'ledger'), 'And the duration for the west service?', 'edelay wdelay',
         'How long was the east rail delay?', 'edelay', True),
    Case('new-subject', 'topic switch', ('west', 'ledger'), 'Where is the cash reserve stored?', 'lcash',
         'Who coordinates the Cobalt team?', 'wcontact', False),
    Case('new-amount', 'topic switch', ('west', 'east', 'ledger'), 'How much compensation for west rail cancellation?', 'wrefund',
         'Where is the cash reserve stored?', 'lcash', False),
)

NOISE = ('The staff handbook lists induction dates and orientation venues.',
         'Archived dispatch minutes mention rail delay but contain no times.',
         'Training register for the network maintenance crew.',
         'Compensation forms are available at the archive desk; no amounts are listed.',
         'The facilities plan includes lighting and storage upgrades.',
         'Solar power diagrams are on loan to the library.',
         'West rail dispatch records cancellations in a separate log.',
         'Petugas mencatat biaya perawatan tanpa menyebutkan jumlah.',
         'Meridian project notes cover staffing and lunch breaks.')
# Profiles change document length, row order (including ordinal ties across files),
# and document selection order. Keep the small-file control at exactly 3 passages.
LAYOUTS = (('short', 0), ('mixed', 8), ('long', 27))
CONFIGS = ((30, 16), (30, 10), (25, 10), (25, 5))


class Store:
    """Only the read shapes used for text search and active source resolution."""
    def __init__(self, case, layout, padding):
        self.lock = Lock()
        self.rows, self.names, self.labels = [], {}, {}
        self.reference_reads = 0
        order = list(case.docs)
        if layout == 'mixed':
            order.reverse()
        for index, name in enumerate(order):
            doc = hashlib.sha256(name.encode()).hexdigest()
            self.names[doc] = name + '.txt'
            texts = list(CORPUS[name])
            if case.kind != 'small lookup':
                for j in range(padding + (index * 3 if padding else 0)):
                    texts.append((f'{name}-filler-{j}', NOISE[(j + index) % len(NOISE)] + f' Log {j + 1}.'))
            random.Random(f'layout:{layout}:{name}').shuffle(texts)
            for ordinal, (label, body) in enumerate(texts):
                row = dict(doc=doc, ordinal=ordinal, body=body, method='text',
                           location=f'Section {ordinal + 1}', metadata={}, tabular=False, visual=None)
                self.rows.append(row)
                self.labels[label] = (doc, ordinal)
        self.rows.sort(key=lambda r: r['ordinal'])
        self.by_key = {(r['doc'], r['ordinal']): r for r in self.rows}
        self.vectors = [lexical_vector(r['body']) for r in self.rows]

    def query(self, sql, params):
        if 'vector::distance' in sql:
            assert set(params['docs']) == set(self.names)
            query = params['vector']
            ranked = sorted(zip(self.rows, self.vectors),
                            key=lambda pair: -sum(a * b for a, b in zip(pair[1], query)))
            return [row for row, _ in ranked[:24]]
        if 'FROM attachment' in sql:
            self.reference_reads += 1
            return [{'reindexed': False}] if params['doc'] in self.names else []
        if 'FROM ONLY' in sql:
            return self.by_key.get((params['doc'], params['ordinal']))
        if 'FROM passage' in sql and 'ORDER BY ordinal' in sql:
            assert set(params['docs']) == set(self.names)
            return self.rows
        raise AssertionError(f'Unexpected query in offline fixture: {sql}')


def packed_labels(case, store, k, cap):
    prior = store.labels.get(case.prior)
    refs = [] if prior is None else [u.Reference(doc=prior[0], ordinal=prior[1],
        evidence_id=1, source_key=u.passage_source_key(store.by_key[prior]))]
    q = u.Question(question=case.question, previous=case.previous, references=refs)
    decision = SimpleNamespace(action='search', followup=case.follow, language='en')
    docs = [{'doc': d, 'model': u.MODEL} for d in store.names]
    expected_query = (case.previous + '\n' if case.follow else '') + case.question
    reads_before = store.reference_reads

    def embed(texts):
        assert texts == ['task: question answering | query: ' + expected_query]
        return [lexical_vector(expected_query)]

    # Use the production ranker, packer and source-key validation.
    # Stop at the boundary where real answer synthesis would consume the initial pack.
    with (patch.object(u, 'MAX_SEARCH_PASSAGES', cap),
          patch.object(u, 'fused_ranks', wraps=partial(u.fused_ranks, k=k)) as rank,
          patch.object(u, 'model_enabled', return_value=True), patch.object(u, 'embed', embed),
          patch.object(u, 'interpret_evidence', side_effect=lambda q, d, rows, *a, **kw: {'evidence': rows}) as stop):
        result = u.search_answer(store, {'scope': 'synthetic', 'docs': list(store.names)}, q, docs, store.names, decision)
        rank.assert_called_once()
        stop.assert_called_once()
    reverse = {key: label for label, key in store.labels.items()}
    labels = [reverse[(r['doc'], r['ordinal'])] for r in result['evidence']]
    assert len(labels) <= cap and len(labels) == len(set(labels))
    assert store.reference_reads - reads_before == int(case.follow), 'Unexpected prior-source lookup'
    return labels


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--details', action='store_true', help='list missing gold IDs for every failed trial')
    args = parser.parse_args()
    results = {cfg: [] for cfg in CONFIGS}
    for case in CASES:
        for layout, padding in LAYOUTS:
            store = Store(case, layout, padding)
            gold = set(case.gold.split())
            assert gold and gold <= store.labels.keys()
            for cfg in CONFIGS:
                labels = packed_labels(case, store, *cfg)
                results[cfg].append((case.kind, f'{case.name}/{layout}', len(labels), gold - set(labels), len(gold), labels))
    print(f'{len(CASES)} synthetic questions x {len(LAYOUTS)} layouts; paired. '
          'Offline signed-hash lexical vector proxy, NOT Gemini/HNSW. No answer generation.')
    print(' k/cap  all-gold trials  gold passages  avg packed  vs 30/16 (gained/lost full trials)')
    base = results[CONFIGS[0]]
    for (k, cap), rows in results.items():
        n = len(rows)
        full = sum(not row[3] for row in rows)
        total = sum(row[4] for row in rows)
        hits = total - sum(len(row[3]) for row in rows)
        gains = sum(bool(b[3]) and not r[3] for b, r in zip(base, rows))
        losses = sum(not b[3] and bool(r[3]) for b, r in zip(base, rows))
        print(f'{k:2}/{cap:<2}  {full}/{n} ({full/n:.1%})    {hits}/{total} ({hits/total:.1%})'
              f'    {sum(row[2] for row in rows)/n:.2f}       +{gains}/-{losses}')
        counts = Counter(r[0] for r in rows)
        failures = Counter(r[0] for r in rows if r[3])
        print('       incomplete by type: ' + ', '.join(f'{t} {failures[t]}/{v}' for t, v in counts.items()))
        if args.details:
            for _, name, _, missed, _, _ in rows:
                if missed:
                    print(f'       {name}: missing {", ".join(sorted(missed))}')
    for before, after in [((30, 10), (25, 10)), ((25, 10), (25, 5))]:
        pairs = list(zip(results[before], results[after]))
        order_changes = sum(a[5] != b[5] for a, b in pairs)
        set_changes = sum(set(a[5]) != set(b[5]) for a, b in pairs)
        print(f'{before[0]}/{before[1]} vs {after[0]}/{after[1]}: '
              f'{order_changes}/{len(pairs)} ordered packs differ; '
              f'{set_changes}/{len(pairs)} differ in membership.')


if __name__ == '__main__':
    main()

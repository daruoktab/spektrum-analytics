import assert from 'node:assert/strict';
import test from 'node:test';
import { boundedReferences, restoredReferences } from '../docs/lib/chat-references.js';

const rows = Array.from({length: 18}, (_, i) => ({id: i+1, doc: 'document', ordinal: i+20, source_key: `p${i}`}));
const legacy = rows.map(({doc, ordinal, source_key}) => ({doc, ordinal, source_key}));
const ids = refs => refs.map(r => r.evidence_id);

test('prioritize used references without changing the source number printed on the answer', () => {
  const refs = boundedReferences(rows, [12, 15]);
  assert.deepEqual(ids(refs), [12, 15, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(refs[0], {evidence_id: 12, ...legacy[11]});
  assert.deepEqual(restoredReferences(refs), refs);
  assert.deepEqual(boundedReferences(rows, rows.map(r => r.id)).length, 10);
});

test('old stored references use original titles when an earlier non-reopenable row was omitted', () => {
  const citations = rows.map(r => ({...r, title: `[${r.id}] A · B${r.id === 12 ? ' · dirujuk' : ''}`}));
  delete citations[0].ordinal;
  const refs = restoredReferences(legacy.slice(1), citations);
  assert.deepEqual(ids(refs), [12, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(refs[0].source_key, rows[11].source_key);
});

test('legacy positional cap and ambiguous IDs never renumber or select a different item', () => {
  assert.deepEqual(ids(restoredReferences(legacy)), [1,2,3,4,5,6,7,8,9,10]);
  assert.deepEqual(ids(boundedReferences([{...legacy[0], evidence_id: 12}, {...legacy[1], evidence_id: 12}, {...legacy[2], evidence_id: 7}])), [7]);
  assert.deepEqual(ids(boundedReferences([{...legacy[0], evidence_id: 2}, legacy[1], legacy[2]])), [3]);
});

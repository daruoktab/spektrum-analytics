import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// SVG titles/tooltips and XML IDs are not a substitute for a visible label.
async function labels(name) {
  const svg = await readFile(new URL(`../docs/${name}`, import.meta.url), 'utf8');
  return [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map(([,s]) => s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim());
}

test('navigation ports in the technical poster have meaningful visible labels',async()=>{
  const visible = await labels('arsitektur-teknis.svg');
  assert.ok(visible.length>0);
  assert.deepEqual(visible.filter(s=>/^[A-Z](?:\s*\+\s*[A-Z])?$/.test(s)), []);
});

test('both posters limit the analytical flow to user-selected uploads and source periods',async()=>{
  for (const file of ['arsitektur.svg','arsitektur-teknis.svg']) {
    const svg=await readFile(new URL(`../docs/${file}`, import.meta.url),'utf8');
    const copy=(await labels(file)).join(' ');
    assert.match(copy,/berkas terpilih/i,file);
    assert.match(copy,/percakapan/i,file);
    assert.match(copy,/periode/i,file);
    assert.match(copy,/grafik/i,file);
    assert.match(copy,/rujukan/i,file);
    assert.match(copy,/RRF[^\n]{0,5}k = 25\b/,file);
    assert.match(copy,/pencarian biasa ≤5 cuplikan/i,file);
    assert.doesNotMatch(copy,/Paket ≤10 bukti|Rujukan lama dahulu/i,file);
    assert.match(copy,/bukan ramalan/i,file);
    // No dataset examples or separate data-query endpoint in copy or tooltips.
    assert.doesNotMatch(svg,/\b(?:contoh|demo dataset)\b|\/api\/(?!uploads(?:\/|\b)|ready\b)/i,file);
    assert.doesNotMatch(copy,/profil (?:fiskal )?tetap|satu seri tetap|korpus publik/i,file);
  }
});

test('technical poster keeps scoped storage, citation recovery, and analytical tools visible',async()=>{
  const copy=(await labels('arsitektur-teknis.svg')).join(' ');
  for (const feature of ['attachment','passage','scope','ordinal','source_key','Revisi sama?',
    'Satu cocok?','Baca metadata dari bukti','RRF','HNSW','table_rows','inspect_visual']) {
    assert.ok(copy.includes(feature),`missing visible upload feature: ${feature}`);
  }
  const overview=(await labels('arsitektur.svg')).join(' ');
  assert.match(overview,/satu potongan cocok/i);
});

test('technical poster distinguishes history references from the retrieval budget', async () => {
  const copy = (await labels('arsitektur-teknis.svg')).join(' ');
  assert.match(copy, /Cek rujukan riwayat ≤10 · pilihan aktif \+ hash sumber/);
  assert.match(copy, /Pencarian biasa ≤5 cuplikan jalur khusus ≤10 cuplikan/);
});

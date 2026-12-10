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

test('posters describe the architecture without sample datasets, questions or answers',async()=>{
  for (const file of ['arsitektur.svg','arsitektur-teknis.svg']) {
    const svg=await readFile(new URL(`../docs/${file}`, import.meta.url),'utf8');
    assert.doesNotMatch(svg,/\b(?:ARPU|Telkomsel|TLKM|contoh)\b|pendapatan per pelanggan|wilayah mana yang paling terlambat|sejak kapan selisih itu muncul/i,file);
    const copy=(await labels(file)).join(' ');
    assert.match(copy,/referensi/i,file);
    assert.match(copy,/deret waktu|seri (?:waktu|tetap|terkonfigurasi|tersimpan|terdaftar)|rentang tanggal/i,file);
    assert.match(copy,/profil (?:fiskal )?tetap/i,file);
    assert.match(copy,/parser umum/i,file);
  }
});

test('removing sample data keeps the two real execution paths visible',async()=>{
  const overview=(await labels('arsitektur.svg')).join(' ');
  assert.match(overview,/terpisah dari unggahan/i);
  const technical=(await labels('arsitektur-teknis.svg')).join(' ');
  for (const feature of ['RRF','HNSW','table_rows','inspect_visual','/api/timeseries','observed_at','previous_period']) {
    assert.ok(technical.includes(feature),`missing technical feature: ${feature}`);
  }
});

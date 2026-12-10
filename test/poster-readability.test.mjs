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

test('both posters explain ARPU on the canvas, not just in hidden metadata',async()=>{
  for (const file of ['arsitektur.svg','arsitektur-teknis.svg']) {
    const copy=(await labels(file)).join(' ');
    assert.match(copy,/\bARPU\b/i);assert.match(copy,/pendapatan\s+(?:rata.rata\s+)?per\s+pelanggan/i);
  }
});

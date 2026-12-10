import assert from 'node:assert/strict';
import test from 'node:test';
import { lstat, readFile } from 'node:fs/promises';
import { apiBaseFor, fetchApi, publicApiBase } from '../docs/lib/api-endpoint.js';

const project = new URL('https://owner.github.io/demo/');
const page = new URL('chat.html?endpoint=https://untrusted.example/#berkas', project);

test('only the public config selects a remote API; Pages without an endpoint is static', () => {
  for (const suffix of ['', '/', '/api', '/api/']) {
    assert.equal(apiBaseFor({endpoint: 'https://demo.example' + suffix}, page).href, 'https://demo.example/api/');
  }
  for (const value of ['http://demo.example/api', '/api/', '//demo.example', 'https://u:p@demo.example',
    'https://demo.example/api/?code=x', 'https://demo.example/#code', 'https://demo.example/private',
    'https://demo.example/api/../api', 'https://demo.example\\user', 'https://demo.example?', 'https://demo.example#']) {
    assert.throws(() => publicApiBase(value));
  }
  assert.equal(apiBaseFor({endpoint:''}, page), null);
  assert.equal(apiBaseFor({staticOnly:true}, 'https://custom.example/chat.html'), null);
  assert.equal(apiBaseFor({endpoint:''}, 'http://127.0.0.1:8080/chat.html').href, 'http://127.0.0.1:8080/api/');
});

test('ngrok browser transport covers anonymous status and authenticated POST without cookies or redirects', async t => {
  const send = t.mock.method(globalThis, 'fetch', async () => new Response());
  for (const host of ['demo.ngrok-free.app', 'demo.ngrok-free.dev', 'api.example', 'demo.ngrok-free.app.example']) {
    for (const method of ['GET', 'POST']) {
      const url = new URL(method === 'GET' ? 'status' : 'uploads/library', publicApiBase('https://' + host));
      const headers = method === 'GET' ? {} : { Authorization:'Bearer test-only', 'X-Chat-Token':'a'.repeat(64) };
      await fetchApi(url, {method, headers});
      const [actual, options] = send.mock.calls.at(-1).arguments;
      assert.equal(actual, url);
      assert.equal(options.headers.has('ngrok-skip-browser-warning'), ['demo.ngrok-free.app','demo.ngrok-free.dev'].includes(host));
      assert.equal(options.headers.get('authorization'), headers.Authorization ?? null);
      assert.equal(options.credentials, 'omit');
      assert.equal(options.redirect, 'error');
      assert.equal(options.referrerPolicy, 'no-referrer');
      assert.equal(url.search, '');
    }
  }
});

const docs = new URL('../docs/', import.meta.url);
const publicManifest = new URL('../public-assets.txt', import.meta.url);

async function publicFiles() {
  return (await readFile(publicManifest, 'utf8')).replace(/\r?\n$/, '').split(/\r?\n/);
}

test('the publication manifest lists only explicit regular frontend assets', async () => {
  const files = await publicFiles();
  assert.equal(new Set(files).size, files.length, 'duplicate public path');
  for (const name of files) {
    assert.match(name, /^(?:(?:lib|vendor)\/)?[\w-]+\.(?:html|css|js|json|md|svg|txt)$/, name);
    assert.ok((await lstat(new URL(name, docs))).isFile(), name);
    assert.ok(!name.endsWith('.json') || name === 'live-config.json', name);
  }
});

test('published HTML and its local module/style/asset dependencies resolve under /demo/', async () => {
  const published = new Set(await publicFiles());
  const visited = new Set();
  async function visit(target) {
    assert.equal(target.origin, project.origin);
    assert.ok(target.pathname.startsWith(project.pathname), target.href);
    const name = target.pathname.slice(project.pathname.length) || 'index.html';
    if (visited.has(name)) return;
    visited.add(name);
    assert.ok(published.has(name), `${name} is not in the publication manifest`);
    const file = new URL(name, docs);
    let pattern;
    if (name.endsWith('.html')) pattern = /(?:href|src)="([^"]+)"/g;
    else if (name.endsWith('.js')) pattern = /(?:\bfrom\s*|\bimport\(\s*|\bfetch\(\s*)["'](\.{0,2}\/[^"']+)["']/g;
    else if (name.endsWith('.css')) pattern = /url\(["']?([^"')]+)["']?\)/g;
    else return;
    for (const [, ref] of (await readFile(file, 'utf8')).matchAll(pattern)) {
      if (!/^(?:data:|https?:|#)/.test(ref)) await visit(new URL(ref, target));
    }
  }
  for (const name of ['index.html', 'chat.html', 'PANDUAN.md', 'vendor/LICENSES.txt']) {
    await visit(new URL(name, project));
  }
  for (const needed of ['chat.js', 'lib/api-endpoint.js', 'vendor/upload-chart.js', 'live-config.json',
    'arsitektur.svg', 'arsitektur-teknis.svg', 'flowchart.html', 'fitur-teknis.html', 'fitur-teknis.md']) {
    assert.ok(visited.has(needed), needed);
  }
  assert.deepEqual([...published].filter(name => !visited.has(name)), []);
});

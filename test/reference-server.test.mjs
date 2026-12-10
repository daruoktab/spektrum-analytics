import { existsSync } from "node:fs";
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { DatabaseSync } from 'node:sqlite';
import { test as run } from 'node:test';
import { createReferenceServer } from '../server.mjs';

const hasReference = existsSync(new URL("../data/reference/sources.json", import.meta.url));
const test = hasReference ? run : run.skip;
const request = globalThis.fetch;
const context = {ticker: 'TLKM', year: 2025, metric: 'revenue', intent: 'overview'};
const body = JSON.stringify({question: 'Berapa pendapatan TLKM?', context});
for (const [label, key, id, expected] of [
  ['missing API key', '', 'fixture-model', 503],
  ['missing model ID', 'fixture-key', '', 503],
  ['configured provider answers', 'fixture-key', 'fixture-model', 200],
  ['provider unavailable', 'fixture-key', 'fixture-model', 502],
]) {
  test(`reference Node interactive APIs with an index: ${label}`, async t => {
    const provider = t.mock.method(globalThis, 'fetch', async () => expected === 200
      ? Response.json({choices: [{message: {content: JSON.stringify(context)}}]})
      : new Response(null, {status: 503}));
    const sqlite = new DatabaseSync(':memory:');
    sqlite.exec("CREATE TABLE facts(ticker, year, metric, value); INSERT INTO facts VALUES('TLKM', 2025, 'revenue', 100);");
    const server = createReferenceServer({model: {GEMINI_API_KEY: key, MODEL_ID: id}, sqlite});
    server.listen(0, '127.0.0.1');
    try {
      await once(server, 'listening');
      const origin = `http://127.0.0.1:${server.address().port}`;
      const status = await (await request(`${origin}/api/status`)).json();
      assert.equal(status.indexed, true);
      assert.equal(status.model, Boolean(key && id));
      const docs = await request(origin);
      assert.equal(docs.status, 200);
      assert.match(await docs.text(), /<!doctype html>/i);
      for (const route of ['ask', 'plan']) {
        const res = await request(`${origin}/api/${route}`, {
          method: 'POST', headers: {'Content-Type': 'application/json'}, body,
        });
        assert.equal(res.status, expected, route);
        const payload = await res.json();
        if (expected !== 200) assert.deepEqual(Object.keys(payload), ['error']);
        else if (route === 'plan') assert.deepEqual(payload, context);
        else {
          assert.deepEqual(payload.plan, context);
          assert.match(payload.result.text, /\b100\b/);
        }
      }
      assert.equal(provider.mock.callCount(), key && id ? 2 : 0);
    } finally {
      await new Promise(resolve => server.close(resolve));
      sqlite.close();
    }
  });
}

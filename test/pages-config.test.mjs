import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../scripts/pages-config.mjs', import.meta.url));
test('Pages artifact includes only distinct, normalized public endpoints; works with VPS alone', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'spektrum-pages-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const output = join(dir, 'live-config.json');
  const run = (laptop, vps) => spawnSync(process.execPath, [build, output], {env: {
    ...process.env, SPEKTRUM_API_ENDPOINT:laptop, SPEKTRUM_VPS_ENDPOINT:vps,
    SPEKTRUM_ACCESS_CODE:'synthetic-private-value', GEMINI_API_KEY:'synthetic-provider-value',
  }, encoding:'utf8'});
  for (const [laptop, vps] of [['',''],['https://desktop.example',''],['','https://vps.example'],['https://desktop.example','https://vps.example']]) {
    const result = run(laptop, vps); assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(await readFile(output, 'utf8')), {
      endpoint: laptop && laptop+'/api/', vpsEndpoint: vps && vps+'/api/', staticOnly: !laptop && !vps,
    });
  }
  for (const vps of ['https://DESKTOP.example:443/api', 'https://vps.example/api?secret=x', 'http://vps.example']) {
    assert.notEqual(run('https://desktop.example', vps).status, 0, vps);
  }
});

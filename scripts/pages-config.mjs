// Build-time only. Write a small public config into a *staged* Pages artifact.
import { readFile, writeFile } from 'node:fs/promises';
import { publicApiBase } from '../docs/lib/api-endpoint.js';

const [output] = process.argv.slice(2);
if (!output) throw Error('Usage: node scripts/pages-config.mjs STAGED/live-config.json');
const source = JSON.parse(await readFile(new URL('../docs/live-config.json', import.meta.url), 'utf8'));
const endpointValue = process.env.SPEKTRUM_API_ENDPOINT || source.endpoint;
const vpsValue = process.env.SPEKTRUM_VPS_ENDPOINT || source.vpsEndpoint;
const endpoint = endpointValue ? publicApiBase(endpointValue).href : '';
const vpsEndpoint = vpsValue ? publicApiBase(vpsValue).href : '';
if (endpoint && endpoint === vpsEndpoint) throw Error('Gunakan origin berbeda untuk laptop dan VPS.');
await writeFile(output, JSON.stringify({ endpoint, vpsEndpoint, staticOnly: !endpoint && !vpsEndpoint }) + '\n');

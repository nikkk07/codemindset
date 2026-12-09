// Writes wrangler.e2e.jsonc for the browser tests: the real config without the Workers AI and CRM bindings.
// Workers AI only runs on Cloudflare (wrangler dev would need an account token), and the tests
// mock the chat answers anyway, so locally Lumi simply has no model.
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync('wrangler.jsonc', 'utf8')
  .replace(/^\s*\/\/.*$/gm, '')
  .replace(/,(\s*[}\]])/g, '$1');
const cfg = JSON.parse(src);
delete cfg.ai;
// The CRM service binding points at a deployed Worker; browser tests don't need it.
delete cfg.services;
writeFileSync('wrangler.e2e.jsonc', JSON.stringify(cfg, null, 2));

/** Writes out/_headers for Cloudflare after `next build` (static export). */
import { writeFileSync } from 'node:fs';
import { getSiteEnv } from '../lib/env';
import { headersFile } from '../lib/security-headers';

const siteEnv = getSiteEnv();
writeFileSync('out/_headers', headersFile(siteEnv));
console.log(`out/_headers written for ${siteEnv}`);

// Remove placeholder pages that empty dynamic routes had to emit (see lib/static-params.ts).
import { readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PLACEHOLDER } from '../lib/static-params';
const sweep = (dir: string) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name === PLACEHOLDER) {
      rmSync(p, { recursive: true, force: true });
      console.log(`removed placeholder ${p}`);
    } else sweep(p);
  }
};
sweep('out');

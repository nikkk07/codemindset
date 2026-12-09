/** Writes out/_lumi/knowledge.json after `next build`: Lumi's grounding, from the published content. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { buildKnowledge } from '../lib/lumi/knowledge';

const k = buildKnowledge();
mkdirSync('out/_lumi', { recursive: true });
writeFileSync('out/_lumi/knowledge.json', JSON.stringify(k));
console.log(`out/_lumi/knowledge.json written: ${k.chunks.length} chunks, ${k.pages.length} pages`);

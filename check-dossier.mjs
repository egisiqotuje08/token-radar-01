// Dossier-vs-scorer check: rebuild buildDossier('/output', {text_max_bytes:65536}) on this output and
// compare with dossier.json byte for byte. The gate calls it with other caps too; those only refuse,
// so this comparison is the one that matters.
import { readFileSync } from 'node:fs';
import { buildDossier } from './vendor/makefun-board.ts';

const dir = process.argv[2] || 'out';
const ours = readFileSync(`${dir}/dossier.json`);
const scorer = buildDossier(dir, { text_max_bytes: 65536 });
const same = Buffer.compare(ours, Buffer.from(scorer)) === 0;
process.stdout.write(`${same ? 'PASS' : 'FAIL'}  scorer dossier: ours ${ours.length} bytes, rebuilt ${scorer.length} bytes\n`);
process.exit(same ? 0 : 1);

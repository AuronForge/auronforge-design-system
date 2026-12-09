import { readFile } from 'node:fs/promises';
import { pendingGates } from './lib/platform.mjs';
const quality = JSON.parse(await readFile('config/quality-gates.json', 'utf8'));
const pending = pendingGates(quality.gates);
console.log(`Estado: ${quality.stage}. Gates de entrega pendentes: ${pending.join(', ')}.`);
console.log('Sucesso do bootstrap não certifica componentes nem autoriza publicação.');
if (process.argv.includes('--require-release') && (quality.stage !== 'release' || pending.length)) {
  throw new Error('Publicação bloqueada: bootstrap e evidências de entrega incompletas.');
}

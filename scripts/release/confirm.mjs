import { parseArgs } from 'node:util';
import { readFile } from 'node:fs/promises';
import { confirmVersion } from './confirmation.mjs';

const { values } = parseArgs({ options: {
  proposal: { type: 'string' }, digest: { type: 'string' }, version: { type: 'string' },
  'approved-by': { type: 'string' }, reason: { type: 'string' }, 'notes-file': { type: 'string' }, apply: { type: 'boolean', default: false }
} });
for (const key of ['proposal', 'digest', 'version', 'approved-by', 'reason']) if (!values[key]) throw new Error(`Argumento obrigatório: --${key}`);
if (process.env.GITHUB_ACTIONS === 'true' && values.apply) throw new Error('A CI não confirma versões; executar manualmente em checkout de trabalho');
const result = await confirmVersion(process.cwd(), {
  proposal: values.proposal, digest: values.digest, version: values.version, approvedBy: values['approved-by'], reason: values.reason,
  notes: values['notes-file'] ? await readFile(values['notes-file'], 'utf8') : '', apply: values.apply
});
console.log(JSON.stringify(result, null, 2));

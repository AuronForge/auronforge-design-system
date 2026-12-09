import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { assertBootstrapManifests, packageNames } from './lib/platform.mjs';
import { readConfirmation } from './release/confirmation.mjs';
const read = async (path) => JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), 'utf8'));
const root = await read('package.json');
assert.equal(root.private, true);
assert.equal(root.engines.node, process.versions.node);
assert.deepEqual(root.workspaces, ['packages/*', 'apps/*']);
const manifests = await Promise.all(['tokens', 'components', 'react'].map((p) => read(`packages/${p}/package.json`)));
const confirmation = await readConfirmation(process.cwd(), { allowStale: true });
assertBootstrapManifests(manifests, { version: confirmation?.version ?? '0.0.0' });
if (confirmation && !confirmation.current) console.log('Confirmação anterior desatualizada; somente ensaio, nova confirmação necessária para distribuição.');
for (const name of ['consumer-react', 'storybook']) assert.equal((await read(`apps/${name}/package.json`)).private, true);
assert.equal((await read('tsconfig.base.json')).compilerOptions.strict, true);
const lock = await read('package-lock.json');
assert.equal(lock.lockfileVersion, 3);
for (const name of packageNames) assert.ok(Object.values(lock.packages).some((entry) => entry.name === name));
for (const version of Object.values(root.devDependencies)) assert.match(version, /^\d+\.\d+\.\d+$/);
// Bootstrap não pode mascarar componentes novos sem seus gates obrigatórios.
for (const name of ['components', 'react']) {
  const files = await readdir(new URL(`../packages/${name}/src/`, import.meta.url), { recursive: true });
  assert.deepEqual(files, ['index.ts'], 'Ao implementar componentes/adapters, substituir o gate de bootstrap pela suíte obrigatória');
}
console.log('Workspace privado e reproduzível; escopo limitado ao bootstrap.');

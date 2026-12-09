import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdtemp, rm, mkdir, rename, lstat, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { assertArchiveEntries, assertBootstrapManifests, packageNames } from '../lib/platform.mjs';
import { archiveMetadata, createBundleManifest, verifyBundle } from '../lib/release-bundle.mjs';
import { git, readConfirmation } from './confirmation.mjs';

export async function verifyPreparedBundle(directory) {
  assert.equal((await lstat(join(directory, 'manifest.json'))).isFile(), true, 'Manifesto precisa ser um arquivo regular');
  const manifest = JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8'));
  const filenames = await readdir(directory);
  assert.equal(filenames.length, 4, 'Bundle deve conter três tarballs e um manifesto');
  const files = {};
  for (const filename of filenames.filter((name) => name !== 'manifest.json')) {
    assert.match(filename, /^auronforge-(tokens|components|react)-[0-9a-z.-]+\.tgz$/);
    assert.equal((await lstat(join(directory, filename))).isFile(), true, 'Links não são aceitos no bundle');
    files[filename] = await readFile(join(directory, filename));
  }
  verifyBundle(manifest, files);
  return manifest;
}

export async function prepareBundle(cwd, env = process.env) {
  const output = resolve(cwd, 'reports/release-bundle');
  await rm(output, { recursive: true, force: true });
  if (git(cwd, ['status', '--porcelain'])) throw new Error('Empacotamento exige checkout limpo');
  const sourceSha = git(cwd, ['rev-parse', 'HEAD']);
  const sourceTree = git(cwd, ['rev-parse', 'HEAD^{tree}']);
  if (env.GITHUB_SHA && env.GITHUB_SHA !== sourceSha) throw new Error('Revisão do workflow difere do checkout');
  const confirmation = await readConfirmation(cwd, { allowStale: true });
  const manifests = await Promise.all(['tokens', 'components', 'react'].map(async (name) => JSON.parse(await readFile(resolve(cwd, `packages/${name}/package.json`), 'utf8'))));
  assertBootstrapManifests(manifests, { version: confirmation?.version ?? '0.0.0' });
  const lockBytes = await readFile(resolve(cwd, 'package-lock.json'));
  let proposal = null;
  try { proposal = JSON.parse(await readFile(resolve(cwd, 'reports/version-proposal.json'), 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const quality = JSON.parse(await readFile(resolve(cwd, 'config/quality-gates.json'), 'utf8'));
  const directory = await mkdtemp(join(tmpdir(), 'afds-bundle-'));
  try {
    const staging = join(directory, 'bundle'); await mkdir(staging);
    const archives = [], paths = [];
    for (const [index, name] of packageNames.entries()) {
      const packed = JSON.parse(execFileSync('npm', ['pack', '--workspace', name, '--pack-destination', staging, '--json', '--ignore-scripts'], { cwd, encoding: 'utf8' }));
      assert.equal(packed.length, 1);
      // Nome derivado da identidade esperada, nunca de um caminho retornado por npm.
      const filename = `${name.replace('@', '').replace('/', '-')}-${manifests[index].version}.tgz`;
      const archive = join(staging, filename);
      const entries = execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' }).trim().split('\n');
      assertArchiveEntries(entries);
      assert.equal(execFileSync('tar', ['-tvzf', archive], { encoding: 'utf8' }).trim().split('\n').every((line) => /^[-d]/.test(line)), true, 'Links não são aceitos no tarball');
      const packedManifest = JSON.parse(execFileSync('tar', ['-xOf', archive, 'package/package.json'], { encoding: 'utf8' }));
      assert.deepEqual(packedManifest, manifests[index], 'Manifest empacotado diverge da fonte');
      archives.push(archiveMetadata(name, manifests[index].version, await readFile(archive), packed[0])); paths.push(archive);
    }
    execFileSync('npm', ['install', '--prefix', directory, '--ignore-scripts', '--no-audit', '--no-fund', ...paths], { stdio: 'pipe' });
    execFileSync(process.execPath, ['--input-type=module', '-e', `await Promise.all(${JSON.stringify(packageNames)}.map((name) => import(name)));`], { cwd: directory, stdio: 'pipe' });
    if (git(cwd, ['rev-parse', 'HEAD']) !== sourceSha || git(cwd, ['status', '--porcelain'])) throw new Error('Checkout mudou durante o empacotamento');
    const manifest = createBundleManifest({ sourceSha, sourceTree, archives, lockBytes, proposal, confirmation, quality,
      environment: { node: process.versions.node, npm: execFileSync('npm', ['--version'], { encoding: 'utf8' }).trim() },
      context: { runId: env.GITHUB_RUN_ID ?? null, attempt: env.GITHUB_RUN_ATTEMPT ?? null, event: env.GITHUB_EVENT_NAME ?? 'local', workflow: env.GITHUB_WORKFLOW ?? null } });
    await writeFile(join(staging, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
    await verifyPreparedBundle(staging);
    await mkdir(resolve(cwd, 'reports'), { recursive: true });
    // A cópia pending fica no filesystem do destino; a renomeação final é atômica.
    const temporary = resolve(cwd, 'reports/release-bundle.pending');
    await rm(temporary, { recursive: true, force: true });
    const { cp } = await import('node:fs/promises');
    await cp(staging, temporary, { recursive: true });
    await rename(temporary, output);
    return manifest;
  } finally { await rm(directory, { recursive: true, force: true }); }
}

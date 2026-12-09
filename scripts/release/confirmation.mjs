import { execFileSync } from 'node:child_process';
import { readFile, mkdir, rename, rm, open, realpath } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { confirmationFiles, confirmationPath, planConfirmation } from '../lib/release-confirmation.mjs';

export function git(cwd, args) { return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trimEnd(); }
async function optionalFile(path) {
  try { return await readFile(path, 'utf8'); } catch (error) { if (error.code === 'ENOENT') return undefined; throw error; }
}
function sourceFiles(cwd, sha) {
  const files = {};
  for (const path of confirmationFiles) {
    if (git(cwd, ['ls-tree', '--name-only', sha, '--', path])) files[path] = execFileSync('git', ['show', `${sha}:${path}`], { cwd, encoding: 'utf8' });
  }
  return files;
}

export async function readConfirmation(cwd, { allowStale = false } = {}) {
  const text = await optionalFile(resolve(cwd, confirmationPath));
  if (text === undefined) return null;
  const record = JSON.parse(text);
  if (record.schemaVersion !== 1 || record.channel !== 'experimental' || record.canPublish !== false || !/^[a-f0-9]{40}$/.test(record.sourceSha)) throw new Error('Registro de confirmação inválido');
  git(cwd, ['merge-base', '--is-ancestor', record.sourceSha, 'HEAD']);
  if (git(cwd, ['rev-parse', `${record.sourceSha}^{tree}`]) !== record.sourceTree) throw new Error('Árvore de escopo divergente');
  const tracked = git(cwd, ['diff', '--name-only', record.sourceSha, '--']).split('\n').filter(Boolean);
  const untracked = git(cwd, ['ls-files', '--others', '--exclude-standard']).split('\n').filter(Boolean);
  const scopeChanged = [...tracked, ...untracked].some((path) => !confirmationFiles.includes(path));
  if (scopeChanged && !allowStale) throw new Error('Escopo mudou após confirmação; gerar nova proposta');
  const original = sourceFiles(cwd, record.sourceSha);
  const plan = planConfirmation({ ...record, digest: record.proposalDigest, files: original });
  const changedMetadata = [];
  for (const path of confirmationFiles) {
    if (await optionalFile(resolve(cwd, path)) === (plan.outputs[path] ?? original[path])) continue;
    if (!allowStale || path === confirmationPath) throw new Error(`Metadados confirmados divergentes: ${path}`);
    changedMetadata.push(path);
  }
  return { ...record, current: !scopeChanged && !changedMetadata.length, staleReasons: [...(scopeChanged ? ['scope-changed'] : []), ...changedMetadata.map((path) => `metadata-changed:${path}`)] };
}

export async function confirmVersion(cwd, options) {
  const lockPath = resolve(cwd, git(cwd, ['rev-parse', '--git-path', 'afds-confirm.lock']));
  const handle = await open(lockPath, 'wx');
  try {
    const sourceSha = git(cwd, ['rev-parse', 'HEAD']);
    if (git(cwd, ['status', '--porcelain'])) throw new Error('Checkout precisa estar limpo; preservar e resolver o trabalho atual');
    const proposal = JSON.parse(await readFile(resolve(cwd, options.proposal), 'utf8'));
    const sourceTree = git(cwd, ['rev-parse', 'HEAD^{tree}']);
    const plan = planConfirmation({ ...options, sourceSha, sourceTree, proposal, files: sourceFiles(cwd, sourceSha) });
    if (options.apply) {
      if (git(cwd, ['rev-parse', 'HEAD']) !== sourceSha || git(cwd, ['status', '--porcelain'])) throw new Error('Checkout mudou durante a confirmação');
      const root = await realpath(cwd);
      for (const path of Object.keys(plan.outputs)) {
        await mkdir(dirname(resolve(cwd, path)), { recursive: true });
        const parent = await realpath(dirname(resolve(cwd, path)));
        if (parent !== root && !parent.startsWith(`${root}/`)) throw new Error('Destino de confirmação fora do checkout');
      }
      // Registro escrito por último: falha parcial não produz confirmação válida.
      for (const [path, content] of Object.entries(plan.outputs)) {
        const target = resolve(cwd, path), temporary = `${target}.afds-tmp`;
        await mkdir(dirname(target), { recursive: true });
        let created = false;
        const file = await open(temporary, 'wx');
        try { created = true; await file.writeFile(content); await file.close(); await rename(temporary, target); }
        finally { await file.close(); if (created) await rm(temporary, { force: true }); }
      }
    }
    return { applied: Boolean(options.apply), sourceSha, version: plan.record.version, files: Object.keys(plan.outputs), canPublish: false };
  } finally { await handle.close(); await rm(lockPath, { force: true }); }
}

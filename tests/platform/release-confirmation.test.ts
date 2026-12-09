import { describe, expect, it } from 'vitest';
import { readFileSync, writeFileSync, existsSync, mkdirSync, symlinkSync, unlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { hash, manifestPaths, planConfirmation, verifyProposal } from '../../scripts/lib/release-confirmation.mjs';
import { confirmVersion, readConfirmation } from '../../scripts/release/confirmation.mjs';
import { buildVersionProposal } from '../../scripts/lib/version-proposal.mjs';
import { fixture, options, sha } from './release-fixtures';

describe('Confirmação explícita do grupo', () => {
  it('alinha versões e dependências internas no lockfile preservando raiz, apps, licenças e privacidade', () => {
    const input = options(); const plan = planConfirmation(input);
    const lock = JSON.parse(plan.outputs['package-lock.json']!);
    expect(plan.record).toMatchObject({ sourceSha: sha(1), sourceTree: sha(2), channel: 'experimental', canPublish: false });
    for (const path of manifestPaths.slice(0, 3)) {
      expect(JSON.parse(plan.outputs[path]!)).toMatchObject({ version: input.version, private: true });
      expect(JSON.parse(plan.outputs[path]!).license).toBeUndefined();
    }
    expect(lock.version).toBe('0.0.0'); expect(lock.packages[''].version).toBe('0.0.0');
    expect(lock.packages['apps/consumer-react'].version).toBe('0.0.0');
    expect(lock.packages['apps/consumer-react'].dependencies['@auronforge/react']).toBe(input.version);
    expect(lock.packages['packages/react'].dependencies['@auronforge/components']).toBe(input.version);
    expect(lock.packages['packages/components'].dependencies.lit).toBe('3.3.3');
    expect(plan.outputs['apps/storybook/package.json']).toBeUndefined();
    expect(plan.outputs['CHANGELOG.md']).toContain('confirmado, não publicado');
    expect(plan.outputs['releases/confirmation.json']).toContain(input.digest);
  });
  it('exige digest, revisão exata, responsável, motivo e canal Experimental', () => {
    for (const patch of [{ digest: '0'.repeat(64) }, { sourceSha: sha(3) }, { sourceTree: 'main' }, { version: '0.1.0' }, { version: '0.0.0-experimental.0' }, { approvedBy: '' }, { reason: 'a\nb' }]) expect(() => planConfirmation({ ...options(), ...patch })).toThrow();
    expect(() => verifyProposal({ ...options().proposal, canPublish: true }, options().digest)).toThrow('Digest');
    const invalid = { ...options().proposal, schemaVersion: 2 }; const { digest: _digest, ...data } = invalid; void _digest;
    expect(() => verifyProposal({ ...data, digest: hash(JSON.stringify(data)) }, hash(JSON.stringify(data)))).toThrow('contrato');
  });
  it('impede reutilização de versão publicada e notas ausentes para entradas sem classificação', () => {
    const input = options();
    const { markdown: _m, ...proposal } = buildVersionProposal({ sourceSha: sha(1), baseline: { sha: sha(2), version: input.version }, commits: [{ sha: sha(1), message: 'alteração desconhecida', parents: [] }] }); void _m;
    expect(() => planConfirmation({ ...input, proposal, digest: proposal.digest })).toThrow('publicada');
    expect(() => planConfirmation({ ...input, proposal, digest: proposal.digest, version: '0.1.0-experimental.1' })).toThrow('notas');
    expect(planConfirmation({ ...input, proposal, digest: proposal.digest, version: '0.1.0-experimental.1', notes: 'Revisão manual da mudança e dos contratos.' }).record.version).toBe('0.1.0-experimental.1');
    const { markdown: _n, ...none } = buildVersionProposal({ sourceSha: sha(1), commits: [] }); void _n;
    expect(() => planConfirmation({ ...input, proposal: none, digest: none.digest })).toThrow('sem impacto');
  });
  it('recusa origens desalinhadas ou com lockfile/identidade/privacidade inconsistentes', () => {
    for (const [path, patch] of [
      ['packages/tokens/package.json', { version: '9.0.0' }], ['packages/tokens/package.json', { private: false }],
      ['packages/react/package.json', { name: '@other/react' }], ['package-lock.json', { lockfileVersion: 2 }],
      ['package-lock.json', { packages: {} }]
    ] as const) {
      const input = options(); input.files[path] = JSON.stringify({ ...JSON.parse(input.files[path]!), ...patch });
      expect(() => planConfirmation(input)).toThrow();
    }
    const input = options(), lock = JSON.parse(input.files['package-lock.json']!);
    lock.packages['packages/react'].dependencies['@auronforge/components'] = '9.0.0'; input.files['package-lock.json'] = JSON.stringify(lock);
    expect(() => planConfirmation(input)).toThrow('Dependência interna');
  });
  it('não reescreve seção histórica ambígua e preserva conteúdo humano fora da seção ao reconfirmar', () => {
    const input = options(), first = planConfirmation(input);
    const withHistory = { ...input.files, ...first.outputs };
    const again = planConfirmation({ ...input, files: withHistory, notes: 'Notas novas revisadas.' });
    expect(again.outputs['CHANGELOG.md']?.match(/## 0.1.0-experimental.0/g)).toHaveLength(1);
    expect(again.outputs['CHANGELOG.md']).toContain('Notas novas');
    for (const text of [first.outputs['CHANGELOG.md']!.replace('<!-- /afds', '<!-- /invalid'), first.outputs['CHANGELOG.md']! + first.outputs['CHANGELOG.md']!]) expect(() => planConfirmation({ ...input, files: { ...withHistory, 'CHANGELOG.md': text } })).toThrow('ambígua');
    expect(() => planConfirmation({ ...input, files: { ...withHistory, 'releases/confirmation.json': '{}' } })).toThrow('ambígua');
  });
});

describe('Aplicação local e revisão posterior do registro', () => {
  it('faz prévia sem mudanças e aplica somente quando solicitado; permite verificar antes e depois do commit', async () => {
    const f = fixture();
    try {
      expect(await readConfirmation(f.cwd)).toBeNull();
      expect((await confirmVersion(f.cwd, { ...f.request, apply: false })).applied).toBe(false);
      expect(f.git(['status', '--porcelain'])).toBe('');
      expect((await confirmVersion(f.cwd, f.request)).applied).toBe(true);
      expect((await readConfirmation(f.cwd))?.version).toBe(f.input.version);
      f.commit(); expect((await readConfirmation(f.cwd))?.sourceSha).toBe(f.input.sourceSha);
      const storybook = join(f.cwd, 'apps/storybook/package.json'); writeFileSync(storybook, readFileSync(storybook, 'utf8').replace('"private": true', '"private": false'));
      await expect(readConfirmation(f.cwd)).rejects.toThrow('Metadados');
    } finally { f.cleanup(); }
  });
  it.each(['tracked', 'untracked'])('invalida escopo %s modificado após a confirmação', async (kind) => {
    const f = fixture();
    try {
      await confirmVersion(f.cwd, f.request); f.commit();
      writeFileSync(join(f.cwd, kind === 'tracked' ? 'README.md' : 'new-source.mjs'), 'Mudança nova');
      await expect(readConfirmation(f.cwd)).rejects.toThrow('Escopo mudou');
    } finally { f.cleanup(); }
  });
  it('preserva trabalho existente, recusa fonte antiga e respeita lock de outra execução', async () => {
    const f = fixture();
    try {
      writeFileSync(join(f.cwd, 'README.md'), 'Trabalho do usuário');
      await expect(confirmVersion(f.cwd, f.request)).rejects.toThrow('limpo');
      expect(readFileSync(join(f.cwd, 'README.md'), 'utf8')).toBe('Trabalho do usuário');
      f.commit(); await expect(confirmVersion(f.cwd, f.request)).rejects.toThrow('revisão exata');
      const path = join(f.cwd, '.git/afds-confirm.lock'); writeFileSync(path, 'outra execução');
      await expect(confirmVersion(f.cwd, f.request)).rejects.toThrow('EEXIST'); expect(readFileSync(path, 'utf8')).toBe('outra execução');
    } finally { f.cleanup(); }
  });
  it('recusa registro adulterado e árvores divergentes', async () => {
    const f = fixture();
    try {
      await confirmVersion(f.cwd, f.request);
      const path = join(f.cwd, 'releases/confirmation.json'), text = readFileSync(path, 'utf8'), record = JSON.parse(text);
      writeFileSync(path, JSON.stringify({ ...record, channel: 'stable' })); await expect(readConfirmation(f.cwd)).rejects.toThrow('inválido');
      writeFileSync(path, JSON.stringify({ ...record, sourceTree: sha(99) })); await expect(readConfirmation(f.cwd)).rejects.toThrow('Árvore');
      writeFileSync(path, JSON.stringify({ ...record, proposalDigest: '0'.repeat(64) })); await expect(readConfirmation(f.cwd)).rejects.toThrow('Digest');
    } finally { f.cleanup(); }
  });
  it('não escreve confirmação fora do checkout por diretório symlink', async () => {
    const f = fixture();
    try {
      symlinkSync('/tmp', join(f.cwd, 'releases')); f.commit();
      const sourceSha = f.git(['rev-parse', 'HEAD']), input = options(sourceSha, f.git(['rev-parse', 'HEAD^{tree}']));
      writeFileSync(f.request.proposal, JSON.stringify(input.proposal));
      await expect(confirmVersion(f.cwd, { ...f.request, digest: input.digest })).rejects.toThrow('fora do checkout');
      expect(JSON.parse(readFileSync(join(f.cwd, 'packages/tokens/package.json'), 'utf8')).version).toBe('0.0.0');
      unlinkSync(join(f.cwd, 'releases'));
    } finally { f.cleanup(); }
  });
  it('CLI exige argumentos e impede --apply em GitHub Actions', () => {
    const entry = resolve('scripts/release/confirm.mjs');
    const missing = spawnSync(process.execPath, [entry], { encoding: 'utf8' }); expect(missing.status).not.toBe(0); expect(missing.stderr).toContain('obrigatório');
    const f = fixture();
    try {
      const args = [entry, '--proposal', f.request.proposal, '--digest', f.input.digest, '--version', f.input.version, '--approved-by', 'Pessoa de teste', '--reason', 'Somente teste'];
      const preview = spawnSync(process.execPath, args, { cwd: f.cwd, encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: 'false' } });
      expect(preview.status, preview.stderr).toBe(0); expect(JSON.parse(preview.stdout).applied).toBe(false);
      const apply = spawnSync(process.execPath, [...args, '--apply'], { cwd: f.cwd, encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: 'true' } });
      expect(apply.status).not.toBe(0); expect(apply.stderr).toContain('CI não confirma'); expect(existsSync(join(f.cwd, 'releases/confirmation.json'))).toBe(false);
      mkdirSync(join(f.cwd, 'reports/notes')); writeFileSync(join(f.cwd, 'reports/notes/review.md'), 'Revisão humana.');
      const approved = spawnSync(process.execPath, [...args, '--apply', '--notes-file', 'reports/notes/review.md'], { cwd: f.cwd, encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: 'false' } });
      expect(approved.status, approved.stderr).toBe(0); expect(JSON.parse(approved.stdout).applied).toBe(true);
    } finally { f.cleanup(); }
  });
});

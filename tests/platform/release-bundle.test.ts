import { describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { archiveMetadata, createBundleManifest, verifyBundle } from '../../scripts/lib/release-bundle.mjs';
import { prepareBundle, verifyPreparedBundle } from '../../scripts/release/prepare.mjs';
import { confirmVersion } from '../../scripts/release/confirmation.mjs';
import { hash } from '../../scripts/lib/release-confirmation.mjs';
import { packageNames } from '../../scripts/lib/platform.mjs';
import { buildVersionProposal } from '../../scripts/lib/version-proposal.mjs';
import { fixture, options, sha } from './release-fixtures';

function archive(name: string, version = '0.0.0') {
  const bytes = Buffer.from(`bytes da plataforma de ${name}`);
  const packed = { name, version, filename: `${name.replace('@', '').replace('/', '-')}-${version}.tgz`, size: bytes.length, integrity: `sha512-${hash(bytes, 'sha512', 'base64')}`, shasum: hash(bytes, 'sha1') };
  return { bytes, packed, metadata: archiveMetadata(name, version, bytes, packed) };
}
function bundle(version = '0.0.0') {
  const archives = packageNames.map((name) => archive(name, version));
  const input = { sourceSha: sha(1), sourceTree: sha(2), archives: archives.map((a) => a.metadata), lockBytes: Buffer.from('lockfile'), quality: { stage: 'bootstrap', gates: {} }, environment: { node: '24.22.3', npm: '11.19.1' }, context: { runId: '123', attempt: '1' } };
  const files = Object.fromEntries(archives.map((a) => [a.metadata.filename, a.bytes]));
  return { input, files, archives };
}
const redigest = (manifest: ReturnType<typeof createBundleManifest>) => {
  const { digest: _digest, ...data } = manifest; void _digest;
  return { ...manifest, digest: hash(JSON.stringify(data)) };
};

describe('Bytes e identidade do bundle de ensaio', () => {
  it('confere metadados npm, sha256 e integridade sha512 dos mesmos bytes', () => {
    const a = archive(packageNames[0]!);
    expect(a.metadata.sha256).toBe(hash(a.bytes)); expect(a.metadata.integrity).toBe(a.packed.integrity);
    for (const patch of [{ filename: '../outside.tgz' }, { name: 'wrong' }, { version: '9.0.0' }, { size: 0 }, { shasum: '' }, { integrity: '' }]) expect(() => archiveMetadata(packageNames[0], '0.0.0', a.bytes, { ...a.packed, ...patch })).toThrow('divergentes');
    expect(() => archiveMetadata('outside', '0.0.0', a.bytes, a.packed)).toThrow();
  });
  it('vincula SHA, árvore, lockfile, contexto e digest com publicação bloqueada', () => {
    const b = bundle(); const manifest = createBundleManifest(b.input);
    expect(manifest).toMatchObject({ sourceSha: sha(1), sourceTree: sha(2), mode: 'bootstrap-rehearsal', version: '0.0.0', canPublish: false, proposalDigest: null, confirmationDigest: null });
    expect(manifest.pendingGates).toContain('distribution-license'); expect(manifest.blockers).toContain('version-not-confirmed');
    expect(verifyBundle(manifest, b.files)).toBe(true);
    const { markdown: _markdown, ...proposal } = buildVersionProposal({ sourceSha: sha(1), commits: [] }); void _markdown;
    expect(createBundleManifest({ ...b.input, proposal }).proposalDigest).toBe(proposal.digest);
  });
  it('confirmação não libera publicação e proposta de outro SHA não é reaproveitada', () => {
    const b = bundle('0.1.0-experimental.0'), c = options();
    expect(() => createBundleManifest(b.input)).toThrow('sem confirmação');
    expect(() => createBundleManifest({ ...b.input, confirmation: { version: '0.1.0' } })).toThrow('divergentes');
    const manifest = createBundleManifest({ ...b.input, confirmation: { version: '0.1.0-experimental.0', current: true }, proposal: c.proposal });
    expect(manifest.mode).toBe('confirmed-rehearsal'); expect(manifest.canPublish).toBe(false); expect(manifest.confirmationDigest).toMatch(/^[a-f0-9]{64}$/);
    expect(() => createBundleManifest({ ...b.input, sourceSha: sha(3), proposal: c.proposal })).toThrow('revisão empacotada');
    const { markdown: _m, ...published } = buildVersionProposal({ sourceSha: sha(1), baseline: { sha: sha(2), version: '0.1.0-experimental.0' }, commits: [] }); void _m;
    expect(createBundleManifest({ ...b.input, confirmation: { version: '0.1.0-experimental.0', current: true }, proposal: published }).blockers).toContain('version-already-published');
  });
  it('recusa grupo faltante/duplicado/desalinhado e metadados de origem incompletos', () => {
    const b = bundle();
    expect(() => createBundleManifest({ ...b.input, sourceSha: 'main' })).toThrow('SHA');
    expect(() => createBundleManifest({ ...b.input, sourceTree: 'main' })).toThrow('SHA');
    for (const archives of [b.input.archives.slice(0, 2), [b.input.archives[0]!, b.input.archives[0]!, b.input.archives[2]!], [b.input.archives[0]!, b.input.archives[1]!, { ...b.input.archives[2]!, version: '0.2.0' }]]) expect(() => createBundleManifest({ ...b.input, archives })).toThrow('grupo completo');
  });
  it('recusa bytes alterados, versão, nomes e manifestos adulterados sem confiar apenas no digest externo', () => {
    const b = bundle(), manifest = createBundleManifest(b.input);
    expect(() => verifyBundle({ ...manifest, canPublish: true }, b.files)).toThrow('adulterado');
    expect(() => verifyBundle({ ...manifest, digest: '' }, b.files)).toThrow('adulterado');
    expect(() => verifyBundle(redigest({ ...manifest, archives: manifest.archives.slice(0, 2) }), b.files)).toThrow('incompleto');
    expect(() => verifyBundle(redigest({ ...manifest, archives: [manifest.archives[0]!, manifest.archives[0]!, manifest.archives[2]!] }), b.files)).toThrow('incompleto');
    expect(() => verifyBundle(redigest({ ...manifest, archives: manifest.archives.map((a) => ({ ...a, version: a.name === packageNames[0] ? '0.1.0' : a.version })) }), b.files)).toThrow('incompleto');
    for (const patch of [{ size: 0 }, { sha256: '0'.repeat(64) }, { integrity: 'sha512-bad' }, { filename: '../outside.tgz' }]) expect(() => verifyBundle(redigest({ ...manifest, archives: [{ ...manifest.archives[0]!, ...patch }, ...manifest.archives.slice(1)] }), b.files)).toThrow('Bytes');
    expect(() => verifyBundle(manifest, {})).toThrow('Bytes');
    expect(() => verifyBundle(manifest, { ...b.files, extra: Buffer.from('x') })).toThrow('Arquivos');
    expect(() => verifyBundle(redigest({ ...manifest, version: '0.9.0' }), b.files)).toThrow('versão');
    expect(() => verifyBundle(manifest, { ...b.files, [manifest.archives[0]!.filename]: Buffer.from('adulterado') })).toThrow('Bytes');
  });
  it('verificador de diretório recusa arquivos extras e symlinks', async () => {
    const directory = mkdtempSync(join(tmpdir(), 'afds-bytes-')), b = bundle(), manifest = createBundleManifest(b.input);
    const file = join(directory, 'manifest.json');
    try {
      writeFileSync(file, JSON.stringify(manifest));
      for (const [name, bytes] of Object.entries(b.files)) writeFileSync(join(directory, name), bytes);
      expect((await verifyPreparedBundle(directory)).digest).toBe(manifest.digest);
      writeFileSync(join(directory, 'extra'), 'x'); await expect(verifyPreparedBundle(directory)).rejects.toThrow('três tarballs'); rmSync(join(directory, 'extra'));
      const archivePath = join(directory, manifest.archives[0]!.filename); rmSync(archivePath); symlinkSync(file, archivePath);
      await expect(verifyPreparedBundle(directory)).rejects.toThrow('Links'); rmSync(archivePath); writeFileSync(archivePath, b.archives[0]!.bytes);
      rmSync(file); symlinkSync(archivePath, file); await expect(verifyPreparedBundle(directory)).rejects.toThrow('arquivo regular');
    } finally { rmSync(directory, { recursive: true, force: true }); }
  });
  it('confirma em cópia Git, empacota versões reais alinhadas e instala os mesmos bytes sem publicação', async () => {
    const f = fixture();
    try {
      for (const name of ['tokens', 'components', 'react']) {
        const dir = join(f.cwd, `packages/${name}/dist`); mkdirSync(dir);
        writeFileSync(join(dir, 'index.js'), 'export {};\n'); writeFileSync(join(dir, 'index.d.ts'), 'export {};\n');
        if (name === 'tokens') writeFileSync(join(dir, 'tokens.css'), '/* ensaio */\n');
      }
      await confirmVersion(f.cwd, f.request); f.commit();
      const sourceSha = f.git(['rev-parse', 'HEAD']);
      const { markdown: _markdown, ...proposal } = buildVersionProposal({ sourceSha, commits: [{ sha: sourceSha, message: 'fix: ensaio', parents: [] }] }); void _markdown;
      writeFileSync(f.request.proposal, JSON.stringify(proposal));
      const manifest = await prepareBundle(f.cwd, {});
      expect(manifest).toMatchObject({ sourceSha, version: '0.1.0-experimental.0', canPublish: false, mode: 'confirmed-rehearsal' });
      expect(f.git(['status', '--porcelain'])).toBe('');
      expect((await verifyPreparedBundle(join(f.cwd, 'reports/release-bundle'))).digest).toBe(manifest.digest);
      expect(manifest.archives.every((a: { integrity: string }) => a.integrity.startsWith('sha512-'))).toBe(true);
      writeFileSync(join(f.cwd, 'README.md'), 'Escopo novo em develop'); f.commit();
      const changedSha = f.git(['rev-parse', 'HEAD']);
      const { markdown: _m, ...changedProposal } = buildVersionProposal({ sourceSha: changedSha, commits: [{ sha: changedSha, message: 'fix: novo escopo', parents: [] }] }); void _m;
      writeFileSync(f.request.proposal, JSON.stringify(changedProposal));
      const stale = await prepareBundle(f.cwd, {});
      expect(stale).toMatchObject({ mode: 'unconfirmed-rehearsal', confirmationCurrent: false, canPublish: false });
      expect(stale.staleReasons).toContain('scope-changed');
      const file = join(f.cwd, 'reports/release-bundle', manifest.archives[0]!.filename); writeFileSync(file, Buffer.from('adulterado'));
      await expect(verifyPreparedBundle(join(f.cwd, 'reports/release-bundle'))).rejects.toThrow('Bytes');
      await expect(prepareBundle(f.cwd, { GITHUB_SHA: sha(99) })).rejects.toThrow('workflow');
      expect(existsSync(join(f.cwd, 'reports/release-bundle'))).toBe(false);
    } finally { f.cleanup(); }
  }, 60_000);
});

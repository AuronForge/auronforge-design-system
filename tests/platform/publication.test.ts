import { describe, expect, it } from 'vitest';
// Helpers de plataforma em JS, com testes TS; sem contratos públicos de componentes.
import { assertArchiveEntries, assertBootstrapManifests, pendingGates } from '../../scripts/lib/platform.mjs';

const manifests = () => ['tokens', 'components', 'react'].map((name) => ({ name: `@auronforge/${name}`, version: '0.0.0', private: true, publishConfig: { registry: 'https://npm.pkg.github.com' }, dependencies: { lit: '3.3.3' } }));
describe('Proteções de empacotamento e publicação no bootstrap', () => {
  it('aceita apenas os três pacotes privados com dependências fixadas', () => {
    expect(() => assertBootstrapManifests(manifests())).not.toThrow();
    expect(() => assertBootstrapManifests(manifests().slice(1))).toThrow('três');
    const duplicate = manifests(); duplicate[2] = duplicate[0]!;
    expect(() => assertBootstrapManifests(duplicate)).toThrow('duplicados');
    const missing = manifests(); missing[0]!.name = '@auronforge/outro';
    expect(() => assertBootstrapManifests(missing)).toThrow('ausente');
  });
  it('bloqueia publicação acidental, versão divergente, registry incorreto e dependência flutuante', () => {
    for (const patch of [{ private: false }, { version: '1.0.0' }, { publishConfig: { registry: 'https://registry.npmjs.org' } }, { dependencies: { lit: '^3.3.3' } }, { dependencies: { '@auronforge/outro': '0.0.0' } }]) {
      const packages = manifests();
      Object.assign(packages[0]!, patch);
      expect(() => assertBootstrapManifests(packages)).toThrow();
    }
    const packages = manifests();
    Object.assign(packages[0]!, { dependencies: undefined });
    expect(() => assertBootstrapManifests(packages)).not.toThrow();
  });
  it('rejeita arquivos privados, traversal e artefatos incompletos', () => {
    const valid = ['package/package.json', 'package/README.md', 'package/dist/index.js', 'package/dist/index.d.ts'];
    expect(() => assertArchiveEntries(valid)).not.toThrow();
    expect(() => assertArchiveEntries([])).toThrow('Manifest');
    for (const entry of ['package/.npmrc', 'package/.env', 'package/dist/.npmrc', 'package/dist/.env.local', 'package/src/index.ts', '../secret', 'package/dist/../../secret']) expect(() => assertArchiveEntries([...valid, entry])).toThrow('indevido');
    expect(() => assertArchiveEntries(valid.filter((p) => p.endsWith('.json')))).toThrow('incompleto');
  });
  it('exige evidência e status verificado para cada gate', () => {
    const pending = pendingGates({ a: { status: 'pending', evidence: null }, b: { status: 'verified', evidence: null }, c: { status: 'verified', evidence: 'ci/123' } });
    expect(pending).toContain('a');
    expect(pending).toContain('b');
    expect(pending).not.toContain('c');
    expect(pendingGates({})).toHaveLength(8);
  });
});

import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { buildVersionProposal, compareVersions, parseVersion, readPublicationReceipt, suggestVersion } from '../../scripts/lib/version-proposal.mjs';
import { packageNames } from '../../scripts/lib/platform.mjs';

const sha = (n: number) => n.toString(16).padStart(40, '0');
const commit = (n: number, message: string, parents = [sha(n - 1)]) => ({ sha: sha(n), message, parents });
const proposal = (commits: ReturnType<typeof commit>[], baseline = null) => buildVersionProposal({ sourceSha: sha(90), commits, baseline });
const receipt = () => ({ status: 'complete', version: '0.1.0-experimental.0', sourceSha: sha(1), registry: 'https://npm.pkg.github.com', packages: packageNames.map((name) => ({ name, version: '0.1.0-experimental.0', integrity: `sha512-${Buffer.alloc(64).toString('base64')}` })) });
const release = (r = receipt()) => ({ tag_name: 'v0.1.0-experimental.0', html_url: 'https://github.com/AuronForge/auronforge-design-system/releases/tag/v0.1.0-experimental.0', body: `<!-- afds-publication:v1 ${JSON.stringify(r)} -->` });

describe('Política de versão proposta', () => {
  it.each(['01.2.3', '1.2', '1.2.3-beta.0', '1.2.3-experimental.01', '1.2.3+build', '9007199254740992.0.0'])('rejeita %s', (version) => {
    expect(() => parseVersion(version)).toThrow();
  });
  it('compara core, pré-release e stable numericamente', () => {
    expect(parseVersion('0.1.0-experimental.0')).toEqual({ major: 0, minor: 1, patch: 0, pre: 0 });
    for (const [a, b] of [['2.0.0', '1.9.9'], ['0.10.0', '0.9.99'], ['1.0.10', '1.0.9'], ['1.0.0', '1.0.0-experimental.1'], ['1.0.0-experimental.10', '1.0.0-experimental.9']]) {
      expect(compareVersions(a, b)).toBe(1);
      expect(compareVersions(b, a)).toBe(-1);
    }
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
  });
  it.each([
    [null, 'none', null], [null, 'patch', '0.1.0-experimental.0'],
    ['0.2.3', 'major', '0.3.0'], ['1.2.3', 'major', '2.0.0'],
    ['1.2.3', 'minor', '1.3.0'], ['1.2.3', 'patch', '1.2.4'],
    ['0.1.0-experimental.0', 'patch', '0.1.0-experimental.1'],
    ['0.1.0-experimental.3', 'minor', '0.1.0-experimental.4'],
    ['0.1.0-experimental.3', 'major', '0.2.0-experimental.0'],
    ['1.0.0-experimental.3', 'major', '2.0.0-experimental.0']
  ])('sugere a partir de %s e %s', (previous, impact, expected) => expect(suggestVersion(previous, impact)).toBe(expected));
  it('falha com impacto desconhecido e overflow', () => {
    expect(() => suggestVersion(null, 'random')).toThrow('Impacto');
    expect(() => suggestVersion('1.0.9007199254740991', 'patch')).toThrow('limite');
  });
});

describe('Recibo do grupo completo publicado', () => {
  it('identifica versão, tag e SHA sem inferir por data de criação', () => {
    expect(readPublicationReceipt(release())).toMatchObject({ version: '0.1.0-experimental.0', sha: sha(1), tag: 'v0.1.0-experimental.0' });
  });
  it('recusa recibo ausente, duplicado, inválido ou parcial', () => {
    expect(() => readPublicationReceipt({})).toThrow('Versão');
    expect(() => readPublicationReceipt({ tag_name: 'v1.0.0' })).toThrow('recibo');
    expect(() => readPublicationReceipt({ ...release(), body: `${release().body}${release().body}` })).toThrow('único');
    expect(() => readPublicationReceipt({ ...release(), body: '<!-- afds-publication:v1 invalid -->' })).toThrow();
    for (const patch of [{ status: 'partial' }, { version: '0.2.0' }, { sourceSha: 'main' }, { registry: 'https://registry.npmjs.org' }, { packages: null }, { packages: [] }]) {
      expect(() => readPublicationReceipt(release({ ...receipt(), ...patch } as ReturnType<typeof receipt>))).toThrow('inconsistente');
    }
    for (const field of [{ name: 'other' }, { version: '0.2.0' }, { integrity: 'sha512-missing' }]) {
      const r = receipt(); Object.assign(r.packages[0]!, field);
      expect(() => readPublicationReceipt(release(r))).toThrow('incompleto');
    }
  });
});

describe('Proposta vinculada ao conjunto e revisão humana', () => {
  it('classifica Conventional Commits, mantém técnicos e reconhece as duas marcações de quebra', () => {
    const p = proposal([commit(1, 'DOCS: contexto'), commit(2, 'fix(input): corrigir valor'), commit(3, 'feat: novo token'), commit(4, 'refactor!: alterar contrato'), commit(5, 'chore: atualizar\n\nBREAKING-CHANGE: peer removido')]);
    expect(p.impact).toBe('major'); expect(p.entries.filter((e) => e.breaking)).toHaveLength(2);
    expect(p.candidate).toBe('0.1.0-experimental.0'); expect(p.canPublish).toBe(false);
    expect(p.confirmation).toBe('pending-human-review'); expect(p.group).toEqual(packageNames);
    expect(proposal([commit(1, 'feat: a\n\nBREAKING CHANGE: contrato')]).impact).toBe('major');
    expect(proposal([commit(1, 'feat: a')]).impact).toBe('minor');
    expect(proposal([commit(1, 'fix: a')]).impact).toBe('patch');
  });
  it('não inventa release para docs/ci nem duplica commits/merges de sincronização', () => {
    const c = commit(1, 'ci: preparar esteira');
    const p = proposal([c, c, commit(2, 'Merge pull request #1', [sha(1), sha(3)])]);
    expect(p.status).toBe('no-version-impact'); expect(p.candidate).toBeNull();
    expect(p.entries).toHaveLength(1); expect(p.excluded).toEqual([{ sha: sha(2), reason: 'merge' }]);
  });
  it('rastreia reversões e duplas reversões sem depender da ordem recebida', () => {
    const feature = commit(1, 'feat: a');
    const revert = commit(2, `revert: a\n\nThis reverts commit ${sha(1)}.`);
    const double = commit(3, `revert: voltar a\n\nThis reverts commit ${sha(2)}.`);
    expect(proposal([feature, revert]).entries).toHaveLength(0);
    expect(proposal([double, feature, revert]).entries.map((e) => e.sha)).toEqual([sha(1)]);
    expect(proposal([revert]).reviewRequired[0]?.reason).toBe('revert-outside-range');
    expect(() => proposal([commit(1, `revert: ciclo\n\nThis reverts commit ${sha(2)}.`), commit(2, `revert: ciclo\n\nThis reverts commit ${sha(1)}.`)])).toThrow('Ciclo');
  });
  it('bloqueia sugestão automática quando houver mensagem sem classificação segura', () => {
    const p = proposal([commit(1, 'fix: a'), commit(2, 'alteração sem convenção')]);
    expect(p.candidate).toBeNull(); expect(p.status).toBe('needs-review'); expect(p.markdown).toContain('non-conventional');
  });
  it('escapa conteúdo de commits no Markdown e mantém digest estável sensível ao SHA e à base', () => {
    const p = proposal([commit(1, 'fix: <img> [link](x) *a* | #title `code` &')]);
    expect(p.markdown).toContain('&lt;img&gt;'); expect(p.markdown).toContain('\\[link\\]');
    const { digest, markdown: _markdown, ...data } = p;
    expect(_markdown).toContain(digest);
    expect(digest).toBe(createHash('sha256').update(JSON.stringify(data)).digest('hex'));
    expect(proposal([commit(1, 'fix: <img> [link](x) *a* | #title `code` &')]).digest).toBe(digest);
    const changed = buildVersionProposal({ sourceSha: sha(91), commits: [], baseline: { version: '0.2.0', sha: sha(10) }, context: { baseSha: sha(9) } });
    expect(changed.digest).not.toBe(digest); expect(changed.markdown).toContain('0.2.0'); expect(changed.markdown).toContain('Nenhuma entrada');
  });
  it('valida SHAs, mensagens, pais e colisões de dados', () => {
    expect(() => buildVersionProposal({ sourceSha: 'main', commits: [] })).toThrow('SHA');
    expect(() => buildVersionProposal({ sourceSha: sha(90), baseline: { sha: 'bad', version: '1.0.0' }, commits: [] })).toThrow('SHA');
    expect(() => proposal([{ ...commit(1, 'a'), sha: 'bad' }])).toThrow('Commit');
    expect(() => proposal([commit(1, 'a'), commit(1, 'b')])).toThrow('divergentes');
  });
});

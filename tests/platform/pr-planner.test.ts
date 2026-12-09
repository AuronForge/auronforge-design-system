import { describe, expect, it } from 'vitest';
import { classifyRelease, planPullRequests } from '../../scripts/lib/pr-planner.mjs';

const main = 'a'.repeat(40), develop = 'd'.repeat(40), branch = 'release/ciclo-123456789abc';
type Pull = { number?: number; head: string; base: string; state: string; merged: boolean; mergeSha: string };
const pull = (head: string, base: string, state = 'open', merged = false): Pull => ({ head, base, state, merged, mergeSha: 'f'.repeat(40) });
function snapshot() {
  return { refs: { main, develop } as Record<string, string>, pulls: [] as Pull[], publishedShas: [] as string[], differences: { 'main...develop': true } as Record<string, boolean> };
}
function release() {
  const s = snapshot(); s.refs[branch] = main;
  Object.assign(s.differences, { [`${branch}...develop`]: true, [`main...${branch}`]: true, [`develop...${branch}`]: true, [`${branch}...main`]: true, 'develop...main': true });
  return s;
}
const event = { branch: 'develop', sha: develop, deleted: false };

describe('Estados do ciclo e promoção exclusivamente por PR', () => {
  it.each([
    ['complete', [pull(branch, 'main', 'closed', true)], ['f'.repeat(40)]],
    ['awaiting-publication', [pull(branch, 'main', 'closed', true)], []],
    ['stabilizing', [pull(branch, 'main')], []],
    ['paused', [pull(branch, 'main', 'closed')], []],
    ['accumulating', [pull('develop', branch)], []],
    ['stabilizing', [pull('develop', branch, 'closed', true)], []],
    ['paused', [pull('develop', branch, 'closed')], []],
    ['accumulating', [], []]
  ])('identifica %s', (expected, pulls, published) => {
    expect(classifyRelease(branch, pulls, published)).toBe(expected);
  });
  it('recusa inferir estado de uma release sem histórico', () => {
    expect(classifyRelease('release/0.1.0', [], [])).toBe('unmanaged');
    const s = snapshot(); s.refs['release/0.1.0'] = main;
    expect(() => planPullRequests(s, event)).toThrow('sem histórico');
  });
  it('cria ciclo a partir de main e propõe develop para o destino vazio', () => {
    const p = planPullRequests(snapshot(), event);
    expect(p.actions).toEqual([
      { type: 'create-cycle', branch: `release/ciclo-${develop.slice(0, 12)}`, from: 'main', expectedFrom: main },
      { type: 'open-draft', head: 'develop', base: `release/ciclo-${develop.slice(0, 12)}`, kind: 'promotion', expectedHead: develop, expectedBase: main }
    ]);
  });
  it('mantém o PR acumulador e não move commits para release', () => {
    const s = release(); s.pulls.push(pull('develop', branch));
    expect(planPullRequests(s, event).actions).toEqual([]);
  });
  it('recupera criação parcial sem duplicar branch nem promover conteúdo', () => {
    const s = release();
    const p = planPullRequests(s, event);
    expect(p.actions).toHaveLength(1);
    expect(p.actions[0]).toMatchObject({ type: 'open-draft', head: 'develop', base: branch });
    s.refs[branch] = 'b'.repeat(40);
    expect(() => planPullRequests(s, event)).toThrow('divergiu');
  });
  it('durante estabilização abre entrega/sync e mantém novas features fora da release', () => {
    const s = release(); s.pulls.push(pull('develop', branch, 'closed', true));
    const p = planPullRequests(s, event);
    expect(p.actions.map((a) => [a.head, a.base])).toEqual([[branch, 'main'], [branch, 'develop']]);
    s.pulls.push(pull(branch, 'main'), pull(branch, 'develop'));
    expect(planPullRequests(s, event).actions).toEqual([]);
  });
  it.each([pull(branch, 'main', 'closed'), pull(branch, 'main', 'closed', true)])('não reabre um ciclo pausado ou esperando publicação', (previous) => {
    const s = release(); s.pulls.push(previous);
    expect(planPullRequests(s, event).actions).toEqual([]);
  });
  it('só permite o próximo ciclo após publicação identificada', () => {
    const s = release(); s.pulls.push(pull(branch, 'main', 'closed', true)); s.publishedShas.push('f'.repeat(40));
    expect(planPullRequests(s, event).actions[0]?.type).toBe('create-cycle');
    s.refs[`release/ciclo-${develop.slice(0, 12)}`] = main;
    s.pulls.push(pull(`release/ciclo-${develop.slice(0, 12)}`, 'main', 'closed', true));
    expect(() => planPullRequests(s, event)).toThrow('já utilizada');
  });
  it('não cria ciclo de sincronização sem alteração de conteúdo', () => {
    const s = snapshot(); s.differences['main...develop'] = false;
    expect(planPullRequests(s, event).actions).toEqual([]);
  });
  it('interrompe antes de planejar mutações quando há duas releases ativas', () => {
    const s = release(); s.refs['release/ciclo-aaaaaaaaaaaa'] = main;
    expect(() => planPullRequests(s, event)).toThrow('Mais de uma');
  });
});

describe('Branches de trabalho, hotfix e sincronização', () => {
  it.each(['feature/x', 'fix/x', 'chore/x'])('propõe um draft de %s para develop e reutiliza o aberto', (head) => {
    const s = snapshot(); s.refs[head] = develop; s.differences[`develop...${head}`] = true;
    const e = { ...event, branch: head };
    expect(planPullRequests(s, e).actions[0]).toMatchObject({ type: 'open-draft', head, base: 'develop' });
    s.pulls.push(pull(head, 'develop'));
    expect(planPullRequests(s, e).actions).toEqual([]);
  });
  it('preserva PR fechado deliberadamente; branch reutilizada após merge pode gerar outro', () => {
    const s = snapshot(); s.refs['feature/x'] = develop; s.differences['develop...feature/x'] = true;
    s.pulls.push(pull('feature/x', 'develop', 'closed'));
    expect(planPullRequests(s, { ...event, branch: 'feature/x' }).notes[0]).toContain('reabertura manual');
    s.pulls[0]!.merged = true;
    expect(planPullRequests(s, { ...event, branch: 'feature/x' }).actions).toHaveLength(1);
    s.pulls[0]!.number = 2;
    s.pulls.push({ ...pull('feature/x', 'develop', 'closed'), number: 1 });
    expect(planPullRequests(s, { ...event, branch: 'feature/x' }).actions).toHaveLength(1);
  });
  it('hotfix exige main na revisão publicada e abre apenas um draft', () => {
    const s = snapshot(); s.refs['hotfix/x'] = develop; s.differences['main...hotfix/x'] = true;
    const e = { ...event, branch: 'hotfix/x' };
    expect(() => planPullRequests(s, e)).toThrow('revisão publicada');
    s.publishedShas.push(main);
    expect(planPullRequests(s, e).actions[0]).toMatchObject({ head: 'hotfix/x', base: 'main', kind: 'hotfix' });
  });
  it('main propõe sync em develop e na release ativa', () => {
    const s = release(); s.pulls.push(pull('develop', branch));
    const p = planPullRequests(s, { ...event, branch: 'main', sha: main });
    expect(p.actions.map((a) => a.base)).toEqual(['develop', branch]);
    s.pulls.push(pull(branch, 'main', 'closed', true));
    expect(planPullRequests(s, { ...event, branch: 'main', sha: main }).actions.map((a) => a.base)).toEqual(['develop']);
  });
  it('main sem release ativa pode sincronizar sem abrir ciclo novo', () => {
    const s = snapshot(); s.differences['develop...main'] = true;
    expect(planPullRequests(s, { ...event, branch: 'main', sha: main }).actions).toHaveLength(1);
  });
  it('eventos obsoletos, exclusões e branches fora de escopo não escrevem', () => {
    expect(planPullRequests(snapshot(), { ...event, sha: 'old' }).actions).toEqual([]);
    expect(planPullRequests(snapshot(), { ...event, deleted: true }).actions).toEqual([]);
    expect(planPullRequests(snapshot(), { branch: 'teste' }).actions).toEqual([]);
    const s = snapshot(); delete s.refs.main;
    expect(() => planPullRequests(s, event)).toThrow('precisam existir');
  });
  it('push em release reconhecida trata a estabilização', () => {
    const s = release(); s.pulls.push(pull(branch, 'main'));
    expect(planPullRequests(s, { branch }).actions[0]).toMatchObject({ head: branch, base: 'develop' });
  });
});

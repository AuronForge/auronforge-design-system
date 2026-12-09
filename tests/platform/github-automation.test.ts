import { describe, expect, it, vi } from 'vitest';
import { createGitHubClient, collectSnapshot, executePlan } from '../../scripts/automation/github.mjs';

const sha = 'a'.repeat(40);
const cycle = { type: 'create-cycle', branch: 'release/ciclo-aaaaaaaaaaaa', from: 'main', expectedFrom: sha };
const draft = { type: 'open-draft', head: 'feature/x', base: 'develop', kind: 'work', expectedHead: sha, expectedBase: sha };
function executor() {
  return { repository: 'owner/repo', ref: vi.fn().mockResolvedValue(sha), list: vi.fn().mockResolvedValue([]), request: vi.fn().mockResolvedValue({ number: 12, html_url: 'https://github.com/owner/repo/pull/12' }) };
}

describe('Cliente com paginação e sem exposição de credenciais', () => {
  it('valida entrada e usa origem fixa da API', async () => {
    expect(() => createGitHubClient({ repository: 'https://evil', token: 'secret' })).toThrow('obrigatórios');
    expect(() => createGitHubClient({ repository: 'owner/repo', token: '' })).toThrow('obrigatórios');
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ object: { sha } }), { status: 200 }));
    const api = createGitHubClient({ repository: 'owner/repo', token: 'secret', fetcher });
    expect(await api.ref('feature/x')).toBe(sha);
    expect(fetcher.mock.calls[0]?.[0]).toBe('https://api.github.com/repos/owner/repo/git/ref/heads/feature%2Fx');
    expect(fetcher.mock.calls[0]?.[1]).toMatchObject({ headers: { 'Content-Type': 'application/json', 'User-Agent': 'auronforge-ci-pr-reconciler' } });
  });
  it('não inclui corpo ou token em mensagem de falha de acesso', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('secret from remote', { status: 403 }));
    const api = createGitHubClient({ repository: 'owner/repo', token: 'secret', fetcher });
    await expect(api.request('POST', '/pulls', { title: 'x' })).rejects.toThrow('GitHub 403');
    await expect(api.request('GET', '/branches')).rejects.not.toThrow('secret');
  });
  it('trata 204 e pagina resultados sem truncar silenciosamente', async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(Array.from({ length: 100 }, (_, n) => n))))
      .mockResolvedValueOnce(new Response('[100]'));
    const api = createGitHubClient({ repository: 'owner/repo', token: 'secret', fetcher });
    expect(await api.request('POST', '/test')).toBeNull();
    expect(await api.list('/pulls?state=all')).toHaveLength(101);
    expect(String(fetcher.mock.calls[2]?.[0])).toContain('&per_page=100&page=2');
  });
  it('recusa resposta inválida e limite excedido', async () => {
    let fetcher = vi.fn<typeof fetch>().mockImplementation(async () => new Response('{}'));
    await expect(createGitHubClient({ repository: 'owner/repo', token: 'x', fetcher }).list('/branches')).rejects.toThrow('inválida');
    fetcher = vi.fn<typeof fetch>().mockImplementation(async () => new Response(JSON.stringify(Array.from({ length: 100 }, () => ({})))));
    await expect(createGitHubClient({ repository: 'owner/repo', token: 'x', fetcher }).list('/branches')).rejects.toThrow('Limite');
  });
});

describe('Execução limitada a criar branch e PR draft', () => {
  it('dry run padrão não faz chamadas nem mutações', async () => {
    const api = executor();
    expect(await executePlan(api, { actions: [cycle, draft] })).toHaveLength(2);
    expect(api.request).not.toHaveBeenCalled();
    expect(api.ref).not.toHaveBeenCalled();
  });
  it('cria ref a partir do SHA conferido e sempre cria draft', async () => {
    const api = executor();
    await executePlan(api, { actions: [cycle, draft] }, { dryRun: false });
    expect(api.request.mock.calls.map((c) => c[0])).toEqual(['POST', 'POST']);
    expect(api.request.mock.calls[0]?.[1]).toBe('/git/refs');
    expect(api.request.mock.calls[1]?.[2]).toMatchObject({ draft: true, head: 'feature/x', base: 'develop' });
    expect(api.request.mock.calls[1]?.[2].title).toMatch(/^feat:/);
  });
  it.each([
    ['fix/x', 'work', 'fix:'], ['chore/x', 'work', 'chore:'], ['hotfix/x', 'hotfix', 'fix:'], ['develop', 'promotion', 'chore:']
  ])('título convencional para %s', async (head, kind, title) => {
    const api = executor(); await executePlan(api, { actions: [{ ...draft, head, kind }] }, { dryRun: false });
    expect(api.request.mock.calls[0]?.[2].title).toContain(title);
  });
  it('reutiliza PR aberto sem editar título, descrição ou readiness', async () => {
    const api = executor(); api.list.mockResolvedValue([{ number: 7, state: 'open' }]);
    expect(await executePlan(api, { actions: [draft] }, { dryRun: false })).toEqual([{ number: 7, reused: true }]);
    expect(api.request).not.toHaveBeenCalled();
  });
  it('interrompe se origem/base mudaram', async () => {
    const api = executor(); api.ref.mockResolvedValue('changed');
    await expect(executePlan(api, { actions: [cycle] }, { dryRun: false })).rejects.toThrow('Base mudou');
    await expect(executePlan(api, { actions: [draft] }, { dryRun: false })).rejects.toThrow('Refs mudaram');
    expect(api.request).not.toHaveBeenCalled();
  });
  it('conflito de criação só é reutilizado com SHA idêntico', async () => {
    const api = executor(); api.request.mockRejectedValue(Object.assign(new Error('exists'), { status: 422 }));
    await expect(executePlan(api, { actions: [cycle] }, { dryRun: false })).resolves.toEqual([{ branch: cycle.branch }]);
    api.ref.mockResolvedValueOnce(sha).mockResolvedValueOnce('different');
    await expect(executePlan(api, { actions: [cycle] }, { dryRun: false })).rejects.toThrow('exists');
    api.request.mockRejectedValue(new Error('denied'));
    await expect(executePlan(api, { actions: [cycle] }, { dryRun: false })).rejects.toThrow('denied');
  });
  it('recusa operações de merge, atualização de refs e publicação', async () => {
    const api = executor();
    for (const type of ['merge', 'publish', 'update-ref']) await expect(executePlan(api, { actions: [{ type }] }, { dryRun: false })).rejects.toThrow('fora da lista');
    expect(api.request).not.toHaveBeenCalled();
  });
  it('respeita fechamento humano concorrente e criação concorrente do mesmo PR', async () => {
    const api = executor();
    api.list.mockResolvedValue([{ state: 'closed', merged_at: null }]);
    await expect(executePlan(api, { actions: [draft] }, { dryRun: false })).rejects.toThrow('reabertura manual');
    expect(api.request).not.toHaveBeenCalled();
    api.list.mockResolvedValueOnce([]).mockResolvedValueOnce([{ number: 9, state: 'open' }]);
    api.request.mockRejectedValue(Object.assign(new Error('already exists'), { status: 422 }));
    await expect(executePlan(api, { actions: [draft] }, { dryRun: false })).resolves.toEqual([{ number: 9, reused: true }]);
    api.list.mockResolvedValue([]);
    await expect(executePlan(api, { actions: [draft] }, { dryRun: false })).rejects.toThrow('already exists');
    api.request.mockRejectedValue(new Error('denied'));
    await expect(executePlan(api, { actions: [draft] }, { dryRun: false })).rejects.toThrow('denied');
  });
});

it('coleta apenas PRs do repositório e publicações não draft; compara SHAs', async () => {
  const api = {
    list: vi.fn().mockImplementation(async (path) => {
      if (path === '/branches') return ['main', 'develop', 'release/ciclo-aaaaaaaaaaaa', 'feature/x', 'hotfix/x'].map((name) => ({ name, commit: { sha } }));
      if (path.startsWith('/pulls')) return [
        { number: 1, head: { ref: 'develop', repo: { full_name: 'owner/repo' } }, base: { ref: 'main' }, state: 'closed', merged_at: 'date', merge_commit_sha: sha },
        { number: 2, head: { ref: 'feature/x', repo: { full_name: 'fork/repo' } }, base: { ref: 'main' }, state: 'open' },
        { head: { repo: null } }
      ];
      if (path === '/releases') return [{ tag_name: 'v1', draft: false }, { tag_name: 'v2', draft: true }];
      return [{ name: 'v1', commit: { sha } }, { name: 'v2', commit: { sha: 'other' } }];
    }),
    request: vi.fn().mockResolvedValue({ ahead_by: 1, files: [{ filename: 'x' }] })
  };
  const s = await collectSnapshot(api, 'owner/repo', { branch: 'feature/x' });
  expect(s.pulls).toHaveLength(1);
  expect(s.publishedShas).toEqual([sha]);
  expect(s.differences['develop...feature/x']).toBe(true);
  expect(api.request.mock.calls[0]?.[1]).toContain(`${sha}...${sha}`);
  api.request.mockResolvedValue({ ahead_by: 0, files: [] });
  const hotfix = await collectSnapshot(api, 'owner/repo', { branch: 'hotfix/x' });
  expect(hotfix.differences['main...hotfix/x']).toBe(false);
  api.list.mockImplementation(async (path) => path === '/branches' ? [] : []);
  expect((await collectSnapshot(api, 'owner/repo', { branch: 'feature/x' })).differences).toEqual({});
});

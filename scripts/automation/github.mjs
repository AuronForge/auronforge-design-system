export function createGitHubClient({ repository, token, fetcher = fetch }) {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository) || !token) throw new Error('Repositório e token obrigatórios');
  const prefix = `/repos/${repository}`;
  async function request(method, path, body) {
    const response = await fetcher(`https://api.github.com${prefix}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json', 'User-Agent': 'auronforge-ci-pr-reconciler', 'X-GitHub-Api-Version': '2022-11-28' },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    if (!response.ok) {
      const error = new Error(`GitHub ${response.status}: ${method} ${path}. Conferir permissões/configuração; nenhuma aprovação ou merge será realizado.`);
      error.status = response.status;
      throw error;
    }
    return response.status === 204 ? null : response.json();
  }
  async function list(path) {
    const all = [];
    for (let page = 1; page <= 20; page++) {
      const items = await request('GET', `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
      if (!Array.isArray(items)) throw new Error('Resposta de paginação inválida');
      all.push(...items);
      if (items.length < 100) return all;
    }
    throw new Error('Limite de paginação atingido; leitura incompleta não autoriza mutações');
  }
  const ref = async (branch) => (await request('GET', `/git/ref/heads/${encodeURIComponent(branch)}`)).object.sha;
  return { repository, request, list, ref };
}

export async function collectSnapshot(api, repository, event) {
  const [branches, rawPulls, releases, tags] = await Promise.all([
    api.list('/branches'), api.list('/pulls?state=all'), api.list('/releases'), api.list('/tags')
  ]);
  const refs = Object.fromEntries(branches.map((b) => [b.name, b.commit.sha]));
  const pulls = rawPulls.filter((p) => p.head.repo?.full_name === repository).map((p) => ({
    number: p.number, head: p.head.ref, base: p.base.ref, state: p.state,
    merged: Boolean(p.merged_at), mergeSha: p.merge_commit_sha
  }));
  const publishedTags = new Set(releases.filter((r) => !r.draft).map((r) => r.tag_name));
  const publishedShas = tags.filter((t) => publishedTags.has(t.name)).map((t) => t.commit.sha);
  const pairs = new Set(['main...develop', 'develop...main']);
  for (const branch of Object.keys(refs).filter((b) => b.startsWith('release/'))) {
    pairs.add(`${branch}...develop`); pairs.add(`main...${branch}`);
    pairs.add(`develop...${branch}`); pairs.add(`${branch}...main`);
  }
  if (/^(feature|fix|chore)\//.test(event.branch)) pairs.add(`develop...${event.branch}`);
  if (event.branch.startsWith('hotfix/')) pairs.add(`main...${event.branch}`);
  /** @type {Record<string, boolean>} */
  const differences = {};
  for (const pair of pairs) {
    const [base, head] = pair.split('...');
    if (!refs[base] || !refs[head]) continue;
    const diff = await api.request('GET', `/compare/${refs[base]}...${refs[head]}`);
    differences[pair] = diff.ahead_by > 0 && diff.files.length > 0;
  }
  return { refs, pulls, publishedShas, differences };
}

export async function executePlan(api, plan, { dryRun = true } = {}) {
  const results = [];
  for (const action of plan.actions) {
    if (dryRun) { results.push({ action, dryRun: true }); continue; }
    if (action.type === 'create-cycle') {
      if (await api.ref(action.from) !== action.expectedFrom) throw new Error('Base mudou; executar reconciliação novamente');
      try {
        await api.request('POST', '/git/refs', { ref: `refs/heads/${action.branch}`, sha: action.expectedFrom });
      } catch (error) {
        if (error.status !== 422 || await api.ref(action.branch) !== action.expectedFrom) throw error;
      }
      results.push({ branch: action.branch });
    } else if (action.type === 'open-draft') {
      if (await api.ref(action.head) !== action.expectedHead || await api.ref(action.base) !== action.expectedBase) throw new Error('Refs mudaram; executar reconciliação novamente');
      const pairQuery = `/pulls?state=all&head=${encodeURIComponent(`${api.repository.split('/')[0]}:${action.head}`)}&base=${encodeURIComponent(action.base)}`;
      const current = (await api.list(pairQuery)).sort((a, b) => b.number - a.number);
      const existing = current.find((p) => p.state === 'open');
      if (existing) { results.push({ number: existing.number, reused: true }); continue; }
      if (current[0]?.state === 'closed' && !current[0].merged_at) throw new Error('PR fechado sem merge durante a reconciliação; reabertura manual necessária');
      const prefix = action.kind === 'work' && action.head.startsWith('feature/') ? 'feat' : action.kind === 'hotfix' || action.head.startsWith('fix/') ? 'fix' : 'chore';
      const title = `${prefix}: integrar ${action.head} em ${action.base}`;
      const body = `PR proposto pela automação (${action.kind}).\n\nOrigem: ${action.head}\nDestino: ${action.base}\nRevisão inicial: ${action.expectedHead}\n\nO mantenedor decide quando solicitar revisão e integrar. Merge continua manual. Confira a CI da revisão atual; PRs criados com GITHUB_TOKEN podem exigir aprovação de execução no GitHub.\n\nConfirme escopo, versão quando aplicável, evidências e pendências antes do merge. Abertura deste PR não publica pacotes.\n\n<!-- afds-automation:v1 kind=${action.kind} -->`;
      try {
        const pr = await api.request('POST', '/pulls', { head: action.head, base: action.base, title, body, draft: true });
        results.push({ number: pr.number, url: pr.html_url });
      } catch (error) {
        if (error.status !== 422) throw error;
        const concurrent = (await api.list(pairQuery)).find((p) => p.state === 'open');
        if (!concurrent) throw error;
        results.push({ number: concurrent.number, reused: true });
      }
    } else {
      throw new Error('Mutação fora da lista permitida');
    }
  }
  return results;
}

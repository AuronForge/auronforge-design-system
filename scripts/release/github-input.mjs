import { compareVersions, parseVersion, readPublicationReceipt } from '../lib/version-proposal.mjs';

export async function collectVersionInput(api, sourceSha) {
  if (!/^[a-f0-9]{40}$/.test(sourceSha)) throw new Error('Revisão precisa ser um SHA completo');
  const releases = (await api.list('/releases')).filter((r) => !r.draft && r.tag_name?.startsWith('v'));
  const baselines = releases.map(readPublicationReceipt).sort((a, b) => compareVersions(b.version, a.version));
  const baseline = baselines[0] ?? null;
  if (new Set(baselines.map((b) => b.version)).size !== baselines.length) throw new Error('Versão publicada duplicada');
  if (baseline) {
    parseVersion(baseline.version);
    let tag = await api.request('GET', `/git/ref/tags/${encodeURIComponent(baseline.tag)}`);
    let depth = 0;
    while (tag.object?.type === 'tag' && depth++ < 5) tag = await api.request('GET', `/git/tags/${tag.object.sha}`);
    if (tag.object?.type !== 'commit' || tag.object.sha !== baseline.sha) throw new Error('Tag e recibo não identificam a mesma revisão');
    const comparison = await api.request('GET', `/compare/${baseline.sha}...${sourceSha}?per_page=100&page=1`);
    if (!['ahead', 'identical'].includes(comparison.status) || comparison.merge_base_commit?.sha !== baseline.sha) throw new Error('Revisão não contém a publicação mais recente; sincronização necessária');
    const commits = [...comparison.commits];
    for (let page = 2; commits.length < comparison.total_commits && page <= 20; page++) {
      const next = await api.request('GET', `/compare/${baseline.sha}...${sourceSha}?per_page=100&page=${page}`);
      if (!next.commits.length) throw new Error('Comparação incompleta');
      commits.push(...next.commits);
    }
    if (commits.length !== comparison.total_commits || new Set(commits.map((c) => c.sha)).size !== commits.length) throw new Error('Comparação truncada ou duplicada');
    return { sourceSha, baseline, commits: commits.map(normalize) };
  }
  return { sourceSha, baseline: null, commits: (await api.list(`/commits?sha=${sourceSha}`)).map(normalize) };
}

const normalize = (c) => ({ sha: c.sha, message: c.commit.message, parents: c.parents.map((p) => p.sha) });

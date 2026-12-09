import { describe, expect, it, vi } from 'vitest';
import { collectVersionInput } from '../../scripts/release/github-input.mjs';
import { packageNames } from '../../scripts/lib/platform.mjs';

const sha = (n: number) => n.toString(16).padStart(40, '0');
const raw = (n: number) => ({ sha: sha(n), commit: { message: 'fix: a' }, parents: [{ sha: sha(n - 1) }] });
function release(version = '1.0.0', n = 1) {
  const receipt = { status: 'complete', version, sourceSha: sha(n), registry: 'https://npm.pkg.github.com', packages: packageNames.map((name) => ({ name, version, integrity: `sha512-${Buffer.alloc(64).toString('base64')}` })) };
  return { tag_name: `v${version}`, draft: false, body: `<!-- afds-publication:v1 ${JSON.stringify(receipt)} -->` };
}
const comparison = (commits = [raw(2)], total = commits.length) => ({ status: 'ahead', merge_base_commit: { sha: sha(1) }, commits, total_commits: total });
const api = () => ({ list: vi.fn().mockResolvedValue([release()]), request: vi.fn().mockResolvedValueOnce({ object: { type: 'commit', sha: sha(1) } }).mockResolvedValue(comparison()) });

describe('Coleta somente de leitura da última referência publicada', () => {
  it('sem publicação percorre o histórico completo e ignora drafts e tags de outra finalidade', async () => {
    const a = api(); a.list.mockResolvedValueOnce([{ draft: true, tag_name: 'v1.0.0' }, { draft: false, tag_name: 'docs' }]).mockResolvedValueOnce([raw(1), raw(2)]);
    const input = await collectVersionInput(a, sha(90));
    expect(input.baseline).toBeNull(); expect(input.commits).toHaveLength(2);
    expect(a.list).toHaveBeenLastCalledWith(`/commits?sha=${sha(90)}`); expect(a.request).not.toHaveBeenCalled();
    await expect(collectVersionInput(a, 'main')).rejects.toThrow('SHA');
  });
  it('escolhe maior SemVer e valida tag anotada contra recibo e ancestralidade', async () => {
    const a = api(); a.list.mockResolvedValue([release('0.9.0', 9), release()]);
    a.request.mockReset().mockResolvedValueOnce({ object: { type: 'tag', sha: sha(9) } }).mockResolvedValueOnce({ object: { type: 'commit', sha: sha(1) } }).mockResolvedValue(comparison());
    expect((await collectVersionInput(a, sha(90))).baseline?.version).toBe('1.0.0');
    expect(a.request.mock.calls.every(([method]) => method === 'GET')).toBe(true);
  });
  it('pagina comparação e preserva apenas o intervalo após publicação', async () => {
    const a = api(); a.request.mockReset().mockResolvedValueOnce({ object: { type: 'commit', sha: sha(1) } }).mockResolvedValueOnce(comparison([raw(2)], 2)).mockResolvedValueOnce(comparison([raw(3)]));
    const input = await collectVersionInput(a, sha(90));
    expect(input.commits.map((c: { sha: string }) => c.sha)).toEqual([sha(2), sha(3)]);
    expect(a.request).toHaveBeenLastCalledWith('GET', `/compare/${sha(1)}...${sha(90)}?per_page=100&page=2`);
  });
  it('não usa release parcial, versão duplicada, tag divergente ou ciclo de tags', async () => {
    const a = api(); a.list.mockResolvedValue([{ ...release(), body: '' }]);
    await expect(collectVersionInput(a, sha(90))).rejects.toThrow('recibo');
    a.list.mockResolvedValue([release(), release()]); await expect(collectVersionInput(a, sha(90))).rejects.toThrow('duplicada');
    a.list.mockResolvedValue([release()]); a.request.mockReset().mockResolvedValue({ object: { type: 'commit', sha: sha(2) } });
    await expect(collectVersionInput(a, sha(90))).rejects.toThrow('Tag');
    a.request.mockReset().mockResolvedValue({ object: { type: 'tag', sha: sha(2) } });
    await expect(collectVersionInput(a, sha(90))).rejects.toThrow('Tag'); expect(a.request).toHaveBeenCalledTimes(6);
  });
  it('recusa divergência, omissão, duplicação, limite e falhas de acesso sem fallback de publicação', async () => {
    for (const result of [{ ...comparison(), status: 'diverged' }, { ...comparison(), merge_base_commit: { sha: sha(9) } }]) {
      const a = api(); a.request.mockReset().mockResolvedValueOnce({ object: { type: 'commit', sha: sha(1) } }).mockResolvedValue(result);
      await expect(collectVersionInput(a, sha(90))).rejects.toThrow('sincronização');
    }
    for (const [first, next, error] of [[comparison([raw(2)], 2), comparison([]), 'incompleta'], [comparison([raw(2)], 2), comparison([raw(2)]), 'duplicada'], [comparison([raw(2)], 3000), comparison([raw(2)]), 'truncada']] as const) {
      const a = api(); a.request.mockReset().mockResolvedValueOnce({ object: { type: 'commit', sha: sha(1) } }).mockResolvedValueOnce(first).mockResolvedValue(next);
      await expect(collectVersionInput(a, sha(90))).rejects.toThrow(error);
    }
    const a = api(); a.list.mockRejectedValue(new Error('GitHub 403'));
    await expect(collectVersionInput(a, sha(90))).rejects.toThrow('403');
  });
  it('aceita revisão idêntica sem inventar commits', async () => {
    const a = api(); a.request.mockReset().mockResolvedValueOnce({ object: { type: 'commit', sha: sha(1) } }).mockResolvedValue({ ...comparison([], 0), status: 'identical' });
    expect((await collectVersionInput(a, sha(1))).commits).toEqual([]);
  });
});

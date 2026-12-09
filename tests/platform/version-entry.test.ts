import { expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

it.each(['pull_request', 'push', 'invalid-sha'])('entrada %s só lê a API e gera proposta vinculada à revisão', (event) => {
  const directory = mkdtempSync(join(tmpdir(), 'afds-version-'));
  const sourceSha = 'a'.repeat(40), headSha = 'b'.repeat(40), baseSha = 'c'.repeat(40);
  try {
    const payload = join(directory, 'event.json'), preload = join(directory, 'fetch.mjs');
    const summary = join(directory, 'summary.md');
    if (event === 'invalid-sha') {
      mkdirSync(join(directory, 'reports'));
      writeFileSync(join(directory, 'reports/version-proposal.json'), '{"stale":true}');
      writeFileSync(join(directory, 'reports/changelog-proposal.md'), 'Proposta antiga');
    }
    writeFileSync(payload, JSON.stringify({ pull_request: { head: { sha: headSha, ref: 'chore/test' }, base: { sha: baseSha, ref: 'develop' } } }));
    writeFileSync(preload, `globalThis.fetch = async (url, options) => {
      if (options.method !== 'GET') throw new Error('Mutação proibida');
      if (!url.startsWith('https://api.github.com/repos/owner/repo/')) throw new Error('Origem proibida');
      const result = url.includes('/releases') ? [] : [{ sha: '${sourceSha}', commit: { message: 'fix: exemplo' }, parents: [] }];
      return new Response(JSON.stringify(result), { status: 200 });
    };`);
    const result = spawnSync(process.execPath, ['--import', preload, resolve('scripts/release/propose.mjs')], {
      cwd: directory, encoding: 'utf8', env: { ...process.env, GH_TOKEN: 'fixture-only', GITHUB_REPOSITORY: 'owner/repo', GITHUB_SHA: event === 'invalid-sha' ? 'main' : sourceSha, GITHUB_EVENT_PATH: event === 'pull_request' ? payload : '', GITHUB_EVENT_NAME: event, GITHUB_REF_NAME: 'develop', GITHUB_STEP_SUMMARY: event === 'pull_request' ? summary : '' }
    });
    if (event === 'invalid-sha') {
      expect(result.status).not.toBe(0); expect(result.stderr).toContain('SHA');
      expect(existsSync(join(directory, 'reports/version-proposal.json'))).toBe(false);
      expect(existsSync(join(directory, 'reports/changelog-proposal.md'))).toBe(false);
    } else {
      expect(result.status, result.stderr).toBe(0);
      const report = JSON.parse(readFileSync(join(directory, 'reports/version-proposal.json'), 'utf8'));
      expect(report).toMatchObject({ sourceSha, candidate: '0.1.0-experimental.0', canPublish: false, context: { event, headSha: event === 'pull_request' ? headSha : sourceSha, baseSha: event === 'pull_request' ? baseSha : null, sourceBranch: event === 'pull_request' ? 'chore/test' : 'develop', targetBranch: event === 'pull_request' ? 'develop' : null } });
      expect(readFileSync(join(directory, 'reports/changelog-proposal.md'), 'utf8')).toContain(report.digest);
      if (event === 'pull_request') expect(readFileSync(summary, 'utf8')).toContain(sourceSha);
    }
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

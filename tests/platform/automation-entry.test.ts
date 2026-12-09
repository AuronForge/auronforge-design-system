import { expect, it } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

it.each([
  ['pull_request', { pull_request: { head: { ref: 'feature/x' } } }, {}, 'Escritas não são permitidas'],
  ['push', { ref: 'refs/heads/develop' }, { AUTOMATION_PREVIEW_BRANCH: 'develop' }, 'só é aceita em dry run'],
  ['push', { ref: 'refs/heads/feature/invalid;command' }, {}, 'Branch de evento inválida'],
  ['push', {}, {}, 'Branch de evento inválida']
])('entrada %s recusa contexto inseguro antes de acessar a API', (event, payload, extra, expected) => {
  const directory = mkdtempSync(join(tmpdir(), 'afds-event-'));
  try {
    const file = join(directory, 'event.json');
    writeFileSync(file, JSON.stringify(payload));
    const result = spawnSync(process.execPath, ['scripts/automation/reconcile.mjs'], {
      env: { ...process.env, GH_TOKEN: '', GITHUB_REPOSITORY: 'owner/repo', GITHUB_EVENT_PATH: file, GITHUB_EVENT_NAME: event, AUTOMATION_DRY_RUN: 'false', AUTOMATION_PREVIEW_BRANCH: '', ...extra }, encoding: 'utf8'
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(expected);
    expect(result.stderr).not.toContain('GitHub 403');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

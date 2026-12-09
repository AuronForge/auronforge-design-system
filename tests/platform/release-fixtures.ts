import { readFileSync, mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { manifestPaths } from '../../scripts/lib/release-confirmation.mjs';
import { buildVersionProposal } from '../../scripts/lib/version-proposal.mjs';

export const sha = (n: number) => n.toString(16).padStart(40, '0');
export const rootFiles = () => Object.fromEntries([...manifestPaths, 'package-lock.json'].map((p) => [p, readFileSync(p, 'utf8')]));
export function options(sourceSha = sha(1), sourceTree = sha(2)) {
  const { markdown: _markdown, ...proposal } = buildVersionProposal({ sourceSha, commits: [{ sha: sourceSha, message: 'fix: ensaio da plataforma', parents: [] }] });
  void _markdown;
  return { sourceSha, sourceTree, proposal, digest: proposal.digest, version: '0.1.0-experimental.0', approvedBy: 'Responsável de teste', reason: 'Confirmar somente uma cópia temporária', notes: '', files: rootFiles() };
}
export function fixture() {
  const cwd = mkdtempSync(join(tmpdir(), 'afds-confirm-'));
  const git = (args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  for (const [path, text] of Object.entries({ ...rootFiles(), 'package.json': readFileSync('package.json', 'utf8'), 'config/quality-gates.json': readFileSync('config/quality-gates.json', 'utf8'), '.gitignore': 'reports/\n**/dist/\nnode_modules/\n', 'README.md': 'Escopo original\n' })) {
    mkdirSync(dirname(join(cwd, path)), { recursive: true }); writeFileSync(join(cwd, path), text);
  }
  git(['init', '--initial-branch=chore/confirm']);
  const commit = () => { git(['add', '.']); git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'fix: escopo temporário']); };
  commit();
  const input = options(git(['rev-parse', 'HEAD']), git(['rev-parse', 'HEAD^{tree}']));
  mkdirSync(join(cwd, 'reports'));
  const proposalPath = join(cwd, 'reports/version-proposal.json'); writeFileSync(proposalPath, JSON.stringify(input.proposal));
  return { cwd, git, commit, input, request: { ...input, proposal: proposalPath, apply: true }, cleanup: () => rmSync(cwd, { recursive: true, force: true }) };
}

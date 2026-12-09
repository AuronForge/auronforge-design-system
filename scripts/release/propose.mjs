import { readFile, mkdir, writeFile, appendFile, rm } from 'node:fs/promises';
import { createGitHubClient } from '../automation/github.mjs';
import { collectVersionInput } from './github-input.mjs';
import { buildVersionProposal } from '../lib/version-proposal.mjs';

const sourceSha = process.env.GITHUB_SHA;
// Uma falha nova não pode deixar uma proposta anterior aparentando ser atual.
await Promise.all(['reports/version-proposal.json', 'reports/changelog-proposal.md'].map((path) => rm(path, { force: true })));
const payload = process.env.GITHUB_EVENT_PATH ? JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8')) : {};
const api = createGitHubClient({ repository: process.env.GITHUB_REPOSITORY, token: process.env.GH_TOKEN });
// O coletor e este entrypoint só fazem GET. Nenhum executor com escrita é chamado.
const input = await collectVersionInput(api, sourceSha);
const context = {
  event: process.env.GITHUB_EVENT_NAME ?? 'local-read-only',
  headSha: payload.pull_request?.head?.sha ?? sourceSha,
  baseSha: payload.pull_request?.base?.sha ?? null,
  sourceBranch: payload.pull_request?.head?.ref ?? process.env.GITHUB_REF_NAME ?? null,
  targetBranch: payload.pull_request?.base?.ref ?? null
};
const { markdown, ...proposal } = buildVersionProposal({ ...input, context });
await mkdir('reports', { recursive: true });
await writeFile('reports/version-proposal.json', `${JSON.stringify(proposal, null, 2)}\n`);
await writeFile('reports/changelog-proposal.md', markdown);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, markdown);
console.log(`Proposta ${proposal.status}; SHA ${sourceSha}; digest ${proposal.digest}. Publicação bloqueada.`);

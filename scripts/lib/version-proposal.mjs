import { createHash } from 'node:crypto';
import { packageNames } from './platform.mjs';

const shaPattern = /^[a-f0-9]{40}$/;
const integer = '(0|[1-9][0-9]*)';
const versionPattern = new RegExp(`^${integer}\\.${integer}\\.${integer}(?:-experimental\\.${integer})?$`);

export function parseVersion(version) {
  const match = typeof version === 'string' && version.match(versionPattern);
  if (!match) throw new Error('Versão fora da política: X.Y.Z ou X.Y.Z-experimental.N');
  const numbers = match.slice(1).filter((n) => n !== undefined).map(Number);
  if (numbers.some((n) => !Number.isSafeInteger(n))) throw new Error('Versão fora do limite numérico');
  return { major: numbers[0], minor: numbers[1], patch: numbers[2], pre: numbers[3] ?? null };
}

export function compareVersions(a, b) {
  const x = parseVersion(a), y = parseVersion(b);
  for (const key of ['major', 'minor', 'patch']) if (x[key] !== y[key]) return x[key] > y[key] ? 1 : -1;
  if (x.pre === y.pre) return 0;
  if (x.pre === null) return 1;
  if (y.pre === null) return -1;
  return x.pre > y.pre ? 1 : -1;
}

export function suggestVersion(previous, impact) {
  if (!['none', 'patch', 'minor', 'major'].includes(impact)) throw new Error('Impacto inválido');
  if (impact === 'none') return null;
  if (!previous) return '0.1.0-experimental.0';
  const v = parseVersion(previous);
  // Durante Experimental, o core fica reservado; cada conjunto avança N.
  // Uma quebra reserva um novo core (minor em 0.x; major a partir de 1.x).
  if (v.pre !== null && impact !== 'major') v.pre++;
  else {
    if (impact === 'major' && v.major > 0) { v.major++; v.minor = 0; v.patch = 0; }
    else if (impact === 'major' || impact === 'minor') { v.minor++; v.patch = 0; }
    else v.patch++;
    if (v.pre !== null) v.pre = 0;
  }
  const result = `${v.major}.${v.minor}.${v.patch}${v.pre === null ? '' : `-experimental.${v.pre}`}`;
  parseVersion(result);
  return result;
}

export function readPublicationReceipt(release) {
  const version = release.tag_name?.replace(/^v/, '');
  parseVersion(version);
  const matches = [...(release.body ?? '').matchAll(/<!-- afds-publication:v1\s+([\s\S]*?)\s*-->/g)];
  if (matches.length !== 1) throw new Error('Release sem recibo único do grupo; conferir distribuição antes de versionar');
  const receipt = JSON.parse(matches[0][1]);
  if (receipt.status !== 'complete' || receipt.version !== version || !shaPattern.test(receipt.sourceSha)
    || receipt.registry !== 'https://npm.pkg.github.com' || !Array.isArray(receipt.packages)
    || receipt.packages.length !== packageNames.length) throw new Error('Recibo de publicação inconsistente');
  for (const name of packageNames) {
    const entries = receipt.packages.filter((p) => p.name === name);
    if (entries.length !== 1 || entries[0].version !== version || !/^sha512-[A-Za-z0-9+/]{86}==$/.test(entries[0].integrity)) throw new Error('Grupo publicado incompleto ou sem integridade');
  }
  return { version, sha: receipt.sourceSha, tag: release.tag_name, releaseUrl: release.html_url };
}

const escape = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\\`*_[\]#|]/g, '\\$&');

/** @param {{ sourceSha: string, baseline?: { sha: string, version: string, tag?: string, releaseUrl?: string } | null, commits: Array<{ sha: string, message: string, parents: string[] }>, context?: object }} input */
export function buildVersionProposal({ sourceSha, baseline = null, commits, context = {} }) {
  if (!shaPattern.test(sourceSha) || (baseline && !shaPattern.test(baseline.sha))) throw new Error('SHA completo obrigatório');
  if (baseline) parseVersion(baseline.version);
  const unique = new Map();
  for (const commit of commits) {
    if (!shaPattern.test(commit.sha) || typeof commit.message !== 'string' || !Array.isArray(commit.parents)) throw new Error('Commit inválido');
    if (unique.has(commit.sha) && unique.get(commit.sha).message !== commit.message) throw new Error('Mesmo SHA com mensagens divergentes');
    unique.set(commit.sha, commit);
  }
  const candidates = [...unique.values()].filter((c) => c.parents.length < 2);
  const reverts = candidates.map((c) => ({ sha: c.sha, target: c.message.match(/^This reverts commit ([a-f0-9]{40})\.$/m)?.[1] })).filter((r) => r.target);
  const active = (sha, path = new Set()) => {
    if (path.has(sha)) throw new Error('Ciclo inválido de reversões');
    return !reverts.some((r) => r.target === sha && active(r.sha, new Set([...path, sha])));
  };
  const entries = [], reviewRequired = [], excluded = [];
  for (const c of [...unique.values()].sort((a, b) => a.sha.localeCompare(b.sha))) {
    if (c.parents.length > 1) { excluded.push({ sha: c.sha, reason: 'merge' }); continue; }
    if (!active(c.sha)) { excluded.push({ sha: c.sha, reason: 'reverted-in-range' }); continue; }
    const revert = reverts.find((r) => r.sha === c.sha);
    if (revert && unique.has(revert.target)) { excluded.push({ sha: c.sha, reason: 'revert-in-range' }); continue; }
    const subject = c.message.split('\n')[0];
    const match = subject.match(/^([a-z]+)(?:\([^\r\n()]+\))?(!)?: (.+)$/i);
    if (!match || revert) { reviewRequired.push({ sha: c.sha, subject, reason: revert ? 'revert-outside-range' : 'non-conventional' }); continue; }
    const type = match[1].toLowerCase();
    const breaking = Boolean(match[2]) || /^BREAKING[ -]CHANGE: .+/m.test(c.message);
    const impact = breaking ? 'major' : type === 'feat' ? 'minor' : type === 'fix' ? 'patch' : 'none';
    entries.push({ sha: c.sha, subject, type, breaking, impact });
  }
  const impacts = ['none', 'patch', 'minor', 'major'];
  const impact = impacts[Math.max(0, ...entries.map((e) => impacts.indexOf(e.impact)))];
  const candidate = reviewRequired.length ? null : suggestVersion(baseline?.version, impact);
  const proposal = {
    schemaVersion: 1, sourceSha, baseline, context, group: packageNames, impact, candidate,
    status: reviewRequired.length ? 'needs-review' : candidate ? 'proposed' : 'no-version-impact',
    canPublish: false, confirmation: 'pending-human-review', entries, excluded, reviewRequired
  };
  const digest = createHash('sha256').update(JSON.stringify(proposal)).digest('hex');
  const markdown = [
    '# Proposta de versão e changelog', '',
    `Revisão analisada: \`${sourceSha}\`.`,
    `Referência publicada: ${baseline ? `\`${baseline.version}\` / \`${baseline.sha}\`` : 'nenhuma; primeira distribuição ainda não confirmada'}.`,
    `Sugestão: **${candidate ?? 'sem número automático'}**. Estado: \`${proposal.status}\`.`,
    'Grupo: tokens, components e react, com versões alinhadas.',
    'Proposta para revisão humana. Não altera manifests, lockfile, tags, PRs ou registry. Não comprova prontidão, licença, Stable ou aprovação de componentes.', '',
    '## Entradas', '',
    ...entries.map((e) => `- ${escape(e.subject)} (\`${e.sha}\`)${e.breaking ? ' — **quebra de contrato**' : ''}`),
    ...(entries.length ? [] : ['Nenhuma entrada elegível.']), '',
    '## Revisão obrigatória', '',
    ...reviewRequired.map((r) => `- ${escape(r.subject)} (\`${r.sha}\`): ${r.reason}.`),
    ...(reviewRequired.length ? [] : ['Conferir o escopo, as quebras, o canal e a versão antes da confirmação.']), '',
    `Digest da proposta JSON (sem o campo digest): \`sha256:${digest}\`.`, ''
  ].join('\n');
  return { ...proposal, digest, markdown };
}

import { createHash } from 'node:crypto';
import { compareVersions, parseVersion } from './version-proposal.mjs';
import { packageNames } from './platform.mjs';

export const manifestPaths = ['packages/tokens/package.json', 'packages/components/package.json', 'packages/react/package.json', 'apps/consumer-react/package.json', 'apps/storybook/package.json'];
export const confirmationPath = 'releases/confirmation.json';
export const confirmationFiles = [...manifestPaths, 'package-lock.json', 'CHANGELOG.md', confirmationPath];
/** @param {import('node:crypto').BinaryLike} data @param {string} algorithm @param {import('node:crypto').BinaryToTextEncoding} encoding @returns {string} */
export const hash = (data, algorithm = 'sha256', encoding = 'hex') => createHash(algorithm).update(data).digest(encoding);
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const escape = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\\`*_[\]#|]/g, '\\$&');

export function verifyProposal(proposal, digest) {
  const { digest: actual, ...data } = proposal;
  if (!/^[a-f0-9]{64}$/.test(digest) || actual !== digest || hash(JSON.stringify(data)) !== digest) throw new Error('Digest da proposta divergente');
  if (proposal.schemaVersion !== 1 || !/^[a-f0-9]{40}$/.test(proposal.sourceSha)
    || JSON.stringify(proposal.group) !== JSON.stringify(packageNames)
    || !['proposed', 'needs-review', 'no-version-impact'].includes(proposal.status)
    || proposal.canPublish !== false || !Array.isArray(proposal.entries) || !Array.isArray(proposal.reviewRequired)) throw new Error('Proposta fora do contrato de confirmação');
  return data;
}

/** @param {{ proposal: object, digest: string, sourceSha: string, sourceTree: string, version: string, approvedBy: string, reason: string, notes?: string, files: Record<string, string> }} input */
export function planConfirmation({ proposal, digest, sourceSha, sourceTree, version, approvedBy, reason, notes = '', files }) {
  verifyProposal(proposal, digest);
  if (proposal.status === 'no-version-impact') throw new Error('Conjunto sem impacto de versão; revisar o escopo antes de confirmar');
  if (proposal.sourceSha !== sourceSha || !/^[a-f0-9]{40}$/.test(sourceTree)) throw new Error('Confirmação exige a revisão exata da proposta');
  const parsed = parseVersion(version);
  if (parsed.pre === null || version.startsWith('0.0.0-')) throw new Error('Esta etapa confirma somente versões Experimental; 0.0.0 é reservado ao bootstrap');
  if (proposal.baseline && compareVersions(version, proposal.baseline.version) <= 0) throw new Error('Versão já publicada ou anterior à referência publicada');
  for (const text of [approvedBy, reason]) if (typeof text !== 'string' || text.trim().length < 3 || /[\r\n]/.test(text)) throw new Error('Responsável e justificativa explícitos são obrigatórios');
  if (typeof notes !== 'string' || (proposal.reviewRequired.length && !notes.trim())) throw new Error('Entradas sem classificação exigem notas revisadas');
  const manifests = manifestPaths.map((path) => JSON.parse(files[path]));
  const lock = JSON.parse(files['package-lock.json']);
  if (lock.lockfileVersion !== 3 || !lock.packages) throw new Error('Lockfile v3 obrigatório');
  if (new Set(manifests.slice(0, 3).map((p) => p.version)).size !== 1) throw new Error('Versões de origem do grupo estão desalinhadas');
  /** @type {Record<string, string>} */
  const outputs = {};
  for (const [index, path] of manifestPaths.entries()) {
    const manifest = manifests[index];
    if (manifest.private !== true || (index < 3 && manifest.name !== packageNames[index])) throw new Error('Identidade/privacidade do workspace divergente');
    const entry = lock.packages[path.replace('/package.json', '')];
    if (!entry || entry.name !== manifest.name || entry.version !== manifest.version) throw new Error('Manifest e lockfile divergentes');
    const before = JSON.stringify(manifest);
    if (index < 3) { manifest.version = version; entry.version = version; }
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
      for (const name of Object.keys(manifest[field] ?? {})) {
        if (!packageNames.includes(name)) continue;
        if (entry[field]?.[name] !== manifest[field][name]) throw new Error('Dependência interna divergente no lockfile');
        manifest[field][name] = version; entry[field][name] = version;
      }
    }
    if (before !== JSON.stringify(manifest)) outputs[path] = json(manifest);
  }
  outputs['package-lock.json'] = json(lock);
  const record = { schemaVersion: 1, sourceSha, sourceTree, version, channel: 'experimental', approvedBy: approvedBy.trim(), reason: reason.trim(), notes, proposalDigest: digest, proposal, canPublish: false };
  const marker = `<!-- afds-confirmed-version:${version} -->`;
  const end = `<!-- /afds-confirmed-version:${version} -->`;
  const section = [marker, `## ${version} — confirmado, não publicado`, '', `Revisão de escopo: \`${sourceSha}\`. Proposta: \`sha256:${digest}\`.`, `Responsável declarado: ${escape(record.approvedBy)}. Justificativa: ${escape(record.reason)}.`, '',
    ...proposal.entries.map((e) => `- ${escape(e.subject)} (\`${e.sha}\`)${e.breaking ? ' — quebra de contrato' : ''}`),
    ...(notes ? ['', '### Notas revisadas', '', notes] : []), '', end].join('\n');
  const previous = files['CHANGELOG.md'] ?? '# Changelog\n\nConfirmações de versão; a publicação efetiva exige recibo separado.\n';
  if (previous.includes(marker)) {
    const old = JSON.parse(files[confirmationPath] ?? 'null');
    const startAt = previous.indexOf(marker), endAt = previous.indexOf(end, startAt);
    if (old?.version !== version || endAt < 0 || previous.indexOf(marker, startAt + marker.length) >= 0) throw new Error('Seção histórica ambígua; revisão manual necessária');
    outputs['CHANGELOG.md'] = `${previous.slice(0, startAt)}${section}${previous.slice(endAt + end.length)}`;
  } else outputs['CHANGELOG.md'] = `${previous.trimEnd()}\n\n${section}\n`;
  outputs[confirmationPath] = json(record);
  return { record, outputs };
}

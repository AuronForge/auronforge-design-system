import { packageNames, pendingGates } from './platform.mjs';
import { hash, verifyProposal } from './release-confirmation.mjs';
import { compareVersions, parseVersion } from './version-proposal.mjs';

export function archiveMetadata(name, version, bytes, packResult) {
  parseVersion(version);
  const filename = `${name.replace('@', '').replace('/', '-')}-${version}.tgz`;
  const integrity = `sha512-${hash(bytes, 'sha512', 'base64')}`;
  if (!packageNames.includes(name) || packResult.filename !== filename || packResult.name !== name || packResult.version !== version
    || packResult.integrity !== integrity || packResult.shasum !== hash(bytes, 'sha1') || packResult.size !== bytes.length) throw new Error('Tarball e metadados de npm pack divergentes');
  return { name, version, filename, size: bytes.length, sha256: hash(bytes), integrity };
}

/** @param {{ sourceSha: string, sourceTree: string, archives: ReturnType<typeof archiveMetadata>[], lockBytes: Buffer | string, proposal?: { digest: string, sourceSha: string, baseline?: { version: string } | null } | null, confirmation?: { version: string, current?: boolean, staleReasons?: string[] } | null, quality: { stage: string, gates: object }, environment: object, context: object }} input */
export function createBundleManifest({ sourceSha, sourceTree, archives, lockBytes, proposal = null, confirmation = null, quality, environment, context }) {
  if (!/^[a-f0-9]{40}$/.test(sourceSha) || !/^[a-f0-9]{40}$/.test(sourceTree)) throw new Error('SHA e árvore completos obrigatórios no bundle');
  if (archives.length !== 3 || new Set(archives.map((a) => a.version)).size !== 1
    || packageNames.some((name) => archives.filter((a) => a.name === name).length !== 1)) throw new Error('Bundle exige o grupo completo e alinhado');
  const version = archives[0].version; parseVersion(version);
  if (proposal) {
    verifyProposal(proposal, proposal.digest);
    if (proposal.sourceSha !== sourceSha) throw new Error('Proposta não corresponde à revisão empacotada');
  }
  if (!confirmation && version !== '0.0.0') throw new Error('Versão de distribuição sem confirmação');
  if (confirmation && confirmation.version !== version) throw new Error('Confirmação e tarballs divergentes');
  const alreadyPublished = Boolean(proposal?.baseline && compareVersions(version, proposal.baseline.version) <= 0);
  const record = confirmation ? Object.fromEntries(Object.entries(confirmation).filter(([key]) => !['current', 'staleReasons'].includes(key))) : null;
  const manifest = {
    schemaVersion: 1, repository: 'AuronForge/auronforge-design-system', sourceSha, sourceTree, version,
    mode: !confirmation ? 'bootstrap-rehearsal' : confirmation.current ? 'confirmed-rehearsal' : 'unconfirmed-rehearsal',
    confirmationCurrent: confirmation?.current === true,
    staleReasons: confirmation?.staleReasons ?? [],
    proposalDigest: proposal?.digest ?? null, confirmationDigest: confirmation ? hash(JSON.stringify(record)) : null,
    lockfileSha256: hash(lockBytes), environment, context,
    archives, validation: { archiveEntries: 'passed', cleanInstall: 'passed', imports: 'passed' },
    pendingGates: pendingGates(quality.gates), qualityStage: quality.stage,
    canPublish: false,
    blockers: ['private-manifests', 'manual-authorization-not-installed', 'publisher-not-installed', ...(!confirmation?.current ? ['version-not-confirmed'] : []), ...(alreadyPublished ? ['version-already-published'] : []), ...(!proposal ? ['proposal-not-available'] : [])]
  };
  return { ...manifest, digest: hash(JSON.stringify(manifest)) };
}

export function verifyBundle(manifest, files) {
  const { digest, ...data } = manifest;
  if (!/^[a-f0-9]{64}$/.test(digest) || hash(JSON.stringify(data)) !== digest || manifest.schemaVersion !== 1 || manifest.canPublish !== false) throw new Error('Manifesto do bundle adulterado');
  if (manifest.archives.length !== 3 || packageNames.some((name) => manifest.archives.filter((a) => a.name === name).length !== 1)
    || new Set(manifest.archives.map((a) => a.version)).size !== 1) throw new Error('Bundle incompleto');
  for (const a of manifest.archives) {
    parseVersion(a.version);
    const expected = `${a.name.replace('@', '').replace('/', '-')}-${a.version}.tgz`;
    const bytes = files[a.filename];
    if (a.filename !== expected || !bytes || bytes.length !== a.size || hash(bytes) !== a.sha256 || `sha512-${hash(bytes, 'sha512', 'base64')}` !== a.integrity) throw new Error('Bytes do tarball não correspondem ao bundle');
  }
  if (Object.keys(files).length !== 3 || manifest.version !== manifest.archives[0].version) throw new Error('Arquivos ou versão indevidos no bundle');
  return true;
}

export const packageNames = ['@auronforge/tokens', '@auronforge/components', '@auronforge/react'];

export function assertBootstrapManifests(manifests, { version: expectedVersion = '0.0.0' } = {}) {
  if (manifests.length !== packageNames.length) throw new Error('Esperados três pacotes');
  if (new Set(manifests.map((p) => p.name)).size !== packageNames.length) throw new Error('Pacotes duplicados');
  for (const name of packageNames) {
    const pkg = manifests.find((p) => p.name === name);
    if (!pkg) throw new Error(`Pacote ausente: ${name}`);
    if (pkg.private !== true) throw new Error(`Publicação deve permanecer bloqueada: ${name}`);
    if (pkg.version !== expectedVersion) throw new Error(`Versão de bootstrap/confirmada divergente: ${name}`);
    if (pkg.publishConfig?.registry !== 'https://npm.pkg.github.com') throw new Error(`Registry divergente: ${name}`);
    for (const [dep, version] of Object.entries(pkg.dependencies ?? {})) {
      if (!/^\d+\.\d+\.\d+(?:-experimental\.(?:0|[1-9]\d*))?$/.test(version)) throw new Error(`Dependência sem versão exata: ${dep}`);
      if (dep.startsWith('@auronforge/') && !packageNames.includes(dep)) throw new Error(`Dependência interna desconhecida: ${dep}`);
      if (dep.startsWith('@auronforge/') && version !== expectedVersion) throw new Error(`Dependência interna desalinhada: ${dep}`);
    }
  }
}

export function assertArchiveEntries(entries) {
  if (!entries.includes('package/package.json')) throw new Error('Manifest ausente no pacote');
  for (const entry of entries) {
    if (entry.includes('..') || entry.split('/').some((part) => part.startsWith('.')) || !/^package\/(?:dist(?:\/.*)?|README\.md|package\.json)\/?$/.test(entry)) {
      throw new Error(`Arquivo indevido no pacote: ${entry}`);
    }
  }
  if (!entries.includes('package/dist/index.js') || !entries.includes('package/dist/index.d.ts')) throw new Error('Build incompleto no pacote');
}

export function pendingGates(gates) {
  const required = ['component-unit-coverage', 'component-browser', 'react-contracts', 'visual-review', 'manual-accessibility', 'figma', 'consumer-acceptance', 'distribution-license'];
  return [...new Set([...required, ...Object.keys(gates)])].filter((name) => gates[name]?.status !== 'verified' || !gates[name]?.evidence);
}

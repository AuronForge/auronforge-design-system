import { readFile, mkdir, writeFile } from 'node:fs/promises';
const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
const entries = Object.entries(lock.packages).filter(([path, p]) => path.includes('node_modules/') && !p.link);
const dependencies = entries.map(([path, p]) => ({ path, version: p.version, license: p.license ?? 'NÃO INFORMADA', engines: p.engines ?? {}, peers: p.peerDependencies ?? {}, integrity: p.integrity ?? null }));
await mkdir('reports', { recursive: true });
await writeFile('reports/dependencies.json', JSON.stringify({ node: process.version, dependencies }, null, 2) + '\n');
console.log(`Inventário de ${dependencies.length} entradas escrito em reports/dependencies.json.`);

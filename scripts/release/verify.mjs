import { verifyPreparedBundle } from './prepare.mjs';
const manifest = await verifyPreparedBundle('reports/release-bundle');
console.log(`Bundle íntegro: ${manifest.sourceSha}; sha256:${manifest.digest}. Publicação bloqueada.`);

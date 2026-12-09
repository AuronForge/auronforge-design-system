import { prepareBundle } from './release/prepare.mjs';
const manifest = await prepareBundle(process.cwd());
console.log(`Três tarballs conferidos e instalados em diretório limpo; bundle sha256:${manifest.digest}. Nenhuma publicação.`);

import assert from 'node:assert/strict';
const { PR_BASE: base, PR_HEAD: head, PR_TITLE: title } = process.env;
assert.ok(base && head && title, 'Metadados do PR obrigatórios');
const conventional = /^(feat|fix|chore|docs|refactor|test|ci|build|perf|style|revert)(\([^\r\n()]+\))?!?: [^\r\n]+$/;
assert.match(title, conventional, 'Título deve seguir Conventional Commits');
const valid = (base === 'develop' && (/^(feature|fix|chore)\/.+/.test(head) || head === 'main' || head.startsWith('release/')))
  || (base.startsWith('release/') && (head === 'develop' || head === 'main' || /^(fix|hotfix)\/.+/.test(head)))
  || (base === 'main' && /^(release|hotfix)\/.+/.test(head));
assert.ok(valid, `Origem/destino fora do fluxo aprovado: ${head} → ${base}`);
console.log(`PR ${head} → ${base}: metadados válidos; merge continua manual.`);

import { readFileSync } from 'node:fs'

const msgFile = process.argv[2]
if (!msgFile) {
  process.exit(0)
}

const raw = readFileSync(msgFile, 'utf8').trim()
const firstLine = raw.split(/\r?\n/)[0]?.trim() ?? ''

const isMergeOrRevert = /^(Merge |Revert )/i.test(firstLine)
const isConventional =
  /^(feat|fix|hotfix|release|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._/-]+\))?!?: \S.*$/i.test(
    firstLine,
  )

if (!isMergeOrRevert && !isConventional) {
  console.error(
    `[commit-msg] Mensagem inválida: "${firstLine}"\n` +
      'Use Conventional Commits, por exemplo:\n' +
      '  feat: adicionar componente Tabs\n' +
      '  fix(button): corrigir foco visível\n' +
      '  chore(ci): ajustar pipeline GitFlow',
  )
  process.exit(1)
}

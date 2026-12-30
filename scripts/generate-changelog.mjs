import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')

const SECTION_CONFIG = [
  { key: 'breaking', title: '⚠️ Breaking Changes', types: [] },
  { key: 'feat', title: '✨ Novidades (Features)', types: ['feat'] },
  { key: 'fix', title: '🐛 Correções (Fixes & Hotfixes)', types: ['fix', 'hotfix'] },
  { key: 'perf', title: '⚡ Performance', types: ['perf'] },
  { key: 'refactor', title: '♻️ Refatorações', types: ['refactor'] },
  { key: 'docs', title: '📚 Documentação', types: ['docs'] },
  {
    key: 'maintenance',
    title: '🔧 Manutenção & Qualidade',
    types: ['ci', 'build', 'chore', 'style', 'test', 'revert'],
  },
]

const CONVENTIONAL_RE =
  /^(?<type>[a-z]+)(?:\((?<scope>[^)]+)\))?(?<breaking>!)?:\s*(?<subject>.+)$/i

/**
 * Faz o parse de uma linha de commit no formato Conventional Commits.
 */
export function parseConventionalCommit({ hash, subject, body = '' }) {
  const match = CONVENTIONAL_RE.exec(subject.trim())
  const shortHash = hash.slice(0, 7)

  if (!match?.groups) {
    return {
      hash: shortHash,
      type: 'other',
      scope: null,
      breaking: /BREAKING CHANGE:/i.test(body),
      subject: subject.trim(),
    }
  }

  return {
    hash: shortHash,
    type: match.groups.type.toLowerCase(),
    scope: match.groups.scope?.trim() || null,
    breaking: Boolean(match.groups.breaking) || /BREAKING CHANGE:/i.test(body),
    subject: match.groups.subject.trim(),
  }
}

/**
 * Agrupa commits parseados nas seções do changelog.
 */
export function groupCommits(commits) {
  const groups = new Map(SECTION_CONFIG.map(sec => [sec.key, []]))

  for (const commit of commits) {
    // Ignora commits internos de preparo de release para não poluir as notas
    if (commit.type === 'chore' && commit.scope === 'release') {
      continue
    }

    if (commit.breaking) {
      groups.get('breaking').push(commit)
    }

    const section = SECTION_CONFIG.find(sec => sec.types.includes(commit.type))
    if (section) {
      groups.get(section.key).push(commit)
    } else if (!commit.breaking) {
      groups.get('maintenance').push(commit)
    }
  }

  return groups
}

/**
 * Formata uma seção de versão em Markdown.
 */
export function formatReleaseSection({ version, date, commits }) {
  const cleanVersion = version.replace(/^v/, '')
  const groups = groupCommits(commits)
  const lines = [`## [v${cleanVersion}] - ${date}`, '']

  let hasEntries = false
  for (const sec of SECTION_CONFIG) {
    const items = groups.get(sec.key) ?? []
    if (items.length === 0) continue
    hasEntries = true
    lines.push(`### ${sec.title}`, '')
    for (const item of items) {
      const scopePrefix = item.scope ? `**${item.scope}:** ` : ''
      lines.push(`- ${scopePrefix}${item.subject} (\`${item.hash}\`)`)
    }
    lines.push('')
  }

  if (!hasEntries) {
    lines.push('- Atualizações internas e manutenção de rotina.', '')
  }

  return lines.join('\n').trimEnd() + '\n'
}

/**
 * Insere ou substitui a seção da versão no conteúdo completo do CHANGELOG.md.
 */
export function upsertChangelogContent(existingContent, releaseSection, version) {
  const cleanVersion = version.replace(/^v/, '')
  const header = [
    '# Changelog',
    '',
    'Todas as mudanças notáveis do **AuronForge Design System** são documentadas neste arquivo.',
    'O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [Conventional Commits](https://www.conventionalcommits.org/).',
    '',
  ].join('\n')

  const body = existingContent && existingContent.trim().length > 0 ? existingContent : header
  const escapedVersion = cleanVersion.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const sectionRegex = new RegExp(
    `## \\[v${escapedVersion}\\][^\\n]*\\n[\\s\\S]*?(?=\\n## \\[|$)`,
    'm',
  )

  if (sectionRegex.test(body)) {
    return body.replace(sectionRegex, releaseSection.trimEnd()).trimEnd() + '\n'
  }

  const firstSectionIdx = body.search(/\n## \[/)
  if (firstSectionIdx !== -1) {
    const prefix = body.slice(0, firstSectionIdx).trimEnd()
    const suffix = body.slice(firstSectionIdx + 1).trimStart()
    return `${prefix}\n\n${releaseSection.trimEnd()}\n\n${suffix}`.trimEnd() + '\n'
  }

  return `${body.trimEnd()}\n\n${releaseSection.trimEnd()}\n`
}

function runGit(args) {
  return execFileSync('git', args, { cwd: ROOT_DIR, encoding: 'utf8' }).trim()
}

function getLatestTag() {
  try {
    return runGit(['describe', '--tags', '--abbrev=0', '--match', 'v*'])
  } catch {
    return null
  }
}

function readCommitsFromGit(fromRef, toRef) {
  const range = fromRef ? `${fromRef}..${toRef}` : toRef
  const separator = '---AURONFORGE-COMMIT-SEP---'
  const fieldSep = '---AURONFORGE-FIELD-SEP---'
  let raw = ''

  try {
    raw = runGit(['log', range, '--no-merges', `--format=%H${fieldSep}%s${fieldSep}%b${separator}`])
  } catch {
    return []
  }

  if (!raw) return []

  return raw
    .split(separator)
    .map(chunk => chunk.trim())
    .filter(Boolean)
    .map(chunk => {
      const [hash = '', subject = '', body = ''] = chunk.split(fieldSep)
      return parseConventionalCommit({ hash, subject, body })
    })
}

function parseArgs(argv) {
  const args = {
    version: null,
    from: null,
    to: 'HEAD',
    output: path.join(ROOT_DIR, 'CHANGELOG.md'),
    dryRun: false,
    releaseNotes: false,
  }

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]
    if (token === '--version' && argv[i + 1]) args.version = argv[++i]
    else if (token === '--from' && argv[i + 1]) args.from = argv[++i]
    else if (token === '--to' && argv[i + 1]) args.to = argv[++i]
    else if (token === '--output' && argv[i + 1]) args.output = path.resolve(ROOT_DIR, argv[++i])
    else if (token === '--dry-run') args.dryRun = true
    else if (token === '--release-notes') args.releaseNotes = true
  }

  return args
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'))
  const version = (opts.version || pkg.version).replace(/^v/, '')
  const fromRef = opts.from ?? getLatestTag()
  const date = new Date().toISOString().slice(0, 10)

  const commits = readCommitsFromGit(fromRef, opts.to)
  const releaseSection = formatReleaseSection({ version, date, commits })

  if (opts.releaseNotes) {
    process.stdout.write(releaseSection)
    return
  }

  const existing = fs.existsSync(opts.output) ? fs.readFileSync(opts.output, 'utf8') : ''
  const updated = upsertChangelogContent(existing, releaseSection, version)

  if (opts.dryRun) {
    process.stdout.write(updated)
    return
  }

  fs.writeFileSync(opts.output, updated, 'utf8')
  console.log(
    `CHANGELOG atualizado em ${path.relative(ROOT_DIR, opts.output)} (v${version}, ${commits.length} commit(s) analisados).`,
  )
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main()
}

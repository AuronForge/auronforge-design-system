import { execFileSync } from 'node:child_process'
import { parseConventionalCommit } from './generate-changelog.mjs'

export function nextVersion(version, messages) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Versão base inválida: ' + version)
  const [major, minor, patch] = version.split('.').map(Number)
  let feature = false
  for (const message of messages) {
    const [subject, ...lines] = message.trim().split('\n')
    const body = lines.join('\n').replace(/^BREAKING-CHANGE:/gm, 'BREAKING CHANGE:')
    const commit = parseConventionalCommit({ hash: '', subject, body })
    if (commit.breaking) return [major + 1, 0, 0].join('.')
    if (commit.type === 'feat') feature = true
  }
  return feature ? [major, minor + 1, 0].join('.') : [major, minor, patch + 1].join('.')
}

export function activeRelease(branches, published) {
  const candidates = branches.filter(
    branch => branch && !published.includes(branch.slice('release/'.length)),
  )
  if (candidates.length > 1) throw new Error('Múltiplas releases ativas: ' + candidates.join(', '))
  return candidates[0]
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim()
}

export async function planRelease({ github, context, core, run = git }) {
  const main = 'refs/remotes/origin/main'
  const branches = run(
    'for-each-ref',
    '--no-merged=' + main,
    '--format=%(refname:strip=3)',
    'refs/remotes/origin/release/',
  )
  const active = activeRelease(branches.split('\n'), run('tag', '--merged', main).split('\n'))
  if (active) {
    const { data } = await github.rest.repos.compareCommitsWithBasehead({
      ...context.repo,
      basehead: active + '...develop',
    })
    if (!data.ahead_by) return core.info('Release já inclui develop.')
    const { data: existing } = await github.rest.pulls.list({
      ...context.repo,
      state: 'open',
      head: context.repo.owner + ':develop',
      base: active,
    })
    if (existing.length) return core.info('PR atualizado pela develop: ' + existing[0].html_url)
    const { data: pr } = await github.rest.pulls.create({
      ...context.repo,
      head: 'develop',
      base: active,
      title: 'release: integrar develop em ' + active,
      body: 'Promoção após o Quality Gate. Aguardar as verificações do PR e a aprovação humana antes do merge.',
    })
    return core.info('PR criado: ' + pr.html_url)
  }

  const range = main + '..HEAD'
  if (run('rev-list', '--count', range) === '0') return core.info('Sem alterações para publicar.')
  const base = run('ls-tree', '--name-only', main, 'package.json') ? main : 'HEAD'
  const version = JSON.parse(run('show', base + ':package.json')).version
  const messages = run('log', '--format=%B%x00', range).split('\0')
  core.setOutput('version', nextVersion(version, [...messages, context.payload.pull_request.title]))
}

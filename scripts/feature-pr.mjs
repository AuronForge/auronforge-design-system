import { validatePrTitle } from './check-branch-policy.mjs'

export async function ensureFeaturePr({ github, context, core }) {
  const { pulls, repos } = github.rest
  const head = context.ref.slice('refs/heads/'.length)
  const base = 'develop'
  const findOpen = async () => {
    const { data } = await pulls.list({
      ...context.repo,
      state: 'open',
      base,
      head: context.repo.owner + ':' + head,
    })
    return data[0]
  }

  const existing = await findOpen()
  if (existing) return core.info('PR já aberto: ' + existing.html_url)

  const { data } = await repos.compareCommitsWithBasehead({
    ...context.repo,
    basehead: base + '...' + context.sha,
    per_page: 1,
  })
  if (!data.ahead_by) return core.info('Sem commits novos para develop.')

  const { data: branch } = await repos.getBranch({ ...context.repo, branch: head })
  if (branch.commit.sha !== context.sha) return core.info('Push superado por outro commit.')

  const subject = context.payload.head_commit?.message?.split('\n')[0].trim() || ''
  const title =
    validatePrTitle(subject).ok && subject.length <= 256
      ? subject
      : 'feat: ' + head.slice('feature/'.length).slice(0, 240)
  try {
    const { data: pr } = await pulls.create({
      ...context.repo,
      head,
      base,
      title,
      body: 'Quality Gate da feature aprovado. Aguarde as verificações do PR e a revisão humana antes do merge.',
    })
    core.info('PR criado: ' + pr.html_url)
  } catch (error) {
    // Outro processo pode ter aberto o PR entre a consulta e a criação.
    if (error.status !== 422) throw error
    const concurrent = await findOpen()
    if (!concurrent) throw error
    core.info('PR já aberto: ' + concurrent.html_url)
  }
}

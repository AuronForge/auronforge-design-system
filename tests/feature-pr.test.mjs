import { expect, test, vi } from 'vitest'
import { ensureFeaturePr } from '../scripts/feature-pr.mjs'
import { checkVersion } from '../scripts/check-version.mjs'

function fixture(message = 'docs: badges\n\nDetalhes') {
  const pulls = {
    list: vi.fn().mockResolvedValue({ data: [] }),
    create: vi.fn().mockResolvedValue({ data: { html_url: 'pr' } }),
  }
  const repos = {
    compareCommitsWithBasehead: vi.fn().mockResolvedValue({ data: { ahead_by: 1 } }),
    getBranch: vi.fn().mockResolvedValue({ data: { commit: { sha: 'abc' } } }),
  }
  const context = {
    repo: { owner: 'org', repo: 'ds' },
    ref: 'refs/heads/feature/docs/badges',
    sha: 'abc',
    payload: { head_commit: { message } },
  }
  const run = () =>
    ensureFeaturePr({ github: { rest: { pulls, repos } }, context, core: { info: vi.fn() } })
  return { run, pulls, repos }
}

test('abre apenas um PR e preserva o existente nos próximos pushes', async () => {
  const { run, pulls } = fixture()
  await run()
  pulls.list.mockResolvedValue({ data: [{ html_url: 'pr' }] })
  await run()
  expect(pulls.list).toHaveBeenCalledWith(
    expect.objectContaining({
      head: 'org:feature/docs/badges',
      base: 'develop',
      state: 'open',
    }),
  )
  expect(pulls.create).toHaveBeenCalledTimes(1)
  expect(pulls.create).toHaveBeenCalledWith(
    expect.objectContaining({
      head: 'feature/docs/badges',
      base: 'develop',
      title: 'docs: badges',
    }),
  )
})

test('gera título convencional e aceita criação concorrente confirmada', async () => {
  const { run, pulls } = fixture('ajustes')
  pulls.create.mockRejectedValue({ status: 422 })
  pulls.list
    .mockResolvedValueOnce({ data: [] })
    .mockResolvedValueOnce({ data: [{ html_url: 'pr' }] })
  await run()
  expect(pulls.create).toHaveBeenCalledWith(expect.objectContaining({ title: 'feat: docs/badges' }))
  await expect(run()).rejects.toMatchObject({ status: 422 })
})

test('ignora pushes desatualizados ou sem commits novos', async () => {
  const { run, pulls, repos } = fixture()
  repos.getBranch.mockResolvedValue({ data: { commit: { sha: 'def' } } })
  await run()
  repos.compareCommitsWithBasehead.mockResolvedValue({ data: { ahead_by: 0 } })
  await run()
  expect(repos.getBranch).toHaveBeenCalledTimes(1)
  expect(pulls.create).not.toHaveBeenCalled()
})

test.each(['v1.2.3', '1.2', '01.2.3', '1.2.3-01', '1.2.3-a..b', '1.2.3+'])(
  'rejeita %s',
  version => {
    expect(() => checkVersion(version)).toThrow(/SemVer/)
  },
)

test('confere as duas versões do lockfile', () => {
  const version = '1.2.3-rc.1+build.10'
  const lock = { version, packages: { '': { version } } }
  checkVersion(version, lock)
  expect(() => checkVersion(version, { ...lock, version: '0.1.0' })).toThrow(/divergentes/)
  expect(() => checkVersion(version, { ...lock, packages: {} })).toThrow(/divergentes/)
})

import { expect, test, vi } from 'vitest'
import { activeRelease, nextVersion, planRelease } from '../scripts/plan-release.mjs'

test.each([
  [['fix: foco'], '0.5.1'],
  [['feat(nav): menu', 'fix: foco'], '0.6.0'],
  [['feat: menu', 'fix(api)!: remover opção'], '1.0.0'],
  [['chore: pacote\n\nBREAKING CHANGE: contrato'], '1.0.0'],
  [['refactor: tema\n\nBREAKING-CHANGE: tokens'], '1.0.0'],
])('calcula a próxima versão para %j', (messages, version) => {
  expect(nextVersion('0.5.0', messages)).toBe(version)
})

test('ignora tags publicadas e recusa destinos ambíguos', () => {
  const branches = ['release/v0.5.0', 'release/v0.6.0']
  expect(activeRelease(branches, ['v0.5.0'])).toBe(branches[1])
  expect(() => activeRelease(branches, [])).toThrow(/Múltiplas/)
})

function fixture(branch, ahead, existing) {
  const pulls = {
    list: vi.fn().mockResolvedValue({ data: existing }),
    create: vi.fn().mockResolvedValue({ data: { html_url: 'pr' } }),
  }
  const repos = { compareCommitsWithBasehead: async () => ({ data: { ahead_by: ahead } }) }
  const run = command =>
    ({
      'for-each-ref': branch,
      tag: '',
      'rev-list': '1',
      'ls-tree': 'package.json',
      show: '{"version":"0.5.0"}',
      log: 'fix: foco',
    })[command]
  return {
    github: { rest: { pulls, repos } },
    run,
    context: {
      repo: { owner: 'org', repo: 'ds' },
      payload: { pull_request: { title: 'feat: menu' } },
    },
    core: { info: vi.fn(), setOutput: vi.fn() },
  }
}

test('sem release ativa usa também o título do PR para o corte', async () => {
  const input = fixture('')
  await planRelease(input)
  expect(input.core.setOutput).toHaveBeenCalledWith('version', '0.6.0')
})

test('abre um único PR de develop para a release com alterações pendentes', async () => {
  const input = fixture('release/v0.5.0', 2, [])
  await planRelease(input)
  expect(input.github.rest.pulls.create).toHaveBeenCalledWith(
    expect.objectContaining({
      head: 'develop',
      base: 'release/v0.5.0',
    }),
  )
  expect(input.core.setOutput).not.toHaveBeenCalled()
})

test.each([
  [0, []],
  [1, [{ html_url: 'pr' }]],
])('não duplica promoção com %i commits', async (ahead, existing) => {
  const input = fixture('release/v0.5.0', ahead, existing)
  await planRelease(input)
  expect(input.github.rest.pulls.create).not.toHaveBeenCalled()
  expect(input.core.setOutput).not.toHaveBeenCalled()
})

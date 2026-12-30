import assert from 'node:assert/strict'
import { test } from 'vitest'
import { validateBranchPolicy, validatePrTitle } from '../scripts/check-branch-policy.mjs'

test('GitFlow permite feature/* -> develop e bloqueia feature/* -> main', () => {
  assert.equal(validateBranchPolicy({ headRef: 'feature/novo-botao', baseRef: 'develop' }).ok, true)
  assert.equal(validateBranchPolicy({ headRef: 'feature/novo-botao', baseRef: 'main' }).ok, false)
})

test('GitFlow permite develop -> release/* e release/* -> main, bloqueando develop -> main', () => {
  assert.equal(validateBranchPolicy({ headRef: 'develop', baseRef: 'release/v0.6.0' }).ok, true)
  assert.equal(
    validateBranchPolicy({ headRef: 'fix/ajuste-rc', baseRef: 'release/v0.6.0' }).ok,
    true,
  )
  assert.equal(validateBranchPolicy({ headRef: 'release/v0.6.0', baseRef: 'main' }).ok, true)
  assert.equal(validateBranchPolicy({ headRef: 'develop', baseRef: 'main' }).ok, false)
})

test('GitFlow permite hotfix/* tanto para main quanto para develop (Dual-PR) e back-merge main -> develop', () => {
  assert.equal(
    validateBranchPolicy({ headRef: 'hotfix/corrige-contraste', baseRef: 'main' }).ok,
    true,
  )
  assert.equal(
    validateBranchPolicy({ headRef: 'hotfix/corrige-contraste', baseRef: 'develop' }).ok,
    true,
  )
  assert.equal(validateBranchPolicy({ headRef: 'main', baseRef: 'develop' }).ok, true)
})

test('GitFlow rejeita entradas vazias ou destinos fora da política', () => {
  assert.equal(validateBranchPolicy({ headRef: '', baseRef: 'main' }).ok, false)
  assert.equal(validateBranchPolicy({ headRef: 'feature/a', baseRef: 'staging' }).ok, false)
  assert.equal(validateBranchPolicy({ headRef: 'feature/a', baseRef: 'release/v0.6.0' }).ok, false)
})

test('Validação de título do PR exige Conventional Commits', () => {
  assert.equal(validatePrTitle('feat: adicionar componente Tabs').ok, true)
  assert.equal(validatePrTitle('fix(button): corrigir foco no teclado').ok, true)
  assert.equal(validatePrTitle('release: v0.6.0').ok, true)
  assert.equal(validatePrTitle('hotfix: corrigir contraste no badge').ok, true)
  assert.equal(validatePrTitle('Atualizando botão').ok, false)
  assert.equal(validatePrTitle('').ok, false)
})

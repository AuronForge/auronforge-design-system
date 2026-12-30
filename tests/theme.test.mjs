import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'vitest'
import { render, renderTokens } from '../scripts/theme.ts'

const css = readFileSync(new URL('../dist/theme.css', import.meta.url), 'utf8').replaceAll(
  '\r\n',
  '\n',
)
const tokens = JSON.parse(readFileSync(new URL('../src/tokens.json', import.meta.url), 'utf8'))

test('CSS atualizado e referências resolvidas', () => {
  assert.equal(css, render())
  for (const [, name] of css.matchAll(/var\((--af-[\w-]+)\)/g)) {
    assert.ok(css.includes(name + ':'), name)
  }
  for (const token of Object.values(tokens.color).filter(t => t.$value)) {
    assert.ok(css.includes(token.$value.hex))
  }
})

test('renderTokens rejeita referências de cor inexistentes', () => {
  const broken = {
    ...tokens,
    tone: {
      ...tokens.tone,
      dark: {
        ...tokens.tone.dark,
        bg: { $value: '{color.inexistente}' },
      },
    },
  }
  assert.throws(() => renderTokens(broken), /Referência inválida/)
})

function luminance(name) {
  const rgb = tokens.color[name].$value.components
  return rgb.reduce(
    (sum, c, i) =>
      sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4),
    0,
  )
}

function contrast(a, b, min = 4.5) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  const ratio = (high + 0.05) / (low + 0.05)
  assert.ok(ratio >= min, a + ' / ' + b + ' = ' + ratio.toFixed(2))
}

for (const [tone, roles] of Object.entries(tokens.tone)) {
  test('Contraste de texto e foco em ' + tone, () => {
    const color = role => roles[role].$value.slice(7, -1)
    for (const bg of ['bg', 'surface']) {
      for (const fg of ['heading', 'text', 'muted', 'accent', 'link-hover']) {
        contrast(color(fg), color(bg))
      }
      contrast(color('focus-ring'), color(bg), 3)
    }
  })
}

test('Ações, código, etapas e correções', () => {
  for (const bg of ['gold', 'gold-hover']) contrast('ink', bg)
  for (const bg of ['action', 'action-hover']) contrast('white', bg)
  contrast('code-text', 'code-bg')
  contrast('action', 'ice', 3)
  contrast('action', 'white', 3)
  contrast('fixed', 'white')
  contrast('fixed', 'paper')
})

test('Responsividade e movimento reduzido', () => {
  for (const width of [1024, 768, 600]) assert.ok(css.includes('max-width: ' + width + 'px'))
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*--af-duration-normal: 0ms/)
})

test('Variantes dos átomos preservam o contraste dos tokens', () => {
  const atoms = readFileSync(new URL('../dist/atoms.css', import.meta.url), 'utf8')
  const names = new Set(
    [...css.matchAll(/(--af-[\w-]+):/g), ...atoms.matchAll(/(--af-[\w-]+):/g)].map(
      match => match[1],
    ),
  )
  for (const [, name, fallback] of atoms.matchAll(/var\((--af-[\w-]+)\s*(,)?/g)) {
    assert.ok(names.has(name) || fallback, name)
  }

  for (const tone of ['dark', 'light', 'petrol', 'ice']) {
    const rule = atoms.match(new RegExp(`data-badge-tone=['"]${tone}['"]\\] \\{([^}]+)`))?.[1]
    assert.ok(rule, tone)
    const token = role =>
      rule.match(new RegExp('--af-badge-' + role + ': var\\(--af-color-([\\w-]+)\\)'))?.[1]
    contrast(token('fg'), token('bg'))
  }
})

test('Estilos das moléculas referenciam apenas tokens existentes', () => {
  const atoms = readFileSync(new URL('../dist/atoms.css', import.meta.url), 'utf8')
  const molecules = readFileSync(new URL('../dist/molecules.css', import.meta.url), 'utf8')
  const names = new Set(
    [
      ...css.matchAll(/(--af-[\w-]+):/g),
      ...atoms.matchAll(/(--af-[\w-]+):/g),
      ...molecules.matchAll(/(--af-[\w-]+):/g),
    ].map(match => match[1]),
  )
  for (const [, name, fallback] of molecules.matchAll(/var\((--af-[\w-]+)\s*(,)?/g)) {
    assert.ok(names.has(name) || fallback, name)
  }
})

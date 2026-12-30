import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

type SrgbColorValue = {
  colorSpace: 'srgb'
  components: [number, number, number]
  hex?: string
}

type DimensionValue = {
  value: number
  unit: string
}

type TokenValue = string | number | string[] | SrgbColorValue | DimensionValue

type TokenEntry = {
  $value: TokenValue
  $type?: string
}

type TokenGroup = Record<string, TokenEntry | string | undefined>

export type DesignTokens = {
  color: Record<string, { $value?: SrgbColorValue }>
  tone: Record<string, TokenGroup>
  responsive: Record<string, TokenGroup>
  breakpoint: Record<string, { $value: DimensionValue }>
  [group: string]: unknown
}

const defaultTokensPath = resolve(fileURLToPath(new URL('..', import.meta.url)), 'src/tokens.json')
const scope = '[data-af-theme]'
const variable = (name: string): string => `var(--af-${name})`

function isSrgbColor(value: TokenValue): value is SrgbColorValue {
  return (
    typeof value === 'object' &&
    !Array.isArray(value) &&
    'colorSpace' in value &&
    value.colorSpace === 'srgb'
  )
}

function format(tokens: DesignTokens, value: TokenValue): string | number {
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'number') return value
  if (typeof value === 'string') {
    const key = value.match(/^\{color\.([\w-]+)\}$/)?.[1]
    if (!key || !tokens.color[key]) throw new Error('Referência inválida ' + value)
    return variable('color-' + key)
  }
  if (isSrgbColor(value)) {
    return (
      '#' +
      value.components
        .map(c =>
          Math.round(c * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    )
  }
  return `${value.value}${value.unit}`
}

function declarations(tokens: DesignTokens, prefix: string, group: TokenGroup): string[] {
  return Object.entries(group)
    .filter((entry): entry is [string, TokenEntry] => {
      const [key, val] = entry
      return !key.startsWith('$') && typeof val === 'object' && val !== null && '$value' in val
    })
    .map(([key, token]) => `--af-${prefix}${key}: ${format(tokens, token.$value)};`)
}

function rule(selector: string, lines: string[]): string {
  return `${selector} {\n  ${lines.join('\n  ')}\n}`
}

export function renderTokens(tokens: DesignTokens): string {
  const base = Object.entries(tokens)
    .filter(([key]) => !key.startsWith('$') && !['tone', 'responsive', 'breakpoint'].includes(key))
    .flatMap(([key, group]) => declarations(tokens, `${key}-`, group as TokenGroup))

  const rules = [
    rule(scope, [
      ...base,
      '--af-type-display: clamp(3rem, 2rem + 3vw, var(--af-size-display));',
      '--af-type-h2: clamp(2.2rem, 1.4rem + 2.5vw, var(--af-size-h2));',
      '--af-type-h3: clamp(1.375rem, 1.1rem + 1vw, var(--af-size-h3));',
      '--af-type-lead: clamp(1.125rem, 1rem + 0.5vw, var(--af-size-lead));',
      '--af-leading-display: 1.08;',
      '--af-leading-heading: 1.13;',
      '--af-leading-body: 1.6;',
      '--af-tracking-display: -0.055em;',
      '--af-tracking-heading: -0.045em;',
      '--af-tracking-label: 0.1em;',
      '--af-easing: ease;',
      '--af-shadow-drawer: 0 20px 24px rgb(0 0 0 / 22%);',
      '--af-shadow-symbol: 0 16px 30px rgb(0 0 0 / 25%);',
      'font-family: var(--af-font-sans);',
      'line-height: var(--af-leading-body);',
      'scroll-padding-top: var(--af-layout-scroll);',
    ]),
  ]

  for (const [name, group] of Object.entries(tokens.tone)) {
    const attr = `[data-tone="${name}"]`
    const selector = (name === 'dark' ? `${scope},\n` : '') + `${scope}${attr},\n${scope} ${attr}`
    rules.push(
      rule(selector, [
        ...declarations(tokens, '', group),
        `color-scheme: ${['dark', 'petrol'].includes(name) ? 'dark' : 'light'};`,
        'background-color: var(--af-bg);',
        'color: var(--af-text);',
      ]),
    )
  }

  rules.push(
    rule(`${scope} :focus-visible`, [
      'outline: var(--af-focus-width) solid var(--af-focus-ring);',
      'outline-offset: var(--af-focus-offset);',
    ]),
  )

  for (const [key, group] of Object.entries(tokens.responsive)) {
    rules.push(
      rule(
        `@media (max-width: ${format(tokens, tokens.breakpoint[key].$value)})`,
        rule(scope, declarations(tokens, 'layout-', group)).split('\n'),
      ),
    )
  }

  rules.push(
    '@media (prefers-reduced-motion: reduce) {\n  [data-af-theme] { --af-duration-normal: 0ms; }\n}',
  )

  return '/* Gerado por Vite a partir de src/tokens.json. */\n' + rules.join('\n\n') + '\n'
}

export function render(tokensPath: string = defaultTokensPath): string {
  const tokens = JSON.parse(readFileSync(tokensPath, 'utf8')) as DesignTokens
  return renderTokens(tokens)
}

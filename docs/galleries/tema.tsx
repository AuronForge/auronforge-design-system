import type { MouseEvent, ReactElement } from 'react'
import { Badge, Button, Eyebrow, type SurfaceTone, Typography } from '../../src/react.js'
import tokens from '../../src/tokens.json'
import { DocsShell } from './DocsShell.js'
import { navigate } from './router.js'

const SURFACES: Array<{ tone: SurfaceTone; title: string; usage: string }> = [
  {
    tone: 'dark',
    title: 'Dark (Padrão)',
    usage: 'Abertura institucional, heróis principais e rodapés.',
  },
  { tone: 'light', title: 'Light', usage: 'Documentação extensa, leitura técnica e serviços.' },
  { tone: 'petrol', title: 'Petrol', usage: 'Destaques de engenharia, portfólio e AI Hub.' },
  {
    tone: 'ice',
    title: 'Ice',
    usage: 'Fluxos em etapas, comparativos e seções secundárias claras.',
  },
]

const SURFACE_ROLES = [
  { cssVar: '--af-bg', label: 'bg' },
  { cssVar: '--af-surface', label: 'surface' },
  { cssVar: '--af-heading', label: 'heading' },
  { cssVar: '--af-text', label: 'text' },
  { cssVar: '--af-muted', label: 'muted' },
  { cssVar: '--af-border', label: 'border' },
  { cssVar: '--af-accent', label: 'accent' },
  { cssVar: '--af-focus-ring', label: 'focus' },
]

const colorEntries = Object.entries(tokens.color)
  .filter(
    (
      entry,
    ): entry is [string, { $value: { colorSpace: string; components: number[]; hex: string } }] => {
      const [key, val] = entry
      return !key.startsWith('$') && typeof val === 'object' && val !== null && '$value' in val
    },
  )
  .map(([name, entry]) => ({
    name,
    cssVar: `--af-color-${name}`,
    hex: entry.$value.hex,
  }))

const spaceEntries = Object.entries(tokens.space)
  .filter((entry): entry is [string, { $value: { value: number; unit: string } }] => {
    const [key, val] = entry
    return !key.startsWith('$') && typeof val === 'object' && val !== null && '$value' in val
  })
  .map(([name, entry]) => ({
    name,
    cssVar: `--af-space-${name}`,
    value: `${entry.$value.value}${entry.$value.unit}`,
    px: entry.$value.value,
  }))

const TOC = [
  { id: 'superficies', title: 'Superfícies (Tones)' },
  { id: 'paleta', title: 'Paleta de cores' },
  { id: 'tipografia', title: 'Tipografia & Escala' },
  { id: 'layout', title: 'Espaçamento & Layout' },
]

export function Gallery({ version }: { version?: string } = {}): ReactElement {
  return (
    <DocsShell
      activePage="tema"
      breadcrumbCurrent="Tema & Tokens"
      version={version}
      toc={TOC}
      prev={{ href: '/uso', label: 'Guia de uso' }}
      next={{ href: '/componentes', label: 'Componentes (29)' }}
    >
      <article className="docs-article">
        <h1>Tema &amp; Tokens</h1>
        <p className="docs-lead">
          O sistema de customização compila <code>src/tokens.json</code> (padrão W3C DTCG) em
          variáveis CSS semânticas. Ative <code>data-af-theme</code> na raiz e alterne entre as
          quatro superfícies com <code>data-tone</code>.
        </p>

        <pre>
          <code>{`import '@auronforge/design-system/styles.css'\n\n<div data-af-theme data-tone="petrol">\n  <!-- Todos os tokens semânticos se adaptam automaticamente -->\n</div>`}</code>
        </pre>

        <h2 id="superficies">Superfícies (Tones)</h2>
        <p>
          Em vez de duplicar temas separados para claro e escuro, o AuronForge opera com quatro
          superfícies que podem coexistir na mesma página, redefinindo automaticamente fundo, texto,
          borda, destaque e anel de foco com contraste WCAG validado por testes automatizados.
        </p>

        <div className="surface-grid">
          {SURFACES.map(({ tone, title, usage }) => (
            <div className="surface-demo-card" data-tone={tone} key={tone}>
              <div>
                <Eyebrow font="mono">data-tone=&quot;{tone}&quot;</Eyebrow>
                <Typography as="h3" variant="h4">
                  {title}
                </Typography>
                <Typography variant="caption">{usage}</Typography>
              </div>
              <div className="surface-role-dots">
                {SURFACE_ROLES.map(role => (
                  <div
                    key={role.cssVar}
                    className="surface-role-dot"
                    title={`${role.cssVar} (${role.label})`}
                    style={{ background: `var(${role.cssVar})` }}
                  />
                ))}
              </div>
              <div
                style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}
              >
                <Button size="sm">Ação</Button>
                <Badge font="mono">{tone}</Badge>
              </div>
            </div>
          ))}
        </div>

        <p>
          Para testar a troca dinâmica entre os tons em componentes compostos, experimente o{' '}
          <a
            href="/#superficies"
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              navigate('/#superficies')
            }}
          >
            laboratório de superfícies ao vivo
          </a>{' '}
          ou alterne o seletor de superfície no{' '}
          <a
            href="/componentes"
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              navigate('/componentes')
            }}
          >
            catálogo de componentes
          </a>
          .
        </p>

        <h2 id="paleta">Paleta de cores</h2>
        <p>
          Tokens primitivos gerados em <code>:root / [data-af-theme]</code> a partir de{' '}
          <code>src/tokens.json</code>. Prefira sempre os tokens semânticos (<code>--af-bg</code>,{' '}
          <code>--af-surface</code>, <code>--af-text</code>, <code>--af-accent</code>) nos
          componentes para preservar a adaptação entre superfícies.
        </p>

        <div className="palette-grid">
          {colorEntries.map(color => (
            <div className="palette-item" key={color.name}>
              <div className="palette-swatch" style={{ background: color.hex }} />
              <div className="palette-meta">
                <strong>{color.cssVar}</strong>
                <span>{color.hex}</span>
              </div>
            </div>
          ))}
        </div>

        <h2 id="tipografia">Tipografia &amp; Escala</h2>
        <p>
          A tipografia combina <strong>Inter</strong> (400–700) para leitura e títulos com{' '}
          <strong>JetBrains Mono</strong> para código, versões e metadados técnicos.
        </p>

        <table>
          <thead>
            <tr>
              <th>Variante</th>
              <th>Token CSS</th>
              <th>Exemplo</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>display</code>
              </td>
              <td>
                <code>--af-type-display</code>
              </td>
              <td>
                <Typography as="span" variant="h3">
                  Display Fluido
                </Typography>
              </td>
            </tr>
            <tr>
              <td>
                <code>h2</code>
              </td>
              <td>
                <code>--af-type-h2</code>
              </td>
              <td>
                <Typography as="span" variant="h4">
                  Título de Seção (h2)
                </Typography>
              </td>
            </tr>
            <tr>
              <td>
                <code>h3</code>
              </td>
              <td>
                <code>--af-type-h3</code>
              </td>
              <td>
                <Typography as="span" variant="h3">
                  Subtítulo de Bloco (h3)
                </Typography>
              </td>
            </tr>
            <tr>
              <td>
                <code>lead</code>
              </td>
              <td>
                <code>--af-type-lead</code>
              </td>
              <td>
                <Typography as="span" variant="lead">
                  Parágrafo introdutório de destaque.
                </Typography>
              </td>
            </tr>
            <tr>
              <td>
                <code>body</code>
              </td>
              <td>
                <code>--af-size-body</code>
              </td>
              <td>
                <Typography as="span" variant="body">
                  Texto corrido padrão (1rem / line-height 1.6).
                </Typography>
              </td>
            </tr>
            <tr>
              <td>
                <code>caption</code>
              </td>
              <td>
                <code>--af-size-small</code>
              </td>
              <td>
                <Typography as="span" variant="caption">
                  Nota auxiliar e metadado secundário.
                </Typography>
              </td>
            </tr>
          </tbody>
        </table>

        <h2 id="layout">Espaçamento &amp; Layout</h2>
        <p>
          A escala <code>--af-space-*</code> utiliza múltiplos de 4 px. O contêiner máximo (
          <code>--af-layout-max</code>) é de <strong>1240 px</strong>, com margens laterais
          responsivas de 48 px (desktop), 32 px (≤ 1024 px) e 20 px (≤ 600 px).
        </p>

        <table>
          <thead>
            <tr>
              <th>Token</th>
              <th>Valor</th>
              <th>Escala visual</th>
            </tr>
          </thead>
          <tbody>
            {spaceEntries.map(s => (
              <tr key={s.name}>
                <td>
                  <code>{s.cssVar}</code>
                </td>
                <td>{s.value}</td>
                <td>
                  <div
                    style={{
                      width: `${Math.max(s.px * 2, 4)}px`,
                      maxWidth: '100%',
                      height: '12px',
                      borderRadius: '3px',
                      background: 'var(--af-accent)',
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </DocsShell>
  )
}

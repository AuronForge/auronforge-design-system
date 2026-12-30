import { type MouseEvent, type ReactElement, useState } from 'react'
import {
  ActionGroup,
  Badge,
  BulletList,
  Button,
  Eyebrow,
  type SurfaceTone,
  Typography,
} from '../../src/react.js'
import { DOCS_COMPONENT_CATEGORIES, type DocsComponentCategoryId, DocsShell } from './DocsShell.js'
import { navigate } from './router.js'

const TOC = [
  { id: 'proposito', title: 'Propósito' },
  { id: 'vantagens', title: 'Vantagens & Capacidades' },
  { id: 'superficies', title: 'Superfícies ao vivo' },
  { id: 'arquitetura', title: 'Arquitetura & Uso rápido' },
  { id: 'componentes', title: 'Catálogo (29)' },
  { id: 'ecossistema', title: 'Ecossistema' },
]

const STATS = [
  { value: '29', label: 'Componentes React 19 em 6 categorias funcionais' },
  { value: '4', label: 'Superfícies semânticas combináveis na mesma página' },
  { value: 'WCAG AA', label: 'Contraste ≥ 4.5:1 e foco ≥ 3:1 validados em testes' },
  { value: '0 deps', label: 'CSS nativo e React opcional, sem CSS-in-JS' },
]

const CATEGORY_DESCRIPTIONS: Record<DocsComponentCategoryId, string> = {
  inputs: 'Botões, botões de ícone e grupos de ações com foco acessível e estado de carregamento.',
  'data-display':
    'Tipografia fluida, selos, marcas institucionais, listas, ícones e separadores visuais.',
  surfaces:
    'Cartões e seções compostas para heróis, pilares de produto, linhas do tempo e contato.',
  navigation:
    'Cabeçalhos, rodapés com landmarks nomeados, links seguros e atalho de acessibilidade.',
  layout: 'Estrutura de página completa, faixas responsivas de seção e trilhos de etapas.',
  utils: 'Utilitários dedicados a tecnologias assistivas e leitores de tela.',
}

const ADVANTAGES: Array<{
  title: string
  tag: string
  description: string
  icon: ReactElement
}> = [
  {
    title: '4 superfícies na mesma página',
    tag: 'data-tone',
    description:
      'Alterne entre dark, light, petrol e ice em qualquer seção sem duplicar folhas de estilo. Fundo, texto, borda, destaque e foco se ajustam automaticamente.',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="8" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
        <rect x="13" y="13" width="8" height="8" rx="2" />
      </svg>
    ),
  },
  {
    title: 'Acessibilidade verificada em CI',
    tag: 'WCAG AA',
    description:
      '30 testes automatizados validam contraste mínimo de 4.5:1 em textos/ações e 3:1 nos anéis de foco nas 4 superfícies, além de SkipLink e prefers-reduced-motion.',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Adoção progressiva sem lock-in',
    tag: 'CSS ou React 19',
    description:
      'React é peerDependency opcional. Consuma apenas tokens (theme.css), CSS modular com HTML puro (styles.css) ou os 29 componentes React 19 tipados.',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    title: 'Tokens no padrão W3C DTCG',
    tag: 'tokens.json',
    description:
      'Fonte única da verdade para cores, tipografia (Inter + JetBrains Mono), escala de 4 px, raios e breakpoints — compilada em variáveis CSS --af-* e JSON.',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" />
      </svg>
    ),
  },
  {
    title: 'Performance com zero runtime',
    tag: '0 deps',
    description:
      'Sem bibliotecas CSS-in-JS pesadas no cliente. Estilos previsíveis em CSS nativo, custom properties do navegador e empacotamento leve em ES Modules.',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    title: 'DX completa e contratos tipados',
    tag: 'TypeScript',
    description:
      'Tipos estritos exportados em /react, rotas dedicadas para cada componente no portal, playground no Storybook e documentação de API gerada pelo TypeDoc.',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
  },
]

const SURFACE_INFO: Record<
  SurfaceTone,
  {
    label: string
    badge: string
    headline: string
    description: string
    points: string[]
    primaryVariant: 'gold' | 'action'
  }
> = {
  dark: {
    label: 'Dark (Padrão)',
    badge: 'Institucional & Hero',
    headline: 'Alto impacto para aberturas e rodapés',
    description:
      'Fundo ink (#101419) com destaque dourado (#ffc400) e anel de foco sky (#71d1f6), ideal para seções hero e navegação global.',
    points: [
      'Contraste máximo para títulos e chamadas primárias',
      'Botão primário dourado (gold) com leitura nítida',
      'Transição natural para faixas light e petrol',
    ],
    primaryVariant: 'gold',
  },
  light: {
    label: 'Light',
    badge: 'Leitura & Documentação',
    headline: 'Clareza editorial para conteúdo técnico',
    description:
      'Fundo paper (#f5f6f8) com superfícies brancas e destaque action (#006b95), otimizado para leitura prolongada, serviços e formulários.',
    points: [
      'Conforto visual em páginas extensas e tabelas',
      'Acentos em azul petróleo acessível (≥ 4.5:1)',
      'Hierarquia limpa entre fundo, cards e bordas',
    ],
    primaryVariant: 'action',
  },
  petrol: {
    label: 'Petrol',
    badge: 'AI Hub & Engenharia',
    headline: 'Identidade técnica para destaques de produto',
    description:
      'Azul petrol (#0b3a50) com superfícies profundas (#082a3a) e texto ice-soft, pensado para capacidades de IA, arquitetura e portfólio.',
    points: [
      'Diferencia blocos estratégicos sem perder harmonia',
      'Mantém o dourado como ponto focal de conversão',
      'Ideal para vitrines de tecnologia e AI Hub',
    ],
    primaryVariant: 'gold',
  },
  ice: {
    label: 'Ice',
    badge: 'Fluxos & Comparativos',
    headline: 'Respiro visual para etapas e seções auxiliares',
    description:
      'Fundo ice (#eaf8ff) com bordas suaves (#a9e4ff) e tipografia profunda, perfeito para timelines, comparativos e blocos secundários claros.',
    points: [
      'Cria ritmo visual entre seções claras consecutivas',
      'Destaca passos, métricas e listas de entrega',
      'Preserva contraste WCAG AA em todos os elementos',
    ],
    primaryVariant: 'action',
  },
}

const SURFACE_TOKENS = [
  '--af-bg',
  '--af-surface',
  '--af-heading',
  '--af-text',
  '--af-border',
  '--af-accent',
  '--af-focus-ring',
]

const ENTRYPOINTS = [
  {
    pkg: '@auronforge/design-system/styles.css',
    desc: 'Folha unificada com todos os tokens e estilos dos 29 componentes (padrão recomendado).',
  },
  {
    pkg: '@auronforge/design-system/react',
    desc: 'Componentes React 19 + tipos TypeScript (Button, PageShell, HeroSection, PillarGrid e mais).',
  },
  {
    pkg: '@auronforge/design-system/theme.css',
    desc: 'Somente tokens CSS e superfícies data-tone — ideal para apps que desejam customizar toda a UI.',
  },
  {
    pkg: '@auronforge/design-system/tokens.json',
    desc: 'Especificação bruta no formato W3C DTCG para pipelines de design, scripts e automações.',
  },
]

const QUICKSTART_SNIPPET = `// 1. Instale o pacote local ou via tarball
// npm install --install-links "../auronforge-design-system"

import '@auronforge/design-system/styles.css'
import { Button, PageShell, Section, SectionHeader } from '@auronforge/design-system/react'

export function App() {
  return (
    <PageShell tone="dark">
      <Section tone="petrol" aria-labelledby="titulo">
        <SectionHeader
          headingId="titulo"
          eyebrow="AuronForge AI Hub"
          title="Interfaces consistentes em minutos"
          description="Tokens W3C DTCG, 4 superfícies e 29 componentes prontos."
        />
        <Button variant="gold" href="/componentes">
          Explorar componentes
        </Button>
      </Section>
    </PageShell>
  )
}`

function onSpaLinkClick(e: MouseEvent<HTMLAnchorElement>, href: string) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  navigate(href)
}

export function HomePage({ version }: { version: string }): ReactElement {
  const [previewTone, setPreviewTone] = useState<SurfaceTone>('petrol')
  const [copied, setCopied] = useState(false)

  const currentSurface = SURFACE_INFO[previewTone]

  async function handleCopyQuickstart() {
    try {
      await navigator.clipboard.writeText(QUICKSTART_SNIPPET)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <DocsShell
      activePage="index"
      breadcrumbCurrent="Visão geral"
      version={version}
      toc={TOC}
      next={{ href: '/instalacao', label: 'Instalação' }}
    >
      <div className="home-page">
        {/* Hero Banner */}
        <section className="home-banner" data-tone="dark" aria-labelledby="home-hero-title">
          <div className="home-banner-grid">
            <div className="home-banner-copy">
              <div className="home-banner-badges">
                <Badge tone="petrol" font="mono">
                  @auronforge/design-system · v{version}
                </Badge>
                <Badge tone="dark" font="mono">
                  React 19 · W3C DTCG · WCAG AA
                </Badge>
              </div>

              <h1 id="home-hero-title">
                Uma única linguagem visual para todo o ecossistema <span>AuronForge</span>.
              </h1>

              <p className="home-banner-lead">
                Biblioteca oficial de design tokens, CSS modular e 29 componentes React 19
                construída para acelerar o <strong>Portal Institucional</strong>, o{' '}
                <strong>AI Hub</strong> e novos produtos digitais com consistência visual,
                acessibilidade auditada e zero sobrecarga de runtime.
              </p>

              <ActionGroup role="group" aria-label="Ações principais">
                <Button
                  variant="gold"
                  size="sm"
                  href="/instalacao"
                  onClick={e => onSpaLinkClick(e, '/instalacao')}
                >
                  Começar pela Instalação →
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  href="/componentes"
                  onClick={e => onSpaLinkClick(e, '/componentes')}
                >
                  Explorar 29 Componentes
                </Button>
              </ActionGroup>

              <div className="home-banner-sublinks">
                <a href="/tema" onClick={e => onSpaLinkClick(e, '/tema')}>
                  Tema &amp; Tokens →
                </a>
                <a href="/uso" onClick={e => onSpaLinkClick(e, '/uso')}>
                  Guia de uso →
                </a>
                <a href="/changelog" onClick={e => onSpaLinkClick(e, '/changelog')}>
                  Changelog v{version} →
                </a>
                <a href="/storybook/index.html">Storybook Interativo ↗</a>
                <a href="/api/index.html">API TypeDoc ↗</a>
              </div>
            </div>

            <div className="home-banner-visual" aria-hidden="true">
              <img src="/auronforge-symbol-color.svg" alt="" />
            </div>
          </div>

          <div className="home-stats" aria-label="Números do Design System">
            {STATS.map(stat => (
              <div className="home-stat" key={stat.value}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Propósito */}
        <section className="home-block" id="proposito" aria-labelledby="proposito-title">
          <header className="home-block-header">
            <span className="home-block-eyebrow">Propósito</span>
            <h2 id="proposito-title">Por que o AuronForge Design System existe</h2>
            <p>
              Manter múltiplos produtos com identidade coerente, contraste acessível e código
              sustentável exige mais do que guias estáticos. O AuronForge DS transforma decisões de
              marca e engenharia em um contrato versionado e reutilizável entre aplicações.
            </p>
          </header>

          <div className="home-purpose-grid">
            <article className="home-purpose-card">
              <div className="home-purpose-head">
                <h3>Portal Institucional &amp; Páginas Narrativas</h3>
                <Badge tone="dark" font="mono">
                  Editorial
                </Badge>
              </div>
              <p>
                Monte páginas de apresentação, serviços e portfólio em minutos com blocos
                pré-compostos e ritmo visual entre superfícies claras e escuras.
              </p>
              <BulletList
                marker="check"
                items={[
                  'Seções prontas: HeroSection, PillarGrid, TimelineSection e ContactSection',
                  'Identidade oficial aplicada com BrandLogo, BrandLockup e tipografia fluida',
                  'Navegação global acessível com SiteHeader, SiteFooter e SkipLink',
                ]}
              />
            </article>

            <article className="home-purpose-card">
              <div className="home-purpose-head">
                <h3>AI Hub &amp; Aplicações de Produto</h3>
                <Badge tone="petrol" font="mono">
                  Produto &amp; DX
                </Badge>
              </div>
              <p>
                Entregue interfaces funcionais e documentação técnica com componentes enxutos,
                previsíveis e totalmente tipados em TypeScript estrito.
              </p>
              <BulletList
                marker="check"
                items={[
                  'Base responsiva de 1240 px com PageShell, Section e escala de 4 px',
                  'Controles claros com Button (loading/href), IconButton, ActionGroup e Badge',
                  'Tokens semânticos (--af-*) prontos para consumo em React ou CSS puro',
                ]}
              />
            </article>
          </div>
        </section>

        {/* Vantagens & Capacidades */}
        <section className="home-block" id="vantagens" aria-labelledby="vantagens-title">
          <header className="home-block-header">
            <span className="home-block-eyebrow">Vantagens &amp; Capacidades</span>
            <h2 id="vantagens-title">O que você ganha ao adotar o sistema</h2>
            <p>
              Projetado com foco em longevidade técnica: menos CSS duplicado, acessibilidade
              garantida por testes e liberdade para evoluir o tema a partir de uma única fonte de
              tokens.
            </p>
          </header>

          <div className="home-features-grid">
            {ADVANTAGES.map(item => (
              <article className="home-feature-card" key={item.title}>
                <div className="home-feature-top">
                  <span className="home-feature-icon">{item.icon}</span>
                  <span className="home-feature-tag">{item.tag}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Superfícies ao vivo */}
        <section className="home-block" id="superficies" aria-labelledby="superficies-title">
          <header className="home-block-header">
            <span className="home-block-eyebrow">Sistema de Superfícies</span>
            <h2 id="superficies-title">Experimente os 4 tons (data-tone) ao vivo</h2>
            <p>
              Em vez de manter um tema claro e outro escuro separados, qualquer contêiner declara{' '}
              <code>data-tone</code> e recalibra automaticamente todos os tokens semânticos dos
              componentes filhos.
            </p>
          </header>

          <div className="home-surface-lab">
            <div className="home-surface-lab-bar">
              <div
                className="tone-switcher"
                role="group"
                aria-label="Selecionar superfície de demonstração"
              >
                <span>Superfície:</span>
                {(['dark', 'light', 'petrol', 'ice'] as SurfaceTone[]).map(tone => (
                  <button
                    key={tone}
                    type="button"
                    className="chip-btn"
                    aria-pressed={previewTone === tone}
                    onClick={() => setPreviewTone(tone)}
                  >
                    {tone}
                  </button>
                ))}
              </div>
              <span className="home-surface-lab-code">
                &lt;Section tone=&quot;{previewTone}&quot;&gt;
              </span>
            </div>

            <div className="home-surface-lab-canvas" data-tone={previewTone}>
              <div className="home-surface-lab-demo">
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}
                >
                  <Eyebrow font="mono">{currentSurface.label}</Eyebrow>
                  <Badge tone={previewTone} font="mono">
                    {currentSurface.badge}
                  </Badge>
                </div>
                <Typography as="h3" variant="h3">
                  {currentSurface.headline}
                </Typography>
                <Typography variant="body">{currentSurface.description}</Typography>
                <BulletList marker="check" items={currentSurface.points} />
                <ActionGroup>
                  <Button
                    variant={currentSurface.primaryVariant}
                    size="sm"
                    href="/tema"
                    onClick={e => onSpaLinkClick(e, '/tema')}
                  >
                    Ver todos os tokens
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    href="/componentes"
                    onClick={e => onSpaLinkClick(e, '/componentes')}
                  >
                    Testar nos componentes
                  </Button>
                </ActionGroup>
              </div>

              <div className="home-surface-lab-meta">
                <Eyebrow font="mono">Tokens ativos em {previewTone}</Eyebrow>
                <div className="home-surface-tokens">
                  {SURFACE_TOKENS.map(token => (
                    <div className="home-surface-token-row" key={token}>
                      <span>{token}</span>
                      <span
                        className="home-surface-token-swatch"
                        style={{ background: `var(${token})` }}
                        title={token}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Arquitetura & Uso rápido */}
        <section className="home-block" id="arquitetura" aria-labelledby="arquitetura-title">
          <header className="home-block-header">
            <span className="home-block-eyebrow">Arquitetura &amp; Integração</span>
            <h2 id="arquitetura-title">Comece em menos de um minuto</h2>
            <p>
              O pacote exporta pontos de entrada independentes para que cada equipe importe
              exatamente o nível de abstração necessário — de tokens puros a templates completos em
              React 19.
            </p>
          </header>

          <div className="home-arch-grid">
            <div className="home-entrypoints">
              {ENTRYPOINTS.map(entry => (
                <div className="home-entrypoint-item" key={entry.pkg}>
                  <code>{entry.pkg}</code>
                  <span>{entry.desc}</span>
                </div>
              ))}
            </div>

            <div className="home-code-panel">
              <div className="home-code-panel-head">
                <span>Exemplo mínimo · React 19 + TypeScript</span>
                <button type="button" className="home-copy-btn" onClick={handleCopyQuickstart}>
                  {copied ? 'Copiado!' : 'Copiar código'}
                </button>
              </div>
              <pre>
                <code>{QUICKSTART_SNIPPET}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* Catálogo de 29 Componentes */}
        <section className="home-block" id="componentes" aria-labelledby="componentes-title">
          <header className="home-block-header">
            <span className="home-block-eyebrow">Catálogo Funcional</span>
            <h2 id="componentes-title">29 componentes prontos, organizados por função</h2>
            <p>
              Seguindo uma taxonomia funcional inspirada no MUI. Clique em qualquer componente
              abaixo para abrir sua rota dedicada com preview nas 4 superfícies e código JSX de uso.
            </p>
          </header>

          <div className="home-cards-grid">
            {DOCS_COMPONENT_CATEGORIES.map(cat => (
              <section className="home-card" key={cat.id}>
                <div className="home-card-top">
                  <div className="home-card-meta">
                    <span>{cat.shortLabel}</span>
                    <span>{cat.components.length} itens</span>
                  </div>
                  <h3>
                    <a
                      className="home-card-link-title"
                      href={`/componentes#${cat.id}`}
                      onClick={e => onSpaLinkClick(e, `/componentes#${cat.id}`)}
                    >
                      {cat.title}
                    </a>
                  </h3>
                  <p>{CATEGORY_DESCRIPTIONS[cat.id]}</p>
                </div>

                <div className="home-card-tags">
                  {cat.components.map(comp => {
                    const href = `/componentes/${comp.slug}`
                    return (
                      <a key={comp.slug} href={href} onClick={e => onSpaLinkClick(e, href)}>
                        {comp.name}
                      </a>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </section>

        {/* Ecossistema */}
        <section className="home-block" id="ecossistema" aria-labelledby="ecossistema-title">
          <header className="home-block-header">
            <span className="home-block-eyebrow">Ecossistema do Portal</span>
            <h2 id="ecossistema-title">Ferramentas integradas de documentação</h2>
            <p>
              O portal reúne guias práticos, visualização de tokens, sandbox interativo de props e
              especificação da API TypeScript em um único ambiente.
            </p>
          </header>

          <div className="home-ecosystem-grid">
            <a
              className="home-eco-card"
              href="/instalacao"
              onClick={e => onSpaLinkClick(e, '/instalacao')}
            >
              <div>
                <strong>Instalação &amp; Setup</strong>
                <p>
                  Passo a passo para instalar o pacote, importar estilos e validar o tema na
                  aplicação.
                </p>
              </div>
              <span className="home-eco-cta">Abrir guia →</span>
            </a>

            <a className="home-eco-card" href="/tema" onClick={e => onSpaLinkClick(e, '/tema')}>
              <div>
                <strong>Tema &amp; Tokens</strong>
                <p>
                  Paleta completa, 4 superfícies, tipografia Inter/JetBrains Mono e escala de
                  espaçamento.
                </p>
              </div>
              <span className="home-eco-cta">Inspecionar tokens →</span>
            </a>

            <a className="home-eco-card" href="/storybook/index.html">
              <div>
                <strong>Storybook Interativo</strong>
                <p>
                  Teste props, estados e variações dos 29 componentes em tempo real com autodocs.
                </p>
              </div>
              <span className="home-eco-cta">Abrir Storybook ↗</span>
            </a>

            <a className="home-eco-card" href="/api/index.html">
              <div>
                <strong>API TypeScript (TypeDoc)</strong>
                <p>
                  Consulte todas as interfaces, uniões discriminadas e assinaturas exportadas em
                  /react.
                </p>
              </div>
              <span className="home-eco-cta">Consultar API ↗</span>
            </a>
          </div>
        </section>
      </div>
    </DocsShell>
  )
}

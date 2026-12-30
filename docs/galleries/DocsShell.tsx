import {
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import { QuickSearchModal } from './QuickSearchModal.js'
import { isInternalSpaHref, navigate } from './router.js'

export type DocsPageId = 'index' | 'instalacao' | 'uso' | 'tema' | 'componentes' | 'changelog'

export type DocsComponentCategoryId =
  'inputs' | 'data-display' | 'surfaces' | 'navigation' | 'layout' | 'utils'

export type DocsTocItem = {
  id: string
  title: string
}

export type DocsPagerLink = {
  href: string
  label: string
}

export type DocsNavSection = {
  heading: string
  items: Array<{
    id?: DocsPageId
    href: string
    label: string
    count?: number
  }>
}

export type DocsComponentCategoryGroup = {
  id: DocsComponentCategoryId
  shortLabel: string
  title: string
  components: Array<{
    name: string
    slug: string
  }>
}

export const DOCS_COMPONENT_CATEGORIES: DocsComponentCategoryGroup[] = [
  {
    id: 'inputs',
    shortLabel: 'Inputs',
    title: 'Inputs (Ações)',
    components: [
      { name: 'Button', slug: 'button' },
      { name: 'IconButton', slug: 'iconbutton' },
      { name: 'ActionGroup', slug: 'actiongroup' },
    ],
  },
  {
    id: 'data-display',
    shortLabel: 'Data Display',
    title: 'Data Display (Exibição)',
    components: [
      { name: 'Typography', slug: 'typography' },
      { name: 'Eyebrow', slug: 'eyebrow' },
      { name: 'Badge', slug: 'badge' },
      { name: 'Icon', slug: 'icon' },
      { name: 'BrandLogo', slug: 'brandlogo' },
      { name: 'BrandLockup', slug: 'brandlockup' },
      { name: 'BulletList', slug: 'bulletlist' },
      { name: 'PrincipleMark', slug: 'principlemark' },
      { name: 'ContactItem', slug: 'contactitem' },
      { name: 'Divider', slug: 'divider' },
      { name: 'DotSeparator', slug: 'dotseparator' },
    ],
  },
  {
    id: 'surfaces',
    shortLabel: 'Surfaces',
    title: 'Surfaces (Superfícies)',
    components: [
      { name: 'PillarCard', slug: 'pillarcard' },
      { name: 'SectionHeader', slug: 'sectionheader' },
      { name: 'HeroSection', slug: 'herosection' },
      { name: 'PillarGrid', slug: 'pillargrid' },
      { name: 'TimelineStep', slug: 'timelinestep' },
      { name: 'TimelineSection', slug: 'timelinesection' },
      { name: 'ContactSection', slug: 'contactsection' },
    ],
  },
  {
    id: 'navigation',
    shortLabel: 'Navigation',
    title: 'Navigation (Navegação)',
    components: [
      { name: 'Link', slug: 'link' },
      { name: 'SkipLink', slug: 'skiplink' },
      { name: 'SiteHeader', slug: 'siteheader' },
      { name: 'SiteFooter', slug: 'sitefooter' },
    ],
  },
  {
    id: 'layout',
    shortLabel: 'Layout',
    title: 'Layout',
    components: [
      { name: 'PageShell', slug: 'pageshell' },
      { name: 'Section', slug: 'section' },
      { name: 'StepTrack', slug: 'steptrack' },
    ],
  },
  {
    id: 'utils',
    shortLabel: 'Utils',
    title: 'Utils (Utilitários)',
    components: [{ name: 'VisuallyHidden', slug: 'visuallyhidden' }],
  },
]

const TOTAL_COMPONENTS = DOCS_COMPONENT_CATEGORIES.reduce(
  (acc, cat) => acc + cat.components.length,
  0,
)

export const DOCS_NAV_START_SECTIONS: DocsNavSection[] = [
  {
    heading: 'Primeiros passos',
    items: [
      { id: 'index', href: '/', label: 'Visão geral' },
      { id: 'instalacao', href: '/instalacao', label: 'Instalação' },
      { id: 'uso', href: '/uso', label: 'Guia de uso' },
    ],
  },
  {
    heading: 'Customização',
    items: [
      { id: 'tema', href: '/tema', label: 'Tema & Tokens' },
      { href: '/tema#superficies', label: 'Superfícies (Tones)' },
      { href: '/tema#paleta', label: 'Paleta de cores' },
      { href: '/tema#tipografia', label: 'Tipografia & Escala' },
    ],
  },
]

export const DOCS_NAV_END_SECTIONS: DocsNavSection[] = [
  {
    heading: 'Governança & Playground',
    items: [
      { id: 'changelog', href: '/changelog', label: 'Changelog & Releases' },
      { href: '/storybook/index.html', label: 'Storybook Interativo' },
      { href: '/api/index.html', label: 'API TypeScript (TypeDoc)' },
    ],
  },
]

export type DocsShellProps = {
  activePage: DocsPageId
  activeComponentSlug?: string | null
  onSelectComponent?: (slug: string | null) => void
  breadcrumbParent?: DocsPagerLink
  breadcrumbCurrent: string
  version?: string
  toc?: DocsTocItem[]
  prev?: DocsPagerLink
  next?: DocsPagerLink
  children?: ReactNode
}

function isPlainLeftClick(e: MouseEvent<HTMLAnchorElement>): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
}

function SidebarMenu({
  activePage,
  activeComponentSlug,
  onLinkClick,
}: {
  activePage: DocsPageId
  activeComponentSlug?: string | null
  onLinkClick: (e: MouseEvent<HTMLAnchorElement>, href: string) => void
}): ReactElement {
  return (
    <>
      {DOCS_NAV_START_SECTIONS.map(section => (
        <div className="docs-nav-group" key={section.heading}>
          <span className="docs-nav-heading">{section.heading}</span>
          <ul className="docs-nav-list">
            {section.items.map(item => (
              <li key={item.href + item.label}>
                <a
                  href={item.href}
                  aria-current={item.id === activePage ? 'page' : undefined}
                  onClick={e => onLinkClick(e, item.href)}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined ? (
                    <span className="docs-nav-count">{item.count}</span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="docs-nav-group">
        <span className="docs-nav-heading">Componentes</span>
        <ul className="docs-nav-list">
          <li>
            <a
              href="/componentes"
              aria-current={
                activePage === 'componentes' && !activeComponentSlug ? 'page' : undefined
              }
              onClick={e => onLinkClick(e, '/componentes')}
            >
              <span>Todos os componentes</span>
              <span className="docs-nav-count">{TOTAL_COMPONENTS}</span>
            </a>
          </li>
        </ul>

        <div className="docs-nav-categories">
          {DOCS_COMPONENT_CATEGORIES.map(group => (
            <details className="docs-nav-category" key={group.id} open>
              <summary className="docs-nav-category-summary">
                <span>{group.shortLabel}</span>
                <span className="docs-nav-count">{group.components.length}</span>
              </summary>
              <ul className="docs-nav-sublist">
                {group.components.map(comp => {
                  const href = `/componentes/${comp.slug}`
                  const isCurrent =
                    activePage === 'componentes' && activeComponentSlug === comp.slug
                  return (
                    <li key={comp.slug}>
                      <a
                        href={href}
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={e => onLinkClick(e, href)}
                      >
                        {comp.name}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </details>
          ))}
        </div>
      </div>

      {DOCS_NAV_END_SECTIONS.map(section => (
        <div className="docs-nav-group" key={section.heading}>
          <span className="docs-nav-heading">{section.heading}</span>
          <ul className="docs-nav-list">
            {section.items.map(item => (
              <li key={item.href + item.label}>
                <a
                  href={item.href}
                  aria-current={item.id === activePage ? 'page' : undefined}
                  onClick={e => onLinkClick(e, item.href)}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined ? (
                    <span className="docs-nav-count">{item.count}</span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  )
}

export function DocsShell({
  activePage,
  activeComponentSlug = null,
  onSelectComponent: _onSelectComponent,
  breadcrumbParent,
  breadcrumbCurrent,
  version = '{{version}}',
  toc = [],
  prev,
  next,
  children,
}: DocsShellProps): ReactElement {
  const hasToc = toc.length > 0
  const [searchOpen, setSearchOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    function onGlobalKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(prevOpen => !prevOpen)
      }
    }
    window.addEventListener('keydown', onGlobalKeyDown)
    return () => window.removeEventListener('keydown', onGlobalKeyDown)
  }, [])

  function handleCloseSearch() {
    setSearchOpen(false)
    requestAnimationFrame(() => {
      triggerRef.current?.focus()
    })
  }

  function handleNavHrefClick(e: MouseEvent<HTMLAnchorElement>, href: string) {
    if (!isPlainLeftClick(e) || !isInternalSpaHref(href)) return
    e.preventDefault()
    navigate(href)
    const drawer = e.currentTarget.closest('details.docs-mobile-drawer')
    if (drawer instanceof HTMLDetailsElement) {
      drawer.open = false
    }
  }

  return (
    <>
      <a className="af-skip-link" href="#main">
        Pular para o conteúdo principal
      </a>
      <header className="docs-topbar">
        <div className="wrap docs-topbar-inner">
          <div className="docs-brand-group">
            <a className="docs-brand" href="/" onClick={e => handleNavHrefClick(e, '/')}>
              <img width={28} height={32} src="/auronforge-symbol-color.svg" alt="" />
              <span>AuronForge</span>
            </a>
            <span className="docs-version">v{version}</span>
            {activePage !== 'index' ? (
              <a className="docs-back-pill" href="/" onClick={e => handleNavHrefClick(e, '/')}>
                ← Voltar ao início
              </a>
            ) : null}
          </div>

          <div className="docs-topbar-actions">
            <button
              ref={triggerRef}
              type="button"
              className="docs-search-trigger"
              aria-label="Abrir busca rápida (Ctrl+K)"
              aria-keyshortcuts="Control+K Meta+K"
              onClick={() => setSearchOpen(true)}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <span className="docs-search-trigger-label">Buscar...</span>
              <kbd className="docs-search-trigger-kbd">Ctrl K</kbd>
            </button>

            <nav className="docs-topnav" aria-label="Navegação do portal">
              <a
                href="/"
                aria-current={activePage === 'index' ? 'page' : undefined}
                onClick={e => handleNavHrefClick(e, '/')}
              >
                Início
              </a>
              <a
                href="/instalacao"
                aria-current={activePage === 'instalacao' ? 'page' : undefined}
                onClick={e => handleNavHrefClick(e, '/instalacao')}
              >
                Instalação
              </a>
              <a
                href="/uso"
                aria-current={activePage === 'uso' ? 'page' : undefined}
                onClick={e => handleNavHrefClick(e, '/uso')}
              >
                Guia de uso
              </a>
              <a
                href="/tema"
                aria-current={activePage === 'tema' ? 'page' : undefined}
                onClick={e => handleNavHrefClick(e, '/tema')}
              >
                Tema
              </a>
              <a
                href="/componentes"
                aria-current={activePage === 'componentes' ? 'page' : undefined}
                onClick={e => handleNavHrefClick(e, '/componentes')}
              >
                Componentes
              </a>
              <a
                href="/changelog"
                aria-current={activePage === 'changelog' ? 'page' : undefined}
                onClick={e => handleNavHrefClick(e, '/changelog')}
              >
                Changelog
              </a>
              <a className="docs-ext-link" href="/storybook/index.html">
                Storybook
              </a>
              <a className="docs-ext-link" href="/api/index.html">
                API
              </a>
            </nav>
          </div>
        </div>
      </header>

      <QuickSearchModal open={searchOpen} onClose={handleCloseSearch} />

      <div className="docs-surface" data-tone="light">
        <div className="wrap docs-shell" data-no-toc={hasToc ? undefined : 'true'}>
          <aside className="docs-sidebar" aria-label="Menu de documentação">
            <SidebarMenu
              activePage={activePage}
              activeComponentSlug={activeComponentSlug}
              onLinkClick={handleNavHrefClick}
            />
          </aside>

          <details className="docs-mobile-drawer">
            <summary>Menu de documentação · {breadcrumbCurrent}</summary>
            <div className="docs-mobile-drawer-body">
              <SidebarMenu
                activePage={activePage}
                activeComponentSlug={activeComponentSlug}
                onLinkClick={handleNavHrefClick}
              />
            </div>
          </details>

          <main id="main" className="docs-main" tabIndex={-1}>
            <nav className="docs-breadcrumb" aria-label="Trilha de navegação">
              <a href="/" onClick={e => handleNavHrefClick(e, '/')}>
                ← Início
              </a>
              {breadcrumbParent ? (
                <>
                  <span aria-hidden="true">/</span>
                  <a
                    href={breadcrumbParent.href}
                    onClick={e => handleNavHrefClick(e, breadcrumbParent.href)}
                  >
                    {breadcrumbParent.label}
                  </a>
                </>
              ) : null}
              <span aria-hidden="true">/</span>
              <span>{breadcrumbCurrent}</span>
            </nav>

            {children}

            {prev || next ? (
              <nav className="docs-pager" aria-label="Paginação da documentação">
                {prev ? (
                  <a
                    href={prev.href}
                    data-dir="prev"
                    onClick={e => handleNavHrefClick(e, prev.href)}
                  >
                    <small>← Anterior</small>
                    <strong>{prev.label}</strong>
                  </a>
                ) : (
                  <span />
                )}
                {next ? (
                  <a
                    href={next.href}
                    data-dir="next"
                    onClick={e => handleNavHrefClick(e, next.href)}
                  >
                    <small>Próxima →</small>
                    <strong>{next.label}</strong>
                  </a>
                ) : null}
              </nav>
            ) : null}
          </main>

          {hasToc ? (
            <aside className="docs-toc" aria-label="Nesta página">
              <span className="docs-toc-title">Nesta página</span>
              {toc.map(item => (
                <a key={item.id} href={`#${item.id}`}>
                  {item.title}
                </a>
              ))}
            </aside>
          ) : null}
        </div>
      </div>

      <footer className="docs-footer" data-tone="dark">
        <div className="wrap docs-footer-inner">
          <span>AuronForge Design System · v{version}</span>
          <nav className="docs-footer-links" aria-label="Links do rodapé">
            <a href="/" onClick={e => handleNavHrefClick(e, '/')}>
              Início
            </a>
            <a href="/instalacao" onClick={e => handleNavHrefClick(e, '/instalacao')}>
              Instalação
            </a>
            <a href="/uso" onClick={e => handleNavHrefClick(e, '/uso')}>
              Guia de uso
            </a>
            <a href="/tema" onClick={e => handleNavHrefClick(e, '/tema')}>
              Tema & Tokens
            </a>
            <a href="/componentes" onClick={e => handleNavHrefClick(e, '/componentes')}>
              Componentes
            </a>
            <a href="/changelog" onClick={e => handleNavHrefClick(e, '/changelog')}>
              Changelog
            </a>
            <a href="/storybook/index.html">Storybook</a>
            <a href="/api/index.html">API TypeDoc</a>
          </nav>
        </div>
      </footer>
    </>
  )
}

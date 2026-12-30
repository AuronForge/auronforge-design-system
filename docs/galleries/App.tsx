import type { ReactElement } from 'react'
import changelogMd from '../../CHANGELOG.md?raw'
import pkg from '../../package.json'
import { Badge } from '../../src/react.js'
import instalacaoMd from '../instalacao.md?raw'
import usoMd from '../uso.md?raw'
import { Gallery as ComponentesPage } from './componentes.js'
import { HomePage } from './HomePage.js'
import { MarkdownGuidePage } from './MarkdownGuidePage.js'
import { useRoute } from './router.js'
import { Gallery as TemaPage } from './tema.js'

export function App(): ReactElement {
  const { path } = useRoute()
  const version = pkg.version

  if (path === '/instalacao') {
    return (
      <MarkdownGuidePage
        activePage="instalacao"
        breadcrumbCurrent="Instalação"
        markdown={instalacaoMd}
        version={version}
        prev={{ href: '/', label: 'Visão geral' }}
        next={{ href: '/uso', label: 'Guia de uso' }}
      />
    )
  }

  if (path === '/uso') {
    return (
      <MarkdownGuidePage
        activePage="uso"
        breadcrumbCurrent="Guia de uso"
        markdown={usoMd}
        version={version}
        prev={{ href: '/instalacao', label: 'Instalação' }}
        next={{ href: '/tema', label: 'Tema & Tokens' }}
      />
    )
  }

  if (path === '/tema') {
    return <TemaPage version={version} />
  }

  if (path === '/componentes') {
    return <ComponentesPage version={version} />
  }

  const compMatch = /^\/componentes\/([^/]+)$/i.exec(path)
  if (compMatch) {
    return <ComponentesPage slug={decodeURIComponent(compMatch[1])} version={version} />
  }

  if (path === '/changelog') {
    return (
      <MarkdownGuidePage
        activePage="changelog"
        breadcrumbCurrent="Changelog"
        markdown={changelogMd}
        version={version}
        headerExtra={
          <div className="docs-changelog-banner">
            <Badge tone="petrol" font="mono">
              Release atual · v{version}
            </Badge>
            <Badge tone="light" font="mono">
              Keep a Changelog 1.1
            </Badge>
            <Badge tone="ice" font="mono">
              Conventional Commits
            </Badge>
          </div>
        }
        prev={{ href: '/componentes', label: 'Componentes (29)' }}
        next={{ href: '/storybook/index.html', label: 'Playground Storybook' }}
      />
    )
  }

  return <HomePage version={version} />
}

import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { isInternalSpaHref, normalizePath } from '../docs/galleries/router.ts'
import { filterSearchItems, SEARCH_ITEMS } from '../docs/galleries/searchIndex.ts'

describe('portal SPA hygiene, quick search & changelog', () => {
  it('mantém apenas index.html em docs/ sem arquivos HTML legados da antiga MPA', () => {
    const htmlFiles = readdirSync(new URL('../docs', import.meta.url)).filter(name =>
      name.endsWith('.html'),
    )
    assert.deepEqual(htmlFiles, ['index.html'])
  })

  it('usa rotas limpas da SPA nos guias Markdown internos', () => {
    for (const file of ['instalacao.md', 'uso.md']) {
      const content = readFileSync(new URL(`../docs/${file}`, import.meta.url), 'utf8')
      const links = [...content.matchAll(/\]\(([^)]+)\)/g)].map(match => match[1])
      assert.ok(links.length > 0, `${file} deve conter links de navegação`)

      for (const href of links) {
        if (href.startsWith('/storybook/') || href.startsWith('/api/')) continue
        assert.ok(!href.includes('.html'), `Link legado .html detectado em ${file}: "${href}"`)
        assert.ok(
          href.startsWith('/'),
          `Link interno deve usar rota absoluta da SPA em ${file}: "${href}"`,
        )
      }
    }
  })

  it('expõe CHANGELOG.md padronizado e indexado na busca rápida (Ctrl+K)', () => {
    const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8')
    expect(changelog).toContain('# Changelog')
    expect(changelog).toMatch(/## \[v\d+\.\d+\.\d+\] - \d{4}-\d{2}-\d{2}/)

    const changelogHits = filterSearchItems('changelog')
    expect(changelogHits.some(item => item.href === '/changelog')).toBe(true)
  })

  it('indexa todos os 29 componentes, tokens W3C DTCG e rotas da SPA', () => {
    const componentItems = SEARCH_ITEMS.filter(item => item.group === 'Componentes')
    expect(componentItems).toHaveLength(29)

    const buttonHits = filterSearchItems('Button')
    expect(buttonHits[0]?.href).toBe('/componentes/button')

    const tokenHits = filterSearchItems('--af-color-gold')
    expect(tokenHits[0]?.href).toBe('/tema#paleta')
    expect(tokenHits[0]?.swatchHex).toBe('#ffc400')

    const defaultFeatured = filterSearchItems('')
    expect(defaultFeatured.length).toBeGreaterThan(5)
  })

  it('normaliza rotas e diferencia links internos da SPA de rotas externas/estáticas', () => {
    expect(normalizePath('')).toBe('/')
    expect(normalizePath('/componentes/button/')).toBe('/componentes/button')
    expect(isInternalSpaHref('/changelog')).toBe(true)
    expect(isInternalSpaHref('/componentes#inputs')).toBe(true)
    expect(isInternalSpaHref('/storybook/index.html')).toBe(false)
    expect(isInternalSpaHref('/api/index.html')).toBe(false)
    expect(isInternalSpaHref('https://auronforge.com')).toBe(false)
    expect(isInternalSpaHref('#paleta')).toBe(false)
  })
})

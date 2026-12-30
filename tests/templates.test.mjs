import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { test } from 'vitest'
import { PageShell, Section } from '@auronforge/design-system/react'

test('PageShell keeps the skip link first and connects it to the focusable main', () => {
  const html = renderToStaticMarkup(
    h(
      PageShell,
      {
        mainId: 'conteúdo',
        skipLinkLabel: 'Ir para o conteúdo',
        tone: 'petrol',
        header: h('header', null, 'Cabeçalho'),
        footer: h('footer', null, 'Rodapé'),
        className: 'shell-custom',
      },
      'Conteúdo',
    ),
  )
  assert.match(html, /data-af-theme="" data-tone="petrol"/)
  assert.match(
    html,
    /class="af-page-shell shell-custom"><a href="#conte%C3%BAdo" class="af-skip-link">Ir para o conteúdo<\/a><header>Cabeçalho<\/header><main id="conteúdo" tabindex="-1" class="af-page-main">Conteúdo<\/main><footer>Rodapé<\/footer>/,
  )
  const defaults = renderToStaticMarkup(h(PageShell, null, 'Conteúdo'))
  assert.match(defaults, /href="#main"/)
  assert.match(defaults, /id="main" tabindex="-1"/)
})

test('Section preserves native attributes and lets the surface inherit by default', () => {
  const html = renderToStaticMarkup(
    h(
      Section,
      {
        id: 'servicos',
        'aria-labelledby': 'titulo',
        className: 'custom',
        tone: 'light',
      },
      h('h2', { id: 'titulo' }, 'Serviços'),
    ),
  )
  assert.match(
    html,
    /<section id="servicos" aria-labelledby="titulo" data-tone="light" class="af-section custom"><div class="af-section-inner"><h2 id="titulo">Serviços<\/h2><\/div><\/section>/,
  )
  assert.doesNotMatch(renderToStaticMarkup(h(Section)), /data-tone/)
})

test('The template preview combines a single page shell with all four surfaces', () => {
  const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8')
  const bundle = readFileSync(new URL('../site/assets/index.js', import.meta.url), 'utf8')
  assert.match(html, /id="root"/)
  for (const tone of ['dark', 'light', 'petrol', 'ice']) {
    assert.ok(bundle.includes(tone), tone)
  }
})

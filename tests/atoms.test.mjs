import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { test } from 'vitest'
import * as atoms from '@auronforge/design-system/react'

const render = (name, props) => renderToStaticMarkup(h(atoms[name], props))

test('A galeria inclui os 15 átomos do pacote', () => {
  const bundle = readFileSync(new URL('../site/assets/index.js', import.meta.url), 'utf8')
  const names = [
    'Badge',
    'BrandLogo',
    'BulletList',
    'Button',
    'Divider',
    'DotSeparator',
    'Eyebrow',
    'Icon',
    'IconButton',
    'Link',
    'PrincipleMark',
    'SkipLink',
    'StepTrack',
    'Typography',
    'VisuallyHidden',
  ]
  for (const name of names) {
    const className = render(name, {}).match(/class="([^"]+)"/)?.[1]
    assert.ok(bundle.includes(className), name)
  }
})

test('Botões e links preservam semântica, classes customizadas e estados', () => {
  const busy = render('Button', { loading: true, variant: 'action', size: 'sm', className: 'cta' })
  assert.match(busy, /class="af-button cta"/)
  assert.match(busy, /disabled=""/)
  assert.match(busy, /aria-busy="true"/)
  assert.match(render('Button', { disabled: true }), /disabled=""/)
  assert.match(
    render('Button', { href: '/', className: 'nav-cta' }),
    /^<a [^>]*class="af-button nav-cta"/,
  )

  const link = render('Link', { href: '/', target: '_blank', rel: 'opener nofollow' })
  assert.match(link, /rel="noopener nofollow"/)
  assert.match(link, /af-visually-hidden.*abre em nova aba/)

  const linkNoRelWithAria = render('Link', {
    href: 'https://example.com',
    target: '_blank',
    'aria-label': 'Portal externo',
    variant: 'nav',
    className: 'ext',
  })
  assert.match(linkNoRelWithAria, /rel="noopener"/)
  assert.match(linkNoRelWithAria, /aria-label="Portal externo \(abre em nova aba\)"/)
  assert.doesNotMatch(linkNoRelWithAria, /af-visually-hidden/)

  const internalLink = render('Link', { href: '/tema', rel: 'prefetch' })
  assert.match(internalLink, /rel="prefetch"/)

  const button = render('IconButton', { label: 'Menu', children: h(atoms.Icon) })
  assert.match(button, /type="button"/)
  assert.match(button, /aria-label="Menu"/)
  assert.match(button, /aria-hidden="true"/)

  const ariaIconBtn = render('IconButton', {
    'aria-label': 'Fechar',
    size: 'sm',
    variant: 'ghost',
    className: 'close',
    children: h(atoms.Icon, { label: 'Ícone fechar', size: 'sm', className: 'ic' }),
  })
  assert.match(ariaIconBtn, /aria-label="Fechar"/)
  assert.match(ariaIconBtn, /role="img" aria-label="Ícone fechar"/)

  const labelledByBtn = render('IconButton', {
    'aria-labelledby': 'titulo-menu',
    children: h(atoms.Icon),
  })
  assert.match(labelledByBtn, /aria-labelledby="titulo-menu"/)
})

test('Texto, marca e listas respeitam todas as variantes e fallbacks', () => {
  assert.match(render('Typography', { variant: 'display' }), /^<h1 /)
  assert.match(
    render('Typography', { as: 'span', variant: 'caption', className: 'meta' }),
    /^<span class="af-type meta"/,
  )
  assert.match(
    render('Eyebrow', { as: 'span', variant: 'hero', font: 'mono', className: 'ey' }),
    /^<span .*data-variant="hero" data-font="mono"/,
  )
  assert.match(
    render('Badge', { font: 'mono', tone: 'dark', className: 'bdg' }),
    /data-badge-tone="dark" data-font="mono"/,
  )
  assert.match(
    render('BrandLogo', { slot: 'hero', elevated: true, src: 'brand.svg', className: 'logo' }),
    /data-slot="hero" data-elevated="true"><img src="brand.svg" alt="AuronForge"/,
  )
  assert.match(
    render('BrandLogo', { children: h('svg', { 'aria-label': 'Logo inline' }) }),
    /<svg aria-label="Logo inline"><\/svg>/,
  )
  assert.match(
    render('BulletList', { items: ['A', 'B'], marker: 'check', tone: 'gold', className: 'list' }),
    /data-marker="check" data-bullet-tone="gold"><li>A<\/li><li>B<\/li>/,
  )
  assert.match(
    render('BulletList', { children: h('li', null, 'Item manual') }),
    /<li>Item manual<\/li>/,
  )
  assert.doesNotMatch(render('PrincipleMark', { title: 'A' }), /mark-desc/)
  assert.match(
    render('PrincipleMark', { as: 'article', title: 'A', description: 0, className: 'pm' }),
    /^<article class="af-principle-mark pm">.*mark-desc">0</,
  )
})

test('Separadores decorativos e atalhos acessíveis', () => {
  assert.match(
    render('StepTrack', { last: true, className: 'st' }),
    /aria-hidden="true".*data-last="true"/,
  )
  assert.doesNotMatch(render('StepTrack', { last: false }), /data-last/)
  assert.match(
    render('DotSeparator', { className: 'dot' }),
    /aria-hidden="true" class="af-dot-separator dot"/,
  )
  assert.match(render('Divider', { className: 'div' }), /^<hr class="af-divider div"/)
  assert.match(render('SkipLink'), /href="#main".*Pular para o conteúdo principal/)
  assert.match(
    render('SkipLink', { href: '#conteudo', className: 'sk' }, 'Pular'),
    /href="#conteudo" class="af-skip-link sk">Pular/,
  )
  assert.match(
    render('VisuallyHidden', { as: 'div', className: 'vh', children: 'Ajuda' }),
    /^<div class="af-visually-hidden vh">Ajuda/,
  )
})

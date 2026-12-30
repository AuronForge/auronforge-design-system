import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement as h, Fragment } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { test } from 'vitest'
import {
  ContactSection,
  HeroSection,
  PillarGrid,
  SiteFooter,
  SiteHeader,
  TimelineSection,
} from '@auronforge/design-system/react'

test('a galeria de organismos apresenta quatro superfícies e os seis organismos', () => {
  const bundle = readFileSync(new URL('../site/assets/index.js', import.meta.url), 'utf8')
  for (const tone of ['dark', 'light', 'petrol', 'ice']) assert.ok(bundle.includes(tone))
  for (const cls of [
    'af-site-header',
    'af-hero-section',
    'af-pillar-grid',
    'af-timeline-section',
    'af-contact-section',
    'af-site-footer',
  ]) {
    assert.ok(bundle.includes(cls), cls)
  }
})

test('SiteHeader renders an accessible navigation landmark and optional sticky state', () => {
  const logo = { children: h('svg', { role: 'img', 'aria-label': 'Marca' }) }
  const html = renderToStaticMarkup(
    h(SiteHeader, {
      logo,
      sticky: true,
      nav: h('a', { href: '/docs' }, 'Docs'),
      actions: h('button', null, 'Entrar'),
      className: 'top-hdr',
    }),
  )
  assert.match(html, /data-sticky="true"/)
  assert.match(html, /<nav class="af-site-header-nav" aria-label="Navegação principal">/)
  assert.match(html, /af-site-header-actions/)

  const minimal = renderToStaticMarkup(h(SiteHeader, { logo }))
  assert.doesNotMatch(minimal, /data-sticky|<nav|af-site-header-actions/)
})

test('HeroSection provides an h1 by default and composes optional actions and media', () => {
  const html = renderToStaticMarkup(
    h(HeroSection, {
      title: 'Título principal',
      eyebrow: 'Produto',
      description: 'Descrição',
      actions: h('a', { href: '/start' }, 'Começar'),
      media: h('img', { src: 'hero.webp', alt: 'Produto' }),
      className: 'hero-custom',
    }),
  )
  assert.match(html, /<h1[^>]*>Título principal/)
  assert.match(html, /class="af-action-group af-hero-actions"/)
  assert.match(html, /class="af-hero-media"><img/)

  const minimal = renderToStaticMarkup(h(HeroSection, { title: 'Simples' }))
  assert.doesNotMatch(minimal, /af-hero-actions|af-hero-media/)
})

test('PillarGrid maps cards into a semantic list with or without section header', () => {
  const html = renderToStaticMarkup(
    h(PillarGrid, {
      title: 'Pilares',
      columns: 4,
      items: [{ id: 'engineering', title: 'Engenharia' }, { title: 'Produto' }],
      className: 'grid-4',
    }),
  )
  assert.match(html, /data-columns="4"/)
  assert.match(
    html,
    /<ul class="af-pillar-grid-items" role="list"><li id="engineering" class="af-pillar-card">/,
  )
  assert.equal((html.match(/class="af-pillar-card"/g) ?? []).length, 2)

  const headless = renderToStaticMarkup(h(PillarGrid, { items: [{ title: 'Único' }] }))
  assert.doesNotMatch(headless, /af-section-header/)
})

test('TimelineSection numbers steps and marks only the final item as last by default', () => {
  const html = renderToStaticMarkup(
    h(TimelineSection, {
      title: 'Etapas',
      steps: [
        { id: 'step-1', title: 'Um', stepNumber: 1, last: false },
        { title: 'Dois', stepNumber: 2 },
      ],
      className: 'tl-sec',
    }),
  )
  assert.equal((html.match(/data-last="true"/g) ?? []).length, 1)
  assert.equal((html.match(/Etapa 0[12]/g) ?? []).length, 2)
})

test('ContactSection composes contact items as list items', () => {
  const html = renderToStaticMarkup(
    h(ContactSection, {
      title: 'Contato',
      items: [
        { id: 'email', href: 'mailto:oi@example.com', label: 'E-mail' },
        { href: 'https://auronforge.com', label: 'Site' },
      ],
      className: 'ctc-sec',
    }),
  )
  assert.match(html, /<ul class="af-contact-section-items" role="list"><li><a/)
  assert.match(html, /oi@example\.com/)
})

test('SiteFooter keeps navigation named and allows custom footer content and logo', () => {
  const html = renderToStaticMarkup(
    h(SiteFooter, {
      logo: { src: 'brand.svg', alt: 'AuronForge' },
      nav: h(Fragment, null, h('a', { href: '/privacy' }, 'Privacidade')),
      copyright: '© 2026',
      children: h('p', null, 'Feito no Brasil'),
      className: 'ftr',
    }),
  )
  assert.match(html, /af-brand-lockup/)
  assert.match(html, /aria-label="Navegação do rodapé"/)
  assert.match(html, /Feito no Brasil/)
  assert.match(html, /af-site-footer-copyright/)

  const minimal = renderToStaticMarkup(h(SiteFooter, {}))
  assert.doesNotMatch(minimal, /af-brand-lockup|af-site-footer-nav|af-site-footer-copyright/)
})

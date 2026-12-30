import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { test } from 'vitest'
import {
  ActionGroup,
  BrandLockup,
  Button,
  ContactItem,
  PillarCard,
  SectionHeader,
  TimelineStep,
} from '@auronforge/design-system/react'

test('A galeria de moléculas inclui os 6 componentes nas quatro superfícies', () => {
  const bundle = readFileSync(new URL('../site/assets/index.js', import.meta.url), 'utf8')
  for (const cls of [
    'af-brand-lockup',
    'af-action-group',
    'af-section-header',
    'af-contact-item',
    'af-timeline-step',
    'af-pillar-card',
  ]) {
    assert.ok(bundle.includes(cls), cls)
  }
  for (const tone of ['dark', 'light', 'petrol', 'ice']) {
    assert.ok(bundle.includes(tone), tone)
  }
})

test('BrandLockup supports a logo alone or a linked logo with a badge', () => {
  const logo = { src: 'logo.svg', alt: 'AuronForge', slot: 'footer' }
  const plain = renderToStaticMarkup(h(BrandLockup, { logo }))
  assert.match(plain, /<img src="logo.svg" alt="AuronForge"/)
  assert.match(plain, /data-slot="footer"/)
  assert.doesNotMatch(plain, /<a |af-badge/)
  const linked = renderToStaticMarkup(
    h(BrandLockup, { logo, href: '/', badge: 'AI Hub', className: 'hdr-lockup' }),
  )
  assert.match(linked, /<a [^>]*href="\/"[^>]*>/)
  assert.match(linked, /data-font="mono">AI Hub/)
})

test('ActionGroup preserves order and native button and link semantics', () => {
  const html = renderToStaticMarkup(
    h(
      ActionGroup,
      { role: 'group', 'aria-label': 'Ferramentas', className: 'toolbar' },
      h(Button, { href: '/docs' }, 'Ver documentação'),
      h(Button, { disabled: true, variant: 'outline' }, 'Configurar'),
    ),
  )
  assert.match(html, /role="group" aria-label="Ferramentas" class="af-action-group toolbar"/)
  assert.match(
    html,
    /<a [^>]*href="\/docs"[^>]*>Ver documentação<\/a><button [^>]*disabled=""[^>]*>Configurar/,
  )
})

test('SectionHeader keeps the heading hierarchy and exposes split content', () => {
  const html = renderToStaticMarkup(
    h(SectionHeader, {
      title: 'Documentação',
      headingAs: 'h3',
      headingId: 'docs',
      eyebrow: 'Recursos',
      description: 'Guia de uso',
      aside: 'Leia também',
      layout: 'split',
      className: 'sec-hdr',
    }),
  )
  assert.match(html, /data-layout="split"/)
  assert.match(html, /<h3 id="docs"[^>]*data-variant="h2">Documentação/)
  assert.match(html, /af-eyebrow[^>]*>Recursos/)
  assert.match(html, /af-section-header-aside">Leia também/)
  assert.doesNotMatch(
    renderToStaticMarkup(h(SectionHeader, { title: 'Guia' })),
    /af-eyebrow|af-section-header-aside/,
  )
})

test('ContactItem inherits new-tab handling and supports mailto', () => {
  const card = renderToStaticMarkup(
    h(ContactItem, {
      href: '/perfil',
      target: '_blank',
      rel: 'noreferrer opener',
      label: 'Perfil',
      detail: 'Equipe',
      icon: h('svg'),
      className: 'ctc',
    }),
  )
  assert.match(card, /rel="noopener noreferrer"/)
  assert.match(card, /af-contact-arrow[^>]*aria-hidden="true"/)
  assert.match(card, /af-visually-hidden"> \(abre em nova aba\)/)
  const inline = renderToStaticMarkup(
    h(ContactItem, {
      href: 'mailto:contato@example.com',
      label: 'E-mail',
      variant: 'inline',
    }),
  )
  assert.match(inline, /href="mailto:contato@example.com"/)
  assert.doesNotMatch(inline, /af-contact-arrow|af-visually-hidden/)
})

test('TimelineStep marks the last track and renders optional metadata', () => {
  const html = renderToStaticMarkup(
    h(
      'ol',
      null,
      h(TimelineStep, { title: 'Planejar' }),
      h(TimelineStep, {
        title: 'Entregar',
        stepNumber: 2,
        subtitle: 'Implantação',
        description: 'Publicar',
        last: true,
        className: 'final-step',
      }),
    ),
  )
  assert.equal((html.match(/<li /g) ?? []).length, 2)
  assert.match(html, /aria-hidden="true" class="af-step-track" data-last="true"/)
  assert.equal((html.match(/Etapa 02/g) ?? []).length, 1)
  assert.match(html, />Implantação<\/p>/)
})

test('PillarCard supports boxed or unboxed icons, descriptions and optional bullets', () => {
  const html = renderToStaticMarkup(
    h(PillarCard, {
      as: 'li',
      title: 'Engenharia',
      description: 'Arquitetura sólida',
      headingAs: 'h4',
      icon: h('svg'),
      iconBox: true,
      items: ['Arquitetura'],
      className: 'card-item',
    }),
  )
  assert.match(html, /^<li class="af-pillar-card card-item">/)
  assert.match(html, /af-pillar-icon-box[^>]*aria-hidden="true"/)
  assert.match(html, /<h4[^>]*>Engenharia<\/h4>/)
  assert.match(html, /Arquitetura sólida/)
  assert.match(html, /<ul[^>]*class="af-bullet-list"[^>]*><li>Arquitetura<\/li>/)

  const unboxed = renderToStaticMarkup(
    h(PillarCard, { title: 'Design', icon: h('svg'), iconBox: false }),
  )
  assert.match(unboxed, /^<article class="af-pillar-card">/)
  assert.match(unboxed, /af-pillar-icon"/)
  assert.doesNotMatch(
    renderToStaticMarkup(h(PillarCard, { title: 'Recursos', items: [] })),
    /<ul|af-icon/,
  )
})

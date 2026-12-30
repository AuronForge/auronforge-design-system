import {
  ContactSection,
  HeroSection,
  PillarGrid,
  SiteFooter,
  SiteHeader,
  TimelineSection,
} from '@auronforge/design-system/react'
import { createElement } from 'react'

SiteHeader({ logo: { src: '/brand.svg', alt: 'AuronForge' }, nav: 'Links', sticky: true })
HeroSection({ title: 'Início', actions: createElement('a', { href: '/começar' }, 'Começar') })
PillarGrid({ items: [{ title: 'Produto', description: 'Experiência' }], columns: 3 })
TimelineSection({ title: 'Etapas', steps: [{ title: 'Entrega', stepNumber: 1 }] })
ContactSection({ title: 'Contato', items: [{ href: 'mailto:oi@example.com', label: 'E-mail' }] })
SiteFooter({
  logo: { children: createElement('svg', { role: 'img', 'aria-label': 'AuronForge' }) },
  copyright: '© 2026',
})

// @ts-expect-error O cabeçalho precisa de uma marca.
SiteHeader({ nav: 'Links' })
// @ts-expect-error O hero precisa de um título.
HeroSection({ eyebrow: 'Início' })
// @ts-expect-error O grid exige a lista de cards.
PillarGrid({ title: 'Pilares' })
// @ts-expect-error O timeline exige uma lista de etapas.
TimelineSection({ title: 'Etapas' })
// @ts-expect-error O contato exige uma lista de destinos.
ContactSection({ title: 'Contato' })
// @ts-expect-error A coluna aceita somente 2, 3 ou 4.
PillarGrid({ items: [], columns: 5 })

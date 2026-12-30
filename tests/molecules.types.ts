import {
  ActionGroup,
  BrandLockup,
  ContactItem,
  PillarCard,
  SectionHeader,
  TimelineStep,
} from '@auronforge/design-system/react'

ActionGroup({ role: 'group', 'aria-label': 'Ações' })
BrandLockup({ logo: { src: '/brand.svg', alt: 'AuronForge' }, href: '/', badge: 'AI Hub' })
ContactItem({ href: 'mailto:example@example.com', label: 'E-mail', variant: 'inline' })
PillarCard({ as: 'li', value: 2, title: 'Serviços', items: ['Arquitetura'] })
SectionHeader({ title: 'Recursos', headingAs: 'h3', layout: 'split', aside: 'Guia' })
TimelineStep({ title: 'Entrega', stepNumber: 4, last: true })

// @ts-expect-error O contato requer um destino.
ContactItem({ label: 'E-mail' })
// @ts-expect-error O título precisa ser um nível de cabeçalho.
SectionHeader({ title: 'Recursos', headingAs: 'p' })
// @ts-expect-error O logo deve vir de uma imagem ou de um SVG.
BrandLockup({ logo: {} })

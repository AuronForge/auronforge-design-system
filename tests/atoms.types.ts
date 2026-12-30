import { IconButton, Button, PrincipleMark, Eyebrow } from '@auronforge/design-system/react'

IconButton({ label: 'Menu', children: '≡' })
IconButton({ 'aria-labelledby': 'menu', children: '≡' })
IconButton({ 'aria-label': 'Menu', children: '≡' })
// @ts-expect-error O ícone sozinho não identifica a ação.
IconButton({ children: '≡' })
// @ts-expect-error Links não têm estado de carregamento.
Button({ href: '/', loading: true })
PrincipleMark({ as: 'li', title: 'Clareza', value: 2 })
Eyebrow({ as: 'span', variant: 'hero' })

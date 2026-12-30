import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Link } from './atoms.js'
import { SiteHeader } from './organisms.js'

const meta: Meta<typeof SiteHeader> = {
  title: 'Navigation/SiteHeader',
  component: SiteHeader,
  tags: ['autodocs'],
  args: {
    logo: { children: <span>AF</span> },
    nav: (
      <>
        <Link href="#componentes">Componentes</Link>
        <Link href="#tema">Tema</Link>
        <Link href="#api">API</Link>
      </>
    ),
    actions: (
      <Button variant="gold" size="sm">
        Começar
      </Button>
    ),
  },
}

export default meta
type Story = StoryObj<typeof SiteHeader>

export const Default: Story = {}

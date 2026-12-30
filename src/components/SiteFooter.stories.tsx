import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link } from './atoms.js'
import { SiteFooter } from './organisms.js'

const meta: Meta<typeof SiteFooter> = {
  title: 'Navigation/SiteFooter',
  component: SiteFooter,
  tags: ['autodocs'],
  args: {
    logo: { children: <span>AF</span> },
    copyright: '© 2026 AuronForge. Todos os direitos reservados.',
    nav: (
      <>
        <Link href="#docs">Documentação</Link>
        <Link href="https://github.com/auronforge">GitHub</Link>
      </>
    ),
  },
}

export default meta
type Story = StoryObj<typeof SiteFooter>

export const Default: Story = {}

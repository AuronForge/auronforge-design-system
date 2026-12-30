import type { Meta, StoryObj } from '@storybook/react-vite'
import { ContactSection } from './organisms.js'

const meta: Meta<typeof ContactSection> = {
  title: 'Surfaces/ContactSection',
  component: ContactSection,
  tags: ['autodocs'],
  args: {
    eyebrow: 'Contato',
    title: 'Fale com a AuronForge',
    description: 'Canais oficiais para suporte e parcerias.',
    items: [
      {
        id: 'email',
        label: 'E-mail',
        detail: 'contato@auronforge.dev',
        href: 'mailto:contato@auronforge.dev',
      },
      {
        id: 'github',
        label: 'GitHub',
        detail: 'github.com/auronforge',
        href: 'https://github.com/auronforge',
      },
    ],
  },
}

export default meta
type Story = StoryObj<typeof ContactSection>

export const Default: Story = {}

import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link } from './atoms.js'

const meta: Meta<typeof Link> = {
  title: 'Navigation/Link',
  component: Link,
  tags: ['autodocs'],
  args: {
    href: '#documentacao',
    children: 'Acessar documentação',
  },
}

export default meta
type Story = StoryObj<typeof Link>

export const Default: Story = {}

export const External: Story = {
  args: {
    href: 'https://auronforge.dev',
    target: '_blank',
    rel: 'noreferrer',
    children: 'Site oficial',
  },
}

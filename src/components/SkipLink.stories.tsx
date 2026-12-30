import type { Meta, StoryObj } from '@storybook/react-vite'
import { SkipLink } from './atoms.js'

const meta: Meta<typeof SkipLink> = {
  title: 'Navigation/SkipLink',
  component: SkipLink,
  tags: ['autodocs'],
  args: {
    href: '#main-content',
    children: 'Pular para o conteúdo principal',
  },
}

export default meta
type Story = StoryObj<typeof SkipLink>

export const Default: Story = {}

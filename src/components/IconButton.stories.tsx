import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconButton } from './atoms.js'

const meta: Meta<typeof IconButton> = {
  title: 'Inputs/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  args: {
    'aria-label': 'Fechar',
    children: '✕',
  },
}

export default meta
type Story = StoryObj<typeof IconButton>

export const Default: Story = {}

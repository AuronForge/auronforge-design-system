import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './atoms.js'

const meta: Meta<typeof Badge> = {
  title: 'Data Display/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: {
    children: 'v0.5.0',
  },
}

export default meta
type Story = StoryObj<typeof Badge>

export const Default: Story = {}

export const Status: Story = {
  args: {
    children: 'Estável',
  },
}

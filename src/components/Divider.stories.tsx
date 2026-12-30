import type { Meta, StoryObj } from '@storybook/react-vite'
import { Divider } from './atoms.js'

const meta: Meta<typeof Divider> = {
  title: 'Data Display/Divider',
  component: Divider,
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof Divider>

export const Default: Story = {}

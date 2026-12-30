import type { Meta, StoryObj } from '@storybook/react-vite'
import { Eyebrow } from './atoms.js'

const meta: Meta<typeof Eyebrow> = {
  title: 'Data Display/Eyebrow',
  component: Eyebrow,
  tags: ['autodocs'],
  args: {
    children: 'AuronForge Design System',
    as: 'p',
  },
}

export default meta
type Story = StoryObj<typeof Eyebrow>

export const Default: Story = {}

import type { Meta, StoryObj } from '@storybook/react-vite'
import { BrandLockup } from './molecules.js'

const meta: Meta<typeof BrandLockup> = {
  title: 'Data Display/BrandLockup',
  component: BrandLockup,
  tags: ['autodocs'],
  args: {
    logo: { children: <span>AF</span> },
    badge: 'Design System',
  },
}

export default meta
type Story = StoryObj<typeof BrandLockup>

export const Default: Story = {}

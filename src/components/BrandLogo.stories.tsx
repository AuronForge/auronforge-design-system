import type { Meta, StoryObj } from '@storybook/react-vite'
import { BrandLogo } from './atoms.js'

const meta: Meta<typeof BrandLogo> = {
  title: 'Data Display/BrandLogo',
  component: BrandLogo,
  tags: ['autodocs'],
  args: {
    children: 'AF',
  },
}

export default meta
type Story = StoryObj<typeof BrandLogo>

export const Monogram: Story = {}

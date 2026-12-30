import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from './atoms.js'

const meta: Meta<typeof Icon> = {
  title: 'Data Display/Icon',
  component: Icon,
  tags: ['autodocs'],
  args: {
    label: 'Estrela',
    children: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="12 2 15 9 22 9 16.5 14 18.5 21 12 17 5.5 21 7.5 14 2 9 9 9 12 2" />
      </svg>
    ),
  },
}

export default meta
type Story = StoryObj<typeof Icon>

export const Default: Story = {}

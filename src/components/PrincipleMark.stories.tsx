import type { Meta, StoryObj } from '@storybook/react-vite'
import { PrincipleMark } from './atoms.js'

const meta: Meta<typeof PrincipleMark> = {
  title: 'Data Display/PrincipleMark',
  component: PrincipleMark,
  tags: ['autodocs'],
  args: {
    title: 'Clareza',
    description: 'Hierarquia visual e tipografia consistentes em qualquer superfície.',
  },
}

export default meta
type Story = StoryObj<typeof PrincipleMark>

export const Default: Story = {}

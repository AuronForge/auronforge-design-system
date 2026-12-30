import type { Meta, StoryObj } from '@storybook/react-vite'
import { VisuallyHidden } from './atoms.js'

const meta: Meta<typeof VisuallyHidden> = {
  title: 'Utils/VisuallyHidden',
  component: VisuallyHidden,
  tags: ['autodocs'],
  args: {
    children: 'Texto acessível apenas para leitores de tela',
  },
}

export default meta
type Story = StoryObj<typeof VisuallyHidden>

export const Default: Story = {}

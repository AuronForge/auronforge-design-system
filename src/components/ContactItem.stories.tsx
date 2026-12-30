import type { Meta, StoryObj } from '@storybook/react-vite'
import { ContactItem } from './molecules.js'

const meta: Meta<typeof ContactItem> = {
  title: 'Data Display/ContactItem',
  component: ContactItem,
  tags: ['autodocs'],
  args: {
    label: 'E-mail',
    detail: 'contato@auronforge.dev',
    href: 'mailto:contato@auronforge.dev',
  },
}

export default meta
type Story = StoryObj<typeof ContactItem>

export const Default: Story = {}

import type { Meta, StoryObj } from '@storybook/react-vite'
import { BulletList } from './atoms.js'

const meta: Meta<typeof BulletList> = {
  title: 'Data Display/BulletList',
  component: BulletList,
  tags: ['autodocs'],
  args: {
    items: [
      'Tokens CSS e JSON unificados',
      'Componentes React 19 tipados',
      'Portal estático com Storybook e TypeDoc',
    ],
  },
}

export default meta
type Story = StoryObj<typeof BulletList>

export const Default: Story = {}

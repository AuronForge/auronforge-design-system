import type { Meta, StoryObj } from '@storybook/react-vite'
import { SectionHeader } from './molecules.js'

const meta: Meta<typeof SectionHeader> = {
  title: 'Surfaces/SectionHeader',
  component: SectionHeader,
  tags: ['autodocs'],
  args: {
    eyebrow: 'Arquitetura',
    title: 'Componentes Modulares',
    description: 'Estrutura modular organizada por função de interface para máxima reutilização.',
  },
}

export default meta
type Story = StoryObj<typeof SectionHeader>

export const Default: Story = {}

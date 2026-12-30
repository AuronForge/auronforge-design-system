import type { Meta, StoryObj } from '@storybook/react-vite'
import { PillarGrid } from './organisms.js'

const meta: Meta<typeof PillarGrid> = {
  title: 'Surfaces/PillarGrid',
  component: PillarGrid,
  tags: ['autodocs'],
  args: {
    eyebrow: 'Pilares',
    title: 'Base do Design System',
    description: 'Estrutura pensada para escala e consistência.',
    items: [
      { id: 'tokens', title: 'Tokens', description: 'Variáveis CSS e JSON compartilhadas.' },
      {
        id: 'components',
        title: 'Componentes',
        description: 'Controles acessíveis e tipados por função.',
      },
      { id: 'portal', title: 'Portal', description: 'Storybook + TypeDoc estáticos.' },
    ],
  },
}

export default meta
type Story = StoryObj<typeof PillarGrid>

export const Default: Story = {}

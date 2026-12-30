import type { Meta, StoryObj } from '@storybook/react-vite'
import { TimelineSection } from './organisms.js'

const meta: Meta<typeof TimelineSection> = {
  title: 'Surfaces/TimelineSection',
  component: TimelineSection,
  tags: ['autodocs'],
  args: {
    eyebrow: 'Fluxo',
    title: 'Como usar',
    description: 'Do pacote npm ao portal estático.',
    steps: [
      { id: '1', title: 'Instalar', description: 'Instale @auronforge/design-system.' },
      { id: '2', title: 'Importar', description: 'Importe os componentes e estilos.' },
      { id: '3', title: 'Publicar', description: 'Gere o portal com build:portal.' },
    ],
  },
}

export default meta
type Story = StoryObj<typeof TimelineSection>

export const Default: Story = {}

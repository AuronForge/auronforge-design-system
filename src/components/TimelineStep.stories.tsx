import type { Meta, StoryObj } from '@storybook/react-vite'
import { TimelineStep } from './molecules.js'

const meta: Meta<typeof TimelineStep> = {
  title: 'Surfaces/TimelineStep',
  component: TimelineStep,
  tags: ['autodocs'],
  args: {
    title: 'Instalação',
    description: 'Adicione @auronforge/design-system e importe os estilos base.',
    last: false,
  },
}

export default meta
type Story = StoryObj<typeof TimelineStep>

export const Default: Story = {}

export const Last: Story = {
  args: {
    title: 'Publicação',
    description: 'Gere o pacote npm e o portal estático com um único build.',
    last: true,
  },
}

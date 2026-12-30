import type { Meta, StoryObj } from '@storybook/react-vite'
import { PillarCard, SectionHeader } from './molecules.js'

const meta: Meta<typeof PillarCard> = {
  title: 'Surfaces/PillarCard',
  component: PillarCard,
  tags: ['autodocs'],
  args: {
    title: 'Design Tokens',
    description: 'Tokens CSS e JSON compartilhados entre biblioteca e portal.',
  },
}

export default meta
type Story = StoryObj<typeof PillarCard>

export const Default: Story = {}

export const WithSectionHeader: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1rem' }}>
      <SectionHeader
        eyebrow="Arquitetura"
        title="Superfícies Compostas"
        description="Cartões e cabeçalhos modulares reutilizáveis."
      />
      <PillarCard
        title="Design Tokens"
        description="Tokens CSS e JSON compartilhados entre biblioteca e portal."
      />
    </div>
  ),
}

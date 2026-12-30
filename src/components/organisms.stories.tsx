import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './atoms.js'
import { HeroSection } from './organisms.js'

const meta: Meta<typeof HeroSection> = {
  title: 'Surfaces/HeroSection',
  component: HeroSection,
  tags: ['autodocs'],
  args: {
    eyebrow: 'AuronForge',
    title: 'Design System',
    description: 'Componentes React 19, tokens CSS e portal estático integrado.',
    actions: (
      <>
        <Button variant="gold">Explorar componentes</Button>
        <Button variant="outline">Documentação</Button>
      </>
    ),
  },
}

export default meta
type Story = StoryObj<typeof HeroSection>

export const Default: Story = {}

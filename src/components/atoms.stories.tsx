import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge, Button, Eyebrow, Typography } from './atoms.js'

const meta: Meta<typeof Button> = {
  title: 'Inputs/Button',
  component: Button,
  tags: ['autodocs'],
  args: {
    children: 'Iniciar projeto',
    variant: 'gold',
    size: 'md',
  },
}

export default meta
type Story = StoryObj<typeof Button>

export const Gold: Story = {}

export const Outline: Story = {
  args: {
    variant: 'outline',
    children: 'Ver documentação',
  },
}

export const ShowcaseActions: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem' }}>
      <Eyebrow>AuronForge Design System</Eyebrow>
      <Typography variant="h2">Ações e Controles</Typography>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="gold">Gold</Button>
        <Button variant="action">Action</Button>
        <Button variant="outline">Outline</Button>
        <Badge>v0.5.0</Badge>
      </div>
    </div>
  ),
}

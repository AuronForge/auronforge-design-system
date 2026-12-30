import type { Meta, StoryObj } from '@storybook/react-vite'
import { Typography } from './atoms.js'
import { PageShell, Section } from './templates.js'

const meta: Meta<typeof PageShell> = {
  title: 'Layout/PageShell',
  component: PageShell,
  tags: ['autodocs'],
  args: {
    children: (
      <Section tone="dark">
        <Typography variant="body">Conteúdo principal estruturado dentro do PageShell.</Typography>
      </Section>
    ),
  },
}

export default meta
type Story = StoryObj<typeof PageShell>

export const Default: Story = {}

import type { Meta, StoryObj } from '@storybook/react-vite'
import { Section } from './templates.js'
import { Typography } from './atoms.js'

const meta: Meta<typeof Section> = {
  title: 'Layout/Section',
  component: Section,
  tags: ['autodocs'],
  args: {
    tone: 'dark',
    children: <Typography variant="body">Conteúdo dentro de uma Section com tone dark.</Typography>,
  },
}

export default meta
type Story = StoryObj<typeof Section>

export const Dark: Story = {}

export const Light: Story = {
  args: {
    tone: 'light',
    children: (
      <Typography variant="body">Conteúdo dentro de uma Section com tone light.</Typography>
    ),
  },
}

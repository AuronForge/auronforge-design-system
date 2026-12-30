import type { Meta, StoryObj } from '@storybook/react-vite'
import { Typography } from './atoms.js'

const meta: Meta<typeof Typography> = {
  title: 'Data Display/Typography',
  component: Typography,
  tags: ['autodocs'],
  args: {
    variant: 'h2',
    children: 'Tipografia AuronForge',
  },
}

export default meta
type Story = StoryObj<typeof Typography>

export const Default: Story = {}

export const Scale: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <Typography variant="display">Display</Typography>
      <Typography variant="h2">Heading 2</Typography>
      <Typography variant="h3">Heading 3</Typography>
      <Typography variant="h4">Heading 4</Typography>
      <Typography variant="lead">Lead paragraph para introduções.</Typography>
      <Typography variant="body">Body text padrão do design system.</Typography>
      <Typography variant="caption">Caption para metadados e notas.</Typography>
    </div>
  ),
}

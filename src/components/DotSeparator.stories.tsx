import type { Meta, StoryObj } from '@storybook/react-vite'
import { DotSeparator, Typography } from './atoms.js'

const meta: Meta<typeof DotSeparator> = {
  title: 'Data Display/DotSeparator',
  component: DotSeparator,
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof DotSeparator>

export const Default: Story = {
  render: args => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <Typography variant="caption">React 19</Typography>
      <DotSeparator {...args} />
      <Typography variant="caption">TypeScript</Typography>
      <DotSeparator {...args} />
      <Typography variant="caption">Vite</Typography>
    </div>
  ),
}

import type { Meta, StoryObj } from '@storybook/react-vite'
import { StepTrack } from './atoms.js'

const meta: Meta<typeof StepTrack> = {
  title: 'Layout/StepTrack',
  component: StepTrack,
  tags: ['autodocs'],
  args: {
    last: false,
  },
}

export default meta
type Story = StoryObj<typeof StepTrack>

export const Default: Story = {}

export const Last: Story = {
  args: {
    last: true,
  },
}

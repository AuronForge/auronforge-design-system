import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './atoms.js'
import { ActionGroup } from './molecules.js'

const meta: Meta<typeof ActionGroup> = {
  title: 'Inputs/ActionGroup',
  component: ActionGroup,
  tags: ['autodocs'],
  args: {
    children: (
      <>
        <Button variant="gold">Ação principal</Button>
        <Button variant="outline">Ação secundária</Button>
      </>
    ),
  },
}

export default meta
type Story = StoryObj<typeof ActionGroup>

export const Default: Story = {}

import type { Meta, StoryObj } from '@storybook/react-vite'
import tokens from '../tokens.json'
import { Badge, Button, Eyebrow, Typography } from './atoms.js'
import type { SurfaceTone } from './templates.js'

function ThemeOverview() {
  const tones: SurfaceTone[] = ['dark', 'light', 'petrol', 'ice']
  const colors = Object.entries(tokens.color).filter(
    (
      entry,
    ): entry is [string, { $value: { colorSpace: string; components: number[]; hex: string } }] =>
      !entry[0].startsWith('$') &&
      typeof entry[1] === 'object' &&
      entry[1] !== null &&
      '$value' in entry[1],
  )

  return (
    <div style={{ display: 'grid', gap: '2rem' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        {tones.map(tone => (
          <div
            key={tone}
            data-tone={tone}
            style={{
              padding: '1.25rem',
              borderRadius: '12px',
              border: '1px solid var(--af-border)',
              display: 'grid',
              gap: '0.75rem',
            }}
          >
            <Eyebrow font="mono">data-tone=&quot;{tone}&quot;</Eyebrow>
            <Typography as="h3" variant="h4">
              Superfície {tone}
            </Typography>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Button size="sm">Ação</Button>
              <Badge font="mono">{tone}</Badge>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: '0.75rem',
        }}
      >
        {colors.map(([name, token]) => (
          <div
            key={name}
            style={{
              border: '1px solid var(--af-border)',
              borderRadius: '8px',
              overflow: 'hidden',
              background: 'var(--af-surface)',
            }}
          >
            <div style={{ height: '42px', background: token.$value.hex }} />
            <div
              style={{
                padding: '0.5rem 0.65rem',
                fontSize: '0.78rem',
                fontFamily: 'var(--af-font-mono)',
              }}
            >
              <div>--af-color-{name}</div>
              <div style={{ color: 'var(--af-muted)' }}>{token.$value.hex}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const meta: Meta<typeof ThemeOverview> = {
  title: 'Customization/Theme & Tokens',
  component: ThemeOverview,
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof ThemeOverview>

export const SurfacesAndPalette: Story = {}

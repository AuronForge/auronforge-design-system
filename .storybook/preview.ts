import type { Preview } from '@storybook/react-vite'
import { createElement } from 'react'
import '../src/styles/styles.css'

const preview: Preview = {
  globalTypes: {
    tone: {
      description: 'Superfície (data-tone) do AuronForge Design System',
      toolbar: {
        title: 'Superfície',
        icon: 'paintbrush',
        items: [
          { value: 'dark', title: 'Dark' },
          { value: 'light', title: 'Light' },
          { value: 'petrol', title: 'Petrol' },
          { value: 'ice', title: 'Ice' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    tone: 'dark',
  },
  decorators: [
    (Story, context) => {
      const tone = (context.globals.tone as string | undefined) ?? 'dark'
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-af-theme', '')
        document.documentElement.setAttribute('data-tone', tone)
      }
      return createElement(
        'div',
        {
          'data-af-theme': '',
          'data-tone': tone,
          style: { padding: '1.25rem', borderRadius: '8px' },
        },
        Story(),
      )
    },
  ],
  parameters: {
    options: {
      storySort: {
        order: [
          'Customization',
          'Inputs',
          'Data Display',
          'Surfaces',
          'Navigation',
          'Layout',
          'Utils',
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}

export default preview

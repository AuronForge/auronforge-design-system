import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming'

addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: '← Portal · AuronForge Design System',
    brandUrl: '/',
    brandTarget: '_self',
    colorPrimary: '#ffc400',
    colorSecondary: '#00a6e2',
    appBg: '#101419',
    appContentBg: '#171e26',
    appBorderColor: '#344152',
    textColor: '#d8dee6',
    barBg: '#171e26',
    barTextColor: '#b8c2ce',
    barSelectedColor: '#ffc400',
  }),
})

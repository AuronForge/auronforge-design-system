import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/styles/theme.css'
import '../src/styles/styles.css'
import './docs.css'
import { App } from './galleries/App.js'

const rootElement = document.getElementById('root')
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

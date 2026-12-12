import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { inject } from '@vercel/analytics'
import '@fontsource/dela-gothic-one/latin-400'
import '@fontsource/figtree/latin-400'
import '@fontsource/figtree/latin-600'
import '@fontsource/figtree/latin-800'
import '@fontsource/space-mono/latin-400'
import '@fontsource/space-mono/latin-700'
import { App } from './App'
import { router } from './app/browser-router'
import { installStaleChunkReload } from './lib/stale-chunk-reload'
import './styles/global.css'

installStaleChunkReload()
// Vercel Web Analytics: cookieless page views, no consent banner needed.
inject()

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element #root not found')
}

// The page arrives prerendered (vite-plugins/prerender.ts). Load the route's code first, so the
// app replaces that markup with the same page rather than with an empty one while it loads.
const start = () => {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
router.load().then(start, start)

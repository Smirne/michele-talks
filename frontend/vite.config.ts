import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { contentPlugin } from './vite-plugins/content.ts'
import { fontPreloadPlugin } from './vite-plugins/font-preload.ts'
import { prerenderPlugin } from './vite-plugins/prerender.ts'
import { seoPlugin } from './vite-plugins/seo.ts'

/** The production address, used for the sitemap and the share image. Change it with the domain. */
const SITE_URL = 'https://giacobazzi.dev'
const contentDir = path.resolve(import.meta.dirname, './content')

export default defineConfig({
  plugins: [
    react(),
    contentPlugin({ dir: contentDir }),
    seoPlugin({ siteUrl: SITE_URL, contentDir }),
    // The two faces of the first screen: the display headline and the body text.
    fontPreloadPlugin({ fonts: ['dela-gothic-one-latin-400-normal', 'figtree-latin-400-normal'] }),
    prerenderPlugin({ siteUrl: SITE_URL, contentDir }),
  ],
  build: {
    // One stylesheet, linked from every prerendered page's <head>. Split per route, a page's CSS
    // arrived only after the JS loaded it, so the prerendered markup painted unstyled first and
    // then jumped into place (CLS up to 0.64). All the CSS together is about 25 KB.
    cssCodeSplit: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})

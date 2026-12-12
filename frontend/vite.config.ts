import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { contentPlugin } from './vite-plugins/content'
import { prerenderPlugin } from './vite-plugins/prerender'
import { seoPlugin } from './vite-plugins/seo'

/** The production address, used for the sitemap and the share image. Change it with the domain. */
const SITE_URL = 'https://michele-talks.vercel.app'
const contentDir = path.resolve(__dirname, './content')

export default defineConfig({
  plugins: [
    react(),
    contentPlugin({ dir: contentDir }),
    seoPlugin({ siteUrl: SITE_URL, contentDir }),
    prerenderPlugin({ siteUrl: SITE_URL, contentDir }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})

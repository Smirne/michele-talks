import type { Plugin } from 'vite'
import { loadContent } from './content.ts'

/** The static pages, besides one page per published talk. Keep in step with `src/app/router.tsx`. */
const PAGES = ['/', '/profile', '/talks', '/on-stage', '/contact', '/privacy']

export const sitemapXml = (siteUrl: string, talkSlugs: readonly string[]): string => {
  const urls = [...PAGES, ...talkSlugs.map((s) => `/talks/${s}`)]
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${siteUrl}${u}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')
}

export const robotsTxt = (siteUrl: string): string =>
  `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`

/**
 * Search and sharing basics for a static SPA: fills `%SITE_URL%` in index.html (the absolute
 * share-image URL) and emits robots.txt and a sitemap with every published talk page.
 */
export const seoPlugin = ({
  siteUrl,
  contentDir,
}: {
  siteUrl: string
  contentDir: string
}): Plugin => ({
  name: 'michele-talks:seo',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
  generateBundle() {
    const slugs = loadContent(contentDir).talks.map((t) => t.slug)
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(siteUrl, slugs) })
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(siteUrl) })
  },
})

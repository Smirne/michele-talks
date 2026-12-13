import type { Plugin } from 'vite'
import { execFileSync } from 'node:child_process'
import { loadContent } from './content.ts'

/** The build commit's date, YYYY-MM-DD; today when git is not available. */
export const buildDate = (): string => {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs'], { encoding: 'utf8' }).trim()
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out
  } catch {
    // no git (a tarball build): fall back to today
  }
  return new Date().toISOString().slice(0, 10)
}

/** The static pages, besides one page per published talk. Keep in step with `src/app/router.tsx`. */
const PAGES = ['/', '/profile', '/talks', '/on-stage', '/contact', '/privacy']

/** `lastmod` is the date of the commit being built (YYYY-MM-DD); today when git is unavailable. */
export const sitemapXml = (
  siteUrl: string,
  talkSlugs: readonly string[],
  lastmod: string
): string => {
  const urls = [...PAGES, ...talkSlugs.map((s) => `/talks/${s}`)]
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${siteUrl}${u}</loc><lastmod>${lastmod}</lastmod></url>`),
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
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: sitemapXml(siteUrl, slugs, buildDate()),
    })
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(siteUrl) })
  },
})

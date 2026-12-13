import { describe, expect, it } from 'vitest'
import { buildDate, robotsTxt, sitemapXml } from './seo.ts'

describe('seo files', () => {
  it('lists the static pages and every talk page in the sitemap', () => {
    const xml = sitemapXml('https://x.test', ['a-talk'], '2026-12-13')
    for (const u of ['/', '/profile', '/talks', '/on-stage', '/contact', '/talks/a-talk']) {
      expect(xml).toContain(`<loc>https://x.test${u}</loc><lastmod>2026-12-13</lastmod>`)
    }
  })

  it('dates the sitemap with a YYYY-MM-DD build date', () => {
    expect(buildDate()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('allows crawling and points at the sitemap', () => {
    expect(robotsTxt('https://x.test')).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://x.test/sitemap.xml\n'
    )
  })
})

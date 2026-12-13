import { createElement } from 'react'
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import content from 'virtual:content'
import { createAppRouter } from '@/app/router'
import { type PageMeta, pageMetas, renderHead, talkImagePath } from './page-meta'

const SITE = 'https://example.test'
const metas = pageMetas(content, SITE)
const byPath = (path: string): PageMeta => {
  const meta = metas.find((m) => m.path === path)
  if (!meta) throw new Error(`no page for ${path}`)
  return meta
}

beforeAll(() => {
  window.scrollTo = () => undefined
})
afterEach(cleanup)

describe('pageMetas', () => {
  it('has the six pages, one page per published talk, and Not found', () => {
    expect(metas.map((m) => m.path)).toEqual([
      '/',
      '/profile',
      '/talks',
      ...content.talks.map((t) => `/talks/${t.slug}`),
      '/on-stage',
      '/contact',
      '/privacy',
      '/404',
    ])
  })

  it('gives each talk its own title, summary and share image', () => {
    for (const talk of content.talks) {
      const meta = byPath(`/talks/${talk.slug}`)
      expect(meta.shareTitle).toBe(talk.title)
      expect(meta.description).toBe(talk.summary)
      expect(meta.image.url).toBe(`${SITE}${talkImagePath(talk.slug)}`)
      expect(meta.type).toBe('article')
    }
  })

  it('keeps Not found out of the index', () => {
    expect(metas.filter((m) => !m.indexable).map((m) => m.path)).toEqual(['/404'])
  })

  it('describes the speaker as a Person, with profiles but not the employer as sameAs', () => {
    const home = byPath('/')
    const person = home.jsonLd.find((x) => x['@type'] === 'Person')
    expect(person).toMatchObject({
      '@id': `${SITE}/#person`,
      name: content.profile.name,
      jobTitle: 'CTO and co-founder',
      worksFor: { '@type': 'Organization', name: 'WellD' },
    })
    expect(person?.sameAs).toContain('https://www.linkedin.com/in/michelegiacobazzi/')
    expect(person?.sameAs).not.toContain('https://www.welld.ch')
  })

  it('lists appearances as Events on On stage, without facilitated sessions', () => {
    const events = byPath('/on-stage').jsonLd.filter((x) => x['@type'] === 'Event')
    const counted = content.appearances.filter((a) => a.facilitation !== true)
    expect(events).toHaveLength(counted.length)
  })

  // The static <title> must be the one the page sets once it runs, or a crawler and a visitor
  // see two names for one page.
  it.each(metas.map((m) => [m.path, m.title]))(
    '%s: static title matches the page',
    async (path, title) => {
      const route = path === '/404' ? '/no-such-page' : path
      const router = createAppRouter({ history: createMemoryHistory({ initialEntries: [route] }) })
      render(createElement(RouterProvider, { router }))
      await screen.findByRole('heading', { level: 1 })
      await waitFor(() => {
        expect(document.title).toBe(title)
      })
    }
  )
})

describe('renderHead', () => {
  const meta: PageMeta = {
    path: '/talks/x',
    title: 'A "quoted" <title> & more',
    shareTitle: 'X',
    description: 'd',
    image: { url: `${SITE}/i.png`, width: 1200, height: 630, alt: 'a' },
    type: 'article',
    indexable: true,
    jsonLd: [{ '@type': 'Thing', name: '</script><script>alert(1)</script>' }],
  }

  it('escapes text in tags and cannot be closed from inside the JSON-LD', () => {
    const head = renderHead(meta, SITE)
    expect(head).toContain('<title>A &quot;quoted&quot; &lt;title&gt; &amp; more</title>')
    expect(head.match(/<\/script>/g)).toHaveLength(1)
    expect(head).toContain('<link rel="canonical" href="https://example.test/talks/x" />')
  })

  it('marks a non-indexable page noindex, with no canonical or og:url', () => {
    const head = renderHead({ ...meta, indexable: false, jsonLd: [] }, SITE)
    expect(head).toContain('<meta name="robots" content="noindex" />')
    expect(head).not.toContain('canonical')
    expect(head).not.toContain('og:url')
    expect(head).not.toContain('ld+json')
  })
})

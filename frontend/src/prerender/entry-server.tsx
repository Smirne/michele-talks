// Server entry for the build-time prerender (vite-plugins/prerender.ts). Never shipped to the
// browser: it renders each route to HTML so link previewers and crawlers that do not run
// JavaScript see the page, and gives each page its own head.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router'
import content from 'virtual:content'
import { createAppRouter } from '@/app/router'
import { t } from '@/i18n/t'
import { pageMetas, renderHead, talkImagePath } from '@/seo/page-meta'

/** The route's markup, as the browser would first render it at build time. */
export const renderRoute = async (path: string): Promise<string> => {
  const router = createAppRouter({ history: createMemoryHistory({ initialEntries: [path] }) })
  await router.load()
  return renderToString(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>
  )
}

export type PrerenderPage = { path: string; head: string }

export const pages = (siteUrl: string): PrerenderPage[] =>
  pageMetas(content, siteUrl).map((meta) => ({ path: meta.path, head: renderHead(meta, siteUrl) }))

/** The share image each talk page points at, and what it shows. */
export const talkImages = () =>
  content.talks.map((talk) => ({
    file: talkImagePath(talk.slug),
    title: talk.title,
    speaker: content.profile.name,
    siteName: t('common.siteName'),
  }))

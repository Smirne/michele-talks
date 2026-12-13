import type { Appearance, Content, Talk } from '@/content/schema'
import { t } from '@/i18n/t'

/** The share image every page uses unless it has its own (public/og-image.png). */
const DEFAULT_IMAGE = { path: '/og-image.png', width: 1200, height: 630 }
/** Each talk's own share image, written by the prerender step at this address. */
export const talkImagePath = (slug: string) => `/og/talks/${slug}.png`
export const TALK_IMAGE_SIZE = { width: 1200, height: 630 } as const

type JsonLd = Record<string, unknown>

/** Everything a page's static `<head>` says to search engines and link previewers. */
export type PageMeta = {
  /** The route, e.g. `/talks/lego4scrum`; `/404` is the Not found page. */
  path: string
  /** The `<title>`: the same text the page sets as its document title once it runs. */
  title: string
  /** The headline of a link preview (og:title). */
  shareTitle: string
  description: string
  image: { url: string; width: number; height: number; alt: string }
  type: 'website' | 'profile' | 'article'
  /** false for the Not found page, which must not be indexed. */
  indexable: boolean
  jsonLd: JsonLd[]
}

const documentTitle = (page: string) =>
  t('common.documentTitle', { page, site: t('common.siteName') })

const personId = (siteUrl: string) => `${siteUrl}/#person`

const person = (content: Content, siteUrl: string): JsonLd => {
  const { profile } = content
  const { worksFor } = profile
  return {
    '@type': 'Person',
    '@id': personId(siteUrl),
    name: profile.name,
    url: `${siteUrl}/profile`,
    image: `${siteUrl}${profile.photo}`,
    description: profile.bioShort,
    ...(profile.jobTitle === undefined ? {} : { jobTitle: profile.jobTitle }),
    ...(worksFor === undefined
      ? {}
      : { worksFor: { '@type': 'Organization', name: worksFor.name, url: worksFor.url } }),
    knowsAbout: profile.topics,
    sameAs: profile.profiles.map((p) => p.url).filter((url) => url !== worksFor?.url),
  }
}

const talkLd = (talk: Talk, siteUrl: string): JsonLd => ({
  '@type': 'CreativeWork',
  '@id': `${siteUrl}/talks/${talk.slug}#talk`,
  name: talk.title,
  abstract: talk.summary,
  description: talk.abstract.join('\n\n'),
  url: `${siteUrl}/talks/${talk.slug}`,
  inLanguage: talk.languages,
  keywords: talk.topics.join(', '),
  author: { '@id': personId(siteUrl) },
})

const eventLd = (a: Appearance, content: Content, siteUrl: string): JsonLd => {
  const talk = content.talks.find((x) => x.slug === a.talk)
  return {
    '@type': 'Event',
    name: a.event,
    startDate: a.date,
    eventAttendanceMode: a.online
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : 'https://schema.org/OfflineEventAttendanceMode',
    location: a.online
      ? { '@type': 'VirtualLocation', ...(a.eventUrl === undefined ? {} : { url: a.eventUrl }) }
      : {
          '@type': 'Place',
          name: a.city,
          address: { '@type': 'PostalAddress', addressLocality: a.city, addressCountry: a.country },
        },
    inLanguage: a.language,
    performer: { '@id': personId(siteUrl) },
    ...(a.eventUrl === undefined ? {} : { url: a.eventUrl }),
    ...(talk === undefined
      ? {}
      : { workPerformed: { '@id': `${siteUrl}/talks/${talk.slug}#talk` } }),
  }
}

/**
 * The static head of every page the site publishes: the five pages, one per published talk
 * (hidden talks are not in the content, so they get none), and Not found.
 */
export const pageMetas = (content: Content, siteUrl: string): PageMeta[] => {
  const name = content.profile.name
  const defaultImage = {
    url: `${siteUrl}${DEFAULT_IMAGE.path}`,
    width: DEFAULT_IMAGE.width,
    height: DEFAULT_IMAGE.height,
    alt: t('seo.defaultImageAlt', { name }),
  }
  const site = (extra: Partial<PageMeta> & Pick<PageMeta, 'path' | 'title' | 'description'>) => ({
    shareTitle: extra.title,
    image: defaultImage,
    type: 'website' as const,
    indexable: true,
    jsonLd: [] as JsonLd[],
    ...extra,
  })
  const since = content.appearances.map((a) => a.date.slice(0, 4)).sort()[0] ?? ''

  return [
    site({
      path: '/',
      title: t('common.homeTitle', { name }),
      shareTitle: t('seo.home.shareTitle', { name }),
      description: t('seo.home.description', { name }),
      jsonLd: [
        {
          '@type': 'WebSite',
          '@id': `${siteUrl}/#website`,
          url: `${siteUrl}/`,
          name: t('common.siteName'),
          author: { '@id': personId(siteUrl) },
        },
        person(content, siteUrl),
      ],
    }),
    site({
      path: '/profile',
      title: documentTitle(t('common.nav.profile')),
      shareTitle: name,
      description: content.profile.bioShort,
      type: 'profile',
      jsonLd: [{ '@type': 'ProfilePage', mainEntity: person(content, siteUrl) }],
    }),
    site({
      path: '/talks',
      title: documentTitle(t('common.nav.talks')),
      description: t('seo.talks.description', { name }),
      jsonLd: [
        {
          '@type': 'ItemList',
          itemListElement: content.talks
            .filter((talk) => talk.offered)
            .map((talk, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: `${siteUrl}/talks/${talk.slug}`,
              name: talk.title,
            })),
        },
      ],
    }),
    ...content.talks.map((talk) =>
      site({
        path: `/talks/${talk.slug}`,
        title: documentTitle(talk.title),
        shareTitle: talk.title,
        description: talk.summary,
        type: 'article',
        image: {
          url: `${siteUrl}${talkImagePath(talk.slug)}`,
          ...TALK_IMAGE_SIZE,
          alt: t('seo.talkImageAlt', { title: talk.title, name }),
        },
        jsonLd: [talkLd(talk, siteUrl), person(content, siteUrl)],
      })
    ),
    site({
      path: '/on-stage',
      title: documentTitle(t('common.nav.history')),
      description: t('seo.history.description', { name, since }),
      jsonLd: [
        ...content.appearances
          .filter((a) => a.facilitation !== true)
          .map((a) => eventLd(a, content, siteUrl)),
        person(content, siteUrl),
      ],
    }),
    site({
      path: '/contact',
      title: documentTitle(t('common.nav.contact')),
      description: t('seo.contact.description', { name }),
      jsonLd: [person(content, siteUrl)],
    }),
    site({
      path: '/privacy',
      title: documentTitle(t('legal.title')),
      description: t('seo.privacy.description', { name }),
    }),
    site({
      path: '/404',
      title: documentTitle(t('common.notFound.title')),
      description: t('common.notFound.body'),
      indexable: false,
    }),
  ]
}

const escapeHtml = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

/** JSON inside a <script> may not contain "</script>" or an HTML comment opener. */
const scriptJson = (value: unknown) =>
  JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e')

/** The `<head>` tags for one page, as HTML. */
export const renderHead = (meta: PageMeta, siteUrl: string): string => {
  const url = `${siteUrl}${meta.path === '/' ? '/' : meta.path}`
  const tag = (attr: 'name' | 'property', key: string, value: string) =>
    `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`
  return [
    `<title>${escapeHtml(meta.title)}</title>`,
    tag('name', 'description', meta.description),
    meta.indexable
      ? `<link rel="canonical" href="${escapeHtml(url)}" />`
      : tag('name', 'robots', 'noindex'),
    tag('property', 'og:type', meta.type),
    tag('property', 'og:site_name', t('common.siteName')),
    tag('property', 'og:title', meta.shareTitle),
    tag('property', 'og:description', meta.description),
    ...(meta.indexable ? [tag('property', 'og:url', url)] : []),
    tag('property', 'og:image', meta.image.url),
    tag('property', 'og:image:width', String(meta.image.width)),
    tag('property', 'og:image:height', String(meta.image.height)),
    tag('property', 'og:image:alt', meta.image.alt),
    tag('name', 'twitter:card', 'summary_large_image'),
    ...(meta.jsonLd.length === 0
      ? []
      : [
          `<script type="application/ld+json">${scriptJson({
            '@context': 'https://schema.org',
            '@graph': meta.jsonLd,
          })}</script>`,
        ]),
  ].join('\n    ')
}

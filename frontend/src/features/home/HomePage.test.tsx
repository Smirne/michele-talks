import { cleanup, screen, within } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { renderWithRouter } from '@/components/content/test-utils'
import type { Appearance, Content, Talk } from '@/content/schema'
import { HomeView } from './HomePage'

beforeAll(() => {
  window.scrollTo = () => undefined
})
afterEach(cleanup)

const talk: Talk = {
  slug: 'flex-your-energy',
  title: 'Flex your energy',
  summary: 'Summary.',
  abstract: ['Abstract.'],
  durationMinutes: 45,
  level: 'beginner',
  format: 'talk',
  languages: ['en'],
  topics: [],
  hidden: false,
  offered: true,
}

const appearance = (id: string, date: string): Appearance => ({
  id,
  event: `Event ${id}`,
  date,
  city: 'Milan',
  country: 'Italy',
  online: false,
  language: 'en',
})

const content: Content = {
  profile: {
    name: 'Ada Lovelace',
    photo: '/ada.jpg',
    photoAlt: 'Portrait of Ada',
    photoDownload: { url: '/ada-1024.jpg', format: 'JPG', width: 1024, height: 1024 },
    bioShort: 'Ada writes about engines.',
    bios: {
      en: { short: ['S.'], extended: ['Long bio.'] },
      it: { short: ['B.'], extended: ['E.'] },
    },
    topics: ['Engines'],
    email: 'ada@example.com',
    profiles: [],
  },
  talks: [talk, { ...talk, slug: 'second', title: 'Second talk' }],
  appearances: [
    appearance('p1', '2026-01-10'),
    appearance('u1', '2026-07-01'),
    appearance('u2', '2026-08-01'),
    appearance('u3', '2026-09-01'),
    appearance('u4', '2026-10-01'),
    appearance('p2', '2026-02-10'),
    { ...appearance('u0', '2026-06-20'), talk: 'flex-your-energy' },
  ],
}

const NOW = new Date(2026, 5, 18, 12)

const renderHome = (props: { now?: Date; content?: Content } = {}) =>
  renderWithRouter(<HomeView now={NOW} content={content} {...props} />)

const nextRegion = () => screen.getByRole('region', { name: /^(Next|Recently)$/ })

describe('Home', () => {
  it('has the speaker name as h1, the headline under it, and the name first in the title', async () => {
    await renderHome()
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1.textContent).toBe('Ada Lovelace')
    expect(
      screen.getByText(
        'Building software, leading engineering teams, and exploring what comes next.'
      )
    ).toBeTruthy()
    expect(document.title).toBe('Ada Lovelace — talks and speaker profile')
  })

  it('speaks in the first person when the profile has a Home intro', async () => {
    await renderHome({
      content: { ...content, profile: { ...content.profile, homeIntro: 'I write about engines.' } },
    })
    expect(screen.getByText('I write about engines.')).toBeTruthy()
    expect(screen.queryByText('Ada writes about engines.')).toBeNull()
  })

  it('shows the intro: an About heading and the short bio', async () => {
    await renderHome()
    expect(screen.getByRole('heading', { level: 2, name: 'About' })).toBeTruthy()
    expect(screen.getByText('Ada writes about engines.')).toBeTruthy()
  })

  it('shows the profile photo in the intro row and no mascot there', async () => {
    await renderHome()
    const intro = screen.getByText('Speaker').closest('section') as HTMLElement
    const photo = within(intro).getByRole('img', { name: 'Portrait of Ada' })
    expect(photo.getAttribute('src')).toBe('/ada.jpg')
    expect(intro.querySelector('[data-aspect="1/1"]')).toBeTruthy()
    expect(within(intro).queryByRole('img', { name: /mascot/ })).toBeNull()
  })

  it('shows no D in the contact row', async () => {
    await renderHome()
    const row = screen.getByText('Invite').closest('section') as HTMLElement
    expect(within(row).queryByRole('img')).toBeNull()
  })

  it('labels the talks band "Talks", with no dot and no "Now"', async () => {
    await renderHome()
    const band = screen.getByRole('heading', { name: 'Browse the talks' }).closest('section')
    expect(band?.querySelector('p')?.textContent).toBe('Talks')
    expect(screen.queryByText('Now')).toBeNull()
    expect(band?.querySelector('[class*="dot"]')).toBeNull()
  })

  it('has the primary call to action to the talks page, with the talk count', async () => {
    await renderHome()
    expect(screen.getByRole('link', { name: 'Open the talks' }).getAttribute('href')).toBe('/talks')
    expect(screen.getByText(/2 sessions available: 2 talks\./)).toBeTruthy()
  })

  it('names workshops apart from talks in the count', async () => {
    await renderHome({
      content: {
        ...content,
        talks: [talk, { ...talk, slug: 'w', title: 'Workshop', format: 'workshop' }],
      },
    })
    expect(screen.getByText(/2 sessions available: 1 talk and 1 workshop\./)).toBeTruthy()
  })

  it('has a contact path: a link to /contact and the email as a mailto link', async () => {
    await renderHome()
    expect(screen.getByRole('link', { name: 'Contact details' }).getAttribute('href')).toBe(
      '/contact'
    )
    expect(screen.getByRole('link', { name: 'ada@example.com' }).getAttribute('href')).toBe(
      'mailto:ada@example.com'
    )
  })

  it('lists at most three upcoming appearances, soonest first, under "Next"', async () => {
    await renderHome()
    const region = nextRegion()
    expect(within(region).getByRole('heading', { name: 'Next' })).toBeTruthy()
    const items = within(region)
      .getAllByRole('listitem')
      .filter((li) => li.querySelector('time'))
    expect(items.map((li) => li.querySelector('time')?.getAttribute('datetime'))).toEqual([
      '2026-06-20',
      '2026-07-01',
      '2026-08-01',
    ])
    expect(within(region).queryByText('Event p1')).toBeNull()
  })

  it('links an appearance to its catalogue talk using the talk title', async () => {
    await renderHome()
    const link = within(nextRegion()).getByRole('link', { name: 'Flex your energy' })
    expect(link.getAttribute('href')).toBe('/talks/flex-your-energy')
  })

  it('falls back to "Recently" with the latest past appearances when nothing is upcoming', async () => {
    await renderHome({ now: new Date(2027, 0, 1) })
    const region = nextRegion()
    expect(within(region).getByRole('heading', { name: 'Recently' })).toBeTruthy()
    expect(within(region).queryByRole('heading', { name: 'Next' })).toBeNull()
    const dates = within(region)
      .getAllByRole('listitem')
      .map((li) => li.querySelector('time')?.getAttribute('datetime'))
      .filter(Boolean)
    expect(dates).toEqual(['2026-10-01', '2026-09-01', '2026-08-01'])
  })

  it('omits the list when there are no appearances at all', async () => {
    await renderHome({ content: { ...content, appearances: [] } })
    expect(screen.queryByRole('region', { name: /^(Next|Recently)$/ })).toBeNull()
  })

  it('shows the stage record in the graph slot, each dot named as text', async () => {
    await renderHome()
    const region = screen.getByRole('region', { name: 'Stage record' })
    const dot = within(region).getByRole('link', {
      name: 'Flex your energy: Event u0, 20 Jun 2026, in English, upcoming',
    })
    expect(dot.getAttribute('href')).toBe('/talks/flex-your-energy')
    expect(within(region).getByText('Event p1, 10 Jan 2026, in English')).toBeTruthy()
  })

  it('counts only offered talks', async () => {
    await renderHome({
      content: {
        ...content,
        talks: [talk, { ...talk, slug: 'retired', title: 'Retired', offered: false }],
      },
    })
    expect(screen.getByText(/1 session available: 1 talk\./)).toBeTruthy()
  })

  it('orders the content intro, invite, graph, upcoming, browse link, as on a phone', async () => {
    await renderHome()
    const at = (el: HTMLElement) => el.closest('section') as HTMLElement
    const sections = [
      at(screen.getByRole('heading', { level: 2, name: 'About' })),
      at(screen.getByRole('heading', { name: 'Invite me to speak' })),
      screen.getByRole('region', { name: 'Stage record' }),
      nextRegion(),
      at(screen.getByRole('heading', { name: 'Browse the talks' })),
    ]
    sections.forEach((el, i) => {
      const next = sections[i + 1]
      if (next)
        expect(el.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })
  })
})

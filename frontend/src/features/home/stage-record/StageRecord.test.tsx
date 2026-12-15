import { cleanup, screen, within } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { renderWithRouter } from '@/components/content/test-utils'
import type { Appearance, Talk } from '@/content/schema'
import { StageRecord } from './StageRecord'

beforeAll(() => {
  window.scrollTo = () => undefined
})
afterEach(cleanup)

const now = new Date(2026, 5, 15)

const talk = (slug: string, extra: Partial<Talk> = {}): Talk => ({
  slug,
  title: `Title ${slug}`,
  summary: 'S.',
  abstract: ['A.'],
  durationMinutes: 30,
  level: 'beginner',
  format: 'talk',
  languages: ['en'],
  topics: [],
  hidden: false,
  offered: true,
  ...extra,
})

const at = (id: string, date: string, extra: Partial<Appearance> = {}): Appearance => ({
  id,
  event: id,
  date,
  city: 'Milan',
  country: 'Italy',
  online: false,
  language: 'it',
  ...extra,
})

const talks = [talk('green'), talk('quiet', { hidden: true })]

const render = (appearances: Appearance[]) =>
  renderWithRouter(<StageRecord talks={talks} appearances={appearances} now={now} />)

const dotItem = (event: string) => {
  const item = screen.getByText(new RegExp(`${event}, `)).closest('li')
  if (item === null) throw new Error(`no dot for ${event}`)
  return item
}

describe('StageRecord', () => {
  it('draws one dot per appearance in its month column and stack row, with a year guide', async () => {
    await render([at('a', '2025-07-05'), at('b', '2025-07-20'), at('c', '2026-06-01')])
    const list = screen.getByRole('list', { name: /from 2025 to 2026/ })
    // Column 0 is January 2025: two dots in July 2025 (index 6), one in June 2026 (index 17).
    expect(dotItem('a').style.gridColumn).toBe('7')
    expect(dotItem('b').style.gridColumn).toBe('7')
    expect(dotItem('a').style.gridRow).not.toBe(dotItem('b').style.gridRow)
    expect(dotItem('c').style.gridColumn).toBe('18')
    // Two calendar years, so one year guide.
    expect(list.querySelectorAll(':scope > li[aria-hidden="true"]')).toHaveLength(1)
  })

  it('marks language by class and explains it in the legend', async () => {
    await render([at('en1', '2026-05-01', { language: 'en' }), at('it1', '2026-05-02')])
    expect(dotItem('en1').querySelector('span')?.className).toMatch(/_en_/)
    expect(dotItem('it1').querySelector('span')?.className).toMatch(/_it_/)
    expect(dotItem('en1').querySelector('span')?.className).not.toBe(
      dotItem('it1').querySelector('span')?.className
    )
    const legend = screen.getByText('English').closest('p')
    expect(legend).not.toBeNull()
    expect(within(legend as HTMLElement).getByText('Italian')).toBeTruthy()
    expect(within(legend as HTMLElement).getByText('Upcoming')).toBeTruthy()
  })

  it('shows an upcoming dot dashed and names it upcoming', async () => {
    await render([at('past', '2026-05-01'), at('next', '2026-09-01')])
    expect(dotItem('next').querySelector('span')?.className).toMatch(/_upcoming_/)
    expect(dotItem('past').querySelector('span')?.className).not.toMatch(/_upcoming_/)
    expect(screen.getByText(/next, .*upcoming/)).toBeTruthy()
    expect(screen.queryByText(/past, .*upcoming/)).toBeNull()
  })

  it('links a dot to its talk only when the talk is published', async () => {
    await render([
      at('pub', '2026-05-01', { talk: 'green' }),
      at('hid', '2026-05-02', { talk: 'quiet' }),
      at('none', '2026-05-03'),
    ])
    const link = within(dotItem('pub')).getByRole('link')
    expect(link.getAttribute('href')).toBe('/talks/green')
    expect(within(dotItem('hid')).queryByRole('link')).toBeNull()
    expect(within(dotItem('none')).queryByRole('link')).toBeNull()
  })

  it('marks an Italian event title as Italian and the catalogue title as English', async () => {
    await render([
      at('it-title', '2026-05-01', { talk: 'green', sessionTitle: 'Energia verde: le CER' }),
      at('en-title', '2026-05-02', { talk: 'green', language: 'en' }),
    ])
    const italian = within(dotItem('it-title')).getByRole('link', {
      name: 'Energia verde: it-title, 1 May 2026, in Italian',
    })
    expect(within(italian).getByText('Energia verde:').getAttribute('lang')).toBe('it')
    const english = within(dotItem('en-title')).getByRole('link')
    expect(within(english).getByText('Title green:').getAttribute('lang')).toBe('en')
  })

  it('leaves facilitated sessions out', async () => {
    await render([at('talkA', '2026-05-01'), at('table', '2026-05-02', { facilitation: true })])
    expect(screen.queryByText(/table, /)).toBeNull()
    expect(screen.getByText(/talkA, /)).toBeTruthy()
  })

  it('summarises the total and links the most-given talk with its count', async () => {
    await render([
      at('x1', '2026-01-01', { talk: 'green' }),
      at('x2', '2026-02-01', { talk: 'green' }),
      at('x3', '2026-03-01'),
    ])
    expect(screen.getByText(/3 talks and workshops delivered in/)).toBeTruthy()
    const top = screen.getByRole('link', { name: 'Title green' })
    expect(top.getAttribute('href')).toBe('/talks/green')
    expect(screen.getByText(/, 2 times\./)).toBeTruthy()
  })

  it('renders nothing without non-facilitated appearances', async () => {
    const { container } = await render([at('table', '2026-05-02', { facilitation: true })])
    expect(container.querySelector('section')).toBeNull()
  })
})

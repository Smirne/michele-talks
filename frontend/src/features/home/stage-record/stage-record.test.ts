import { describe, expect, it } from 'vitest'
import type { Appearance, Talk } from '@/content/schema'
import { buildStageStrip } from './stage-record'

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

const now = new Date('2026-06-01T12:00:00')

describe('buildStageStrip', () => {
  it('returns null with no appearances', () => {
    expect(buildStageStrip([], [], now)).toBeNull()
  })

  it('runs from January 2025 to the last appearance, like the totals, narrowing empty months', () => {
    const r = buildStageStrip(
      [talk('a')],
      [
        at('old', '2015-04-18'),
        at('early', '2025-02-01', { talk: 'a' }),
        at('x', '2025-06-01', { talk: 'a' }),
        at('next', '2027-03-09', { talk: 'a' }),
      ],
      now
    )
    // Widths: 1 per month with an appearance, 0.3 per empty month (rounded: float sums).
    expect(
      r?.years.map((y) => [y.year, y.startColumn, y.months, Number(y.width.toFixed(1))])
    ).toEqual([
      [2025, 0, 12, 5],
      [2026, 12, 12, 3.6],
      [2027, 24, 3, 1.6],
    ])
    expect(r?.dots.map((d) => [d.id, d.column])).toEqual([
      ['early', 1],
      ['x', 5],
      ['next', 26],
    ])
    expect(r?.widths).toHaveLength(27)
    expect([r?.widths[1], r?.widths[5], r?.widths[26], r?.widths[0]]).toEqual([1, 1, 1, 0.3])
    expect(r?.total).toBe(2)
    expect(r?.firstYear).toBe(2025)
  })

  it('names talks short, and by the title used at the event', () => {
    const r = buildStageStrip(
      [talk('a', { title: 'From Kubernetes to Kilowatts: Shipping a Platform' })],
      [
        at('x', '2025-02-01', { talk: 'a' }),
        at('y', '2025-03-01', {
          talk: 'a',
          sessionTitle: 'Da Kubernetes al Kilowatt: le CER',
          language: 'it',
        }),
      ],
      now
    )
    const titleOf = (id: string) => r?.dots.find((d) => d.id === id)?.talk?.title
    expect(titleOf('x')).toBe('From Kubernetes to Kilowatts')
    expect(titleOf('y')).toBe('Da Kubernetes al Kilowatt')
    const langOf = (id: string) => r?.dots.find((d) => d.id === id)?.talk?.lang
    expect([langOf('x'), langOf('y')]).toEqual(['en', 'it'])
    expect(r?.top?.title).toBe('From Kubernetes to Kilowatts')
  })

  it('stacks same-month dots by date and marks upcoming ones', () => {
    const r = buildStageStrip(
      [],
      [at('b', '2026-10-20'), at('a', '2026-10-01', { language: 'en' }), at('c', '2026-01-05')],
      now
    )
    expect(r?.dots.map((d) => [d.id, d.column, d.stack, d.upcoming])).toEqual([
      ['c', 12, 0, false],
      ['a', 21, 0, true],
      ['b', 21, 1, true],
    ])
    expect(r?.height).toBe(2)
  })

  it('names the most given published talk, ignoring hidden talks', () => {
    const r = buildStageStrip(
      [talk('a'), talk('b'), talk('h', { hidden: true })],
      [
        at('h1', '2026-01-01', { talk: 'h' }),
        at('h2', '2026-01-02', { talk: 'h' }),
        at('h3', '2026-01-03', { talk: 'h' }),
        at('a1', '2025-01-01', { talk: 'a' }),
        at('b1', '2025-02-01', { talk: 'b' }),
        at('b2', '2026-02-01', { talk: 'b' }),
      ],
      now
    )
    expect(r?.top).toEqual({ slug: 'b', title: 'Title b', count: 2 })
    const talkOf = (id: string) => r?.dots.find((d) => d.id === id)?.talk
    expect(talkOf('b1')).toEqual({ slug: 'b', title: 'Title b', lang: 'en' })
    expect(talkOf('h1')).toBeNull()
  })

  it('breaks a tie in the most given talk towards the most recently given', () => {
    const r = buildStageStrip(
      [talk('a'), talk('b')],
      [
        at('b1', '2025-01-01', { talk: 'b' }),
        at('a1', '2025-02-01', { talk: 'a' }),
        at('b2', '2025-09-01', { talk: 'b' }),
        at('a2', '2026-03-01', { talk: 'a' }),
      ],
      now
    )
    // b is counted first, so only the recency rule can put a on top.
    expect(r?.top).toEqual({ slug: 'a', title: 'Title a', count: 2 })
  })

  it('counts distinct cities, online not a city', () => {
    const r = buildStageStrip(
      [],
      [
        at('1', '2026-01-01'),
        at('2', '2026-02-01', { city: 'Rome' }),
        { ...at('3', '2026-03-02'), online: true, city: undefined, country: undefined },
      ],
      now
    )
    expect(r?.cities).toEqual(['Milan', 'Rome'])
    expect(r?.top).toBeNull()
  })

  it('leaves facilitated sessions out of the strip and the totals', () => {
    const r = buildStageStrip(
      [],
      [at('talk', '2026-01-10'), at('table', '2026-02-10', { facilitation: true, city: 'Rome' })],
      now
    )
    expect(r?.dots.map((d) => d.id)).toEqual(['talk'])
    expect(r?.total).toBe(1)
    expect(r?.cities).toEqual(['Milan'])
  })
})

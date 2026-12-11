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

  it('shows two years by month; earlier appearances count in the totals only', () => {
    const r = buildStageStrip(
      [talk('a')],
      [at('old', '2015-04-18'), at('x', '2025-02-01', { talk: 'a' })],
      now
    )
    expect(r?.startYear).toBe(2025)
    expect(r?.dots.map((d) => [d.id, d.column])).toEqual([['x', 1]])
    expect(r?.total).toBe(2)
    expect(r?.firstYear).toBe(2015)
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
    expect(talkOf('b1')).toEqual({ slug: 'b', title: 'Title b' })
    expect(talkOf('h1')).toBeNull()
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
    expect(r?.cities).toBe(2)
    expect(r?.top).toBeNull()
  })
})

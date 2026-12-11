import { describe, expect, it } from 'vitest'
import type { Appearance, Talk } from '@/content/schema'
import { buildStageRecord } from './stage-record'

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

describe('buildStageRecord', () => {
  it('returns null with no appearances', () => {
    expect(buildStageRecord([], [], now)).toBeNull()
  })

  it('shows two years by quarter and counts earlier appearances apart', () => {
    const r = buildStageRecord(
      [talk('a')],
      [at('old', '2015-04-18'), at('x', '2025-02-01', { talk: 'a' })],
      now
    )
    expect(r?.columns).toHaveLength(8)
    expect(r?.columns[0]).toEqual({ year: 2025, quarter: 1 })
    expect(r?.earlier).toBe(1)
    expect(r?.firstYear).toBe(2015)
    expect(r?.total).toBe(2)
  })

  it('puts the most given talk first and other sessions last, stacking same-quarter dots', () => {
    const r = buildStageRecord(
      [talk('a'), talk('b'), talk('h', { hidden: true })],
      [
        at('o', '2026-01-05'),
        at('h1', '2026-01-06', { talk: 'h' }),
        at('b1', '2025-03-01', { talk: 'b' }),
        at('b2', '2026-10-01', { talk: 'b' }),
        at('b3', '2026-11-01', { talk: 'b', language: 'en' }),
        at('a1', '2026-02-01', { talk: 'a' }),
      ],
      now
    )
    expect(r?.rows.map((row) => row.slug)).toEqual(['b', 'a', null])
    expect(r?.rows[2]?.dots.map((d) => d.id)).toEqual(['o', 'h1'])
    const b = r?.rows[0]?.dots ?? []
    expect(b.map((d) => [d.column, d.stack, d.upcoming])).toEqual([
      [0, 0, false],
      [7, 0, true],
      [7, 1, true],
    ])
  })

  it('counts distinct cities, online not a city', () => {
    const r = buildStageRecord(
      [],
      [
        at('1', '2026-01-01'),
        at('2', '2026-02-01'),
        at('3', '2026-03-01', { city: 'Rome' }),
        { ...at('4', '2026-03-02'), online: true, city: undefined, country: undefined },
      ],
      now
    )
    expect(r?.cities).toBe(2)
  })
})

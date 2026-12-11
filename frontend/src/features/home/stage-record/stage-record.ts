import type { Appearance, Talk } from '@/content/schema'
import { isUpcoming } from '@/lib/schedule'

/** Two calendar years, by quarter: enough to show cadence and repeats, small enough for 375px. */
export const YEARS_SHOWN = 2
const QUARTERS = 4

export type StageColumn = { year: number; quarter: number }

export type StageDot = {
  id: string
  event: string
  date: string
  language: Appearance['language']
  upcoming: boolean
  /** 0-based quarter column inside the window. */
  column: number
  /** 0-based position in the column's stack (same row, same quarter, by date). */
  stack: number
}

export type StageRow = {
  /** Talk slug, or `null` for sessions that are not a catalogue talk (panels, tables, one-offs). */
  slug: string | null
  title: string | null
  dots: StageDot[]
}

export type StageRecord = {
  columns: StageColumn[]
  rows: StageRow[]
  total: number
  /** Appearances dated before the window. */
  earlier: number
  firstYear: number
  cities: number
}

const yearOf = (iso: string) => Number(iso.slice(0, 4))
const quarterOf = (iso: string) => Math.floor((Number(iso.slice(5, 7)) - 1) / 3)

/**
 * The stage record: every appearance of the last two calendar years, one row per catalogue
 * talk (most given first), one column per quarter. Appearances of hidden or unknown talks,
 * and those with no talk, share a last "other sessions" row.
 */
export const buildStageRecord = (
  talks: readonly Talk[],
  appearances: readonly Appearance[],
  now: Date
): StageRecord | null => {
  if (appearances.length === 0) return null
  const dates = appearances.map((a) => a.date).sort()
  const lastYear = Math.max(now.getFullYear(), yearOf(dates[dates.length - 1] ?? ''))
  const startYear = lastYear - YEARS_SHOWN + 1
  const columns: StageColumn[] = Array.from({ length: YEARS_SHOWN * QUARTERS }, (_, i) => ({
    year: startYear + Math.floor(i / QUARTERS),
    quarter: (i % QUARTERS) + 1,
  }))

  const shown = new Map(talks.filter((t) => !t.hidden).map((t) => [t.slug, t.title]))
  const inWindow = appearances
    .filter((a) => yearOf(a.date) >= startYear)
    .sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0))

  const groups = new Map<string | null, StageDot[]>()
  for (const a of inWindow) {
    const slug = a.talk !== undefined && shown.has(a.talk) ? a.talk : null
    const column = (yearOf(a.date) - startYear) * QUARTERS + quarterOf(a.date)
    const dots = groups.get(slug) ?? []
    dots.push({
      id: a.id,
      event: a.event,
      date: a.date,
      language: a.language,
      upcoming: isUpcoming(a.date, now),
      column,
      stack: dots.filter((d) => d.column === column).length,
    })
    groups.set(slug, dots)
  }

  const latest = (dots: StageDot[]) => dots[dots.length - 1]?.date ?? ''
  const rows: StageRow[] = [...groups.entries()]
    .map(([slug, dots]) => ({
      slug,
      title: slug === null ? null : (shown.get(slug) ?? null),
      dots,
    }))
    .sort((x, y) => {
      if (x.slug === null) return 1
      if (y.slug === null) return -1
      return y.dots.length - x.dots.length || (latest(y.dots) > latest(x.dots) ? 1 : -1)
    })

  const cities = new Set(appearances.flatMap((a) => (a.city === undefined ? [] : [a.city])))
  return {
    columns,
    rows,
    total: appearances.length,
    earlier: appearances.length - inWindow.length,
    firstYear: yearOf(dates[0] ?? ''),
    cities: cities.size,
  }
}

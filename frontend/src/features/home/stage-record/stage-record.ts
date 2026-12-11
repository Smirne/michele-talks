import type { Appearance, Talk } from '@/content/schema'
import { isUpcoming } from '@/lib/schedule'

/** Two calendar years, by month: cadence at a glance, small enough for one Home sticker. */
export const MONTHS_SHOWN = 24

export type StripDot = {
  id: string
  event: string
  date: string
  language: Appearance['language']
  upcoming: boolean
  /** The published catalogue talk given, if any (hidden talks are not linked). */
  talk: { slug: string; title: string } | null
  /** 0-based month column inside the window. */
  column: number
  /** 0-based height in the column's stack (same month, by date), from the bottom. */
  stack: number
}

export type StageStrip = {
  startYear: number
  dots: StripDot[]
  /** Tallest stack, at least 1: the strip's height in dots. */
  height: number
  total: number
  firstYear: number
  cities: number
  /** The published talk given most often (all time), ties to the most recent. */
  top: { slug: string; title: string; count: number } | null
}

const yearOf = (iso: string) => Number(iso.slice(0, 4))
const monthOf = (iso: string) => Number(iso.slice(5, 7)) - 1

/**
 * The stage strip: every appearance of the last two calendar years as a dot in its month,
 * stacked when a month has several, plus the totals an organiser asks first.
 */
export const buildStageStrip = (
  talks: readonly Talk[],
  appearances: readonly Appearance[],
  now: Date
): StageStrip | null => {
  if (appearances.length === 0) return null
  const sorted = [...appearances].sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0))
  const lastYear = Math.max(now.getFullYear(), yearOf(sorted[sorted.length - 1]?.date ?? ''))
  const startYear = lastYear - MONTHS_SHOWN / 12 + 1

  const shown = new Map(talks.filter((t) => !t.hidden).map((t) => [t.slug, t.title]))
  const talkOf = (slug: string | undefined) => {
    const title = slug === undefined ? undefined : shown.get(slug)
    return slug === undefined || title === undefined ? null : { slug, title }
  }
  const perColumn = new Map<number, number>()
  const dots: StripDot[] = sorted
    .filter((a) => yearOf(a.date) >= startYear)
    .map((a) => {
      const column = (yearOf(a.date) - startYear) * 12 + monthOf(a.date)
      const stack = perColumn.get(column) ?? 0
      perColumn.set(column, stack + 1)
      return {
        id: a.id,
        event: a.event,
        date: a.date,
        language: a.language,
        upcoming: isUpcoming(a.date, now),
        talk: talkOf(a.talk),
        column,
        stack,
      }
    })

  const counts = new Map<string, { count: number; latest: string }>()
  for (const a of sorted) {
    if (a.talk === undefined || !shown.has(a.talk)) continue
    counts.set(a.talk, { count: (counts.get(a.talk)?.count ?? 0) + 1, latest: a.date })
  }
  const best = [...counts.entries()].sort(
    ([, x], [, y]) => y.count - x.count || (y.latest > x.latest ? 1 : -1)
  )[0]

  const cities = new Set(appearances.flatMap((a) => (a.city === undefined ? [] : [a.city])))
  return {
    startYear,
    dots,
    height: Math.max(1, ...perColumn.values()),
    total: appearances.length,
    firstYear: yearOf(sorted[0]?.date ?? ''),
    cities: cities.size,
    top:
      best === undefined
        ? null
        : { slug: best[0], title: shown.get(best[0]) ?? best[0], count: best[1].count },
  }
}

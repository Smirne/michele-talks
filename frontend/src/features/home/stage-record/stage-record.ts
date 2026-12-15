import type { Appearance, Talk } from '@/content/schema'
import { isUpcoming } from '@/lib/schedule'

/** The totals start here: before 2025 there is a single talk (the owner's call). */
export const FROM_YEAR = 2025

/** How wide a month with no appearance is, against 1 for a month with one: gaps stay visible
 * as time, without empty stretches taking most of the strip. */
export const EMPTY_MONTH_WIDTH = 0.3

/** The short name of a talk: its title before the first colon. */
export const shortTitle = (title: string): string => title.split(':')[0]?.trim() ?? title

export type StripDot = {
  id: string
  event: string
  date: string
  language: Appearance['language']
  upcoming: boolean
  /** The published catalogue talk given, if any (hidden talks are not linked), titled short,
   * as it was named at that event when it was given under another title. `lang` is the language
   * of that title: the appearance's for an event title, English for the catalogue's. */
  talk: { slug: string; title: string; lang: Appearance['language'] } | null
  /** 0-based month column inside the window. */
  column: number
  /** 0-based height in the column's stack (same month, by date), from the bottom. */
  stack: number
}

/** A calendar year of the strip: its first column, its month count and its total width. */
export type YearSpan = { year: number; startColumn: number; months: number; width: number }

export type StageStrip = {
  /** The calendar years the columns cover, each with its first column and month count. */
  years: YearSpan[]
  /** One width per month column: 1 with an appearance, `EMPTY_MONTH_WIDTH` without. */
  widths: number[]
  dots: StripDot[]
  /** Tallest stack, at least 1: the strip's height in dots. */
  height: number
  total: number
  firstYear: number
  /** Distinct cities of the appearances counted, in order of first visit (online is no city). */
  cities: string[]
  /** The published talk given most often since `FROM_YEAR`, ties to the most recent; short title. */
  top: { slug: string; title: string; count: number } | null
}

const yearOf = (iso: string) => Number(iso.slice(0, 4))
const monthOf = (iso: string) => Number(iso.slice(5, 7)) - 1
/** Months since year 0, so two dates subtract to a month distance. */
const monthIndex = (iso: string) => yearOf(iso) * 12 + monthOf(iso)

/**
 * The stage strip: every appearance since January of `FROM_YEAR` as a dot in its month, stacked
 * when a month has several, plus the totals an organiser asks first. The strip and the totals
 * cover the same span. Empty months are narrower. Totals count given appearances, not upcoming.
 */
export const buildStageStrip = (
  talks: readonly Talk[],
  appearances: readonly Appearance[],
  now: Date
): StageStrip | null => {
  // Talks only: a facilitated session (a working table) is on On stage, not in this record.
  const talkAppearances = appearances.filter((a) => a.facilitation !== true)
  if (talkAppearances.length === 0) return null
  const sorted = [...talkAppearances].sort((x, y) =>
    x.date < y.date ? -1 : x.date > y.date ? 1 : 0
  )
  const endIndex = Math.max(
    now.getFullYear() * 12 + now.getMonth(),
    monthIndex(sorted[sorted.length - 1]?.date ?? '')
  )
  const startIndex = FROM_YEAR * 12
  const filled = new Set(sorted.map((a) => monthIndex(a.date) - startIndex))
  const widths: number[] = []
  const years: YearSpan[] = []
  for (let i = startIndex; i <= endIndex; i++) {
    const width = filled.has(i - startIndex) ? 1 : EMPTY_MONTH_WIDTH
    widths.push(width)
    const year = Math.floor(i / 12)
    const last = years[years.length - 1]
    if (last?.year === year) {
      last.months += 1
      last.width += width
    } else years.push({ year, startColumn: i - startIndex, months: 1, width })
  }

  const shown = new Map(talks.filter((t) => !t.hidden).map((t) => [t.slug, t.title]))
  const talkOf = (a: Appearance): StripDot['talk'] => {
    const title = a.talk === undefined ? undefined : shown.get(a.talk)
    if (a.talk === undefined || title === undefined) return null
    return a.sessionTitle === undefined
      ? { slug: a.talk, title: shortTitle(title), lang: 'en' }
      : { slug: a.talk, title: shortTitle(a.sessionTitle), lang: a.language }
  }
  const perColumn = new Map<number, number>()
  const dots: StripDot[] = sorted
    .filter((a) => monthIndex(a.date) >= startIndex)
    .map((a) => {
      const column = monthIndex(a.date) - startIndex
      const stack = perColumn.get(column) ?? 0
      perColumn.set(column, stack + 1)
      return {
        id: a.id,
        event: a.event,
        date: a.date,
        language: a.language,
        upcoming: isUpcoming(a.date, now),
        talk: talkOf(a),
        column,
        stack,
      }
    })

  const given = sorted.filter((a) => yearOf(a.date) >= FROM_YEAR && !isUpcoming(a.date, now))
  const counts = new Map<string, { count: number; latest: string }>()
  for (const a of given) {
    if (a.talk === undefined || !shown.has(a.talk)) continue
    counts.set(a.talk, { count: (counts.get(a.talk)?.count ?? 0) + 1, latest: a.date })
  }
  const best = [...counts.entries()].sort(
    ([, x], [, y]) => y.count - x.count || (y.latest > x.latest ? 1 : -1)
  )[0]

  const cities = new Set(given.flatMap((a) => (a.city === undefined ? [] : [a.city])))
  return {
    years,
    widths,
    dots,
    height: Math.max(1, ...perColumn.values()),
    total: given.length,
    firstYear: FROM_YEAR,
    cities: [...cities],
    top:
      best === undefined
        ? null
        : { slug: best[0], title: shortTitle(shown.get(best[0]) ?? best[0]), count: best[1].count },
  }
}

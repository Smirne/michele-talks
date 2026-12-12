import type { Appearance, Talk } from '@/content/schema'

export type OtherTitle = { title: string; language: Appearance['language'] }

/**
 * The titles a talk was accepted and given under at events, other than its catalogue title:
 * derived from the appearances, so a title submitted to a CFP but never approved is not listed
 * and the list cannot drift from the rows. Newest first, each title once.
 */
export const pickOtherTitles = (
  talk: Talk,
  appearances: readonly Appearance[]
): OtherTitle[] => {
  const seen = new Set([talk.title])
  return [...appearances]
    .filter((a) => a.talk === talk.slug)
    .sort((x, y) => (x.date < y.date ? 1 : x.date > y.date ? -1 : 0))
    .flatMap((a) => {
      if (a.sessionTitle === undefined || seen.has(a.sessionTitle)) return []
      seen.add(a.sessionTitle)
      return [{ title: a.sessionTitle, language: a.language }]
    })
}

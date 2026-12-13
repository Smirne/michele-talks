import { formatDate, type ViewerCard } from '@/components/content'
import type { Appearance } from '@/content/schema'
import { t } from '@/i18n/t'
import { splitAppearances } from '@/lib/schedule'

/** One photo of the stage gallery, and where it comes from in `appearances.yaml`. */
export type GalleryPhoto = ViewerCard & { caption: string; appearance: string; card: number }

/** A photo named by its appearance id and its index in that appearance's `cards`. */
export type PhotoRef = { appearance: string; card: number }

/** "<event> · <date>", e.g. "Cloud Day 2026 · 18 Nov 2026". */
export const stageCaption = (a: Pick<Appearance, 'event' | 'date'>): string =>
  t('common.stage.caption', { event: a.event, date: formatDate(a.date) })

/** Every `stage: true` photo of past appearances, newest appearance first. */
export const stageGallery = (
  appearances: readonly Appearance[],
  now: Date = new Date()
): GalleryPhoto[] =>
  splitAppearances(appearances, now).past.flatMap((a) =>
    (a.cards ?? []).flatMap((c, card) =>
      c.stage === true
        ? [
            {
              url: c.url,
              width: c.width,
              height: c.height,
              alt: c.alt ?? t('content.card.alt', { event: a.event }),
              credit: c.credit,
              caption: stageCaption(a),
              appearance: a.id,
              card,
            },
          ]
        : []
    )
  )

/** Index of the referenced photo in the gallery, or -1 when it is not one of its photos. */
export const galleryIndex = (gallery: readonly GalleryPhoto[], ref: PhotoRef): number =>
  gallery.findIndex((p) => p.appearance === ref.appearance && p.card === ref.card)

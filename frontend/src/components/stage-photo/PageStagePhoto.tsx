import defaultContent from 'virtual:content'
import type { Appearance } from '@/content/schema'
import { t } from '@/i18n/t'
import { galleryIndex, stageCaption, stageGallery } from './gallery'
import { STAGE_PHOTOS } from './photos'
import { StagePhoto } from './StagePhoto'

type Props = {
  page: keyof typeof STAGE_PHOTOS
  /** Injected by tests; the published content otherwise. */
  appearances?: readonly Appearance[]
  now?: Date
}

/**
 * A page's stage photo, opening the stage gallery at the same photo. When the photo it names
 * is not in the gallery (test fixtures), it is shown alone, without caption.
 */
export const PageStagePhoto = ({ page, appearances = defaultContent.appearances, now }: Props) => {
  const { from, captioned, ...photo } = STAGE_PHOTOS[page]
  const photos = stageGallery(appearances, now)
  const start = galleryIndex(photos, from)
  const source = appearances.find((a) => a.id === from.appearance)
  return (
    <StagePhoto
      {...photo}
      alt={t(`common.stage.alt.${page}`)}
      caption={
        captioned === true && start >= 0 && source !== undefined ? stageCaption(source) : undefined
      }
      gallery={start >= 0 ? { photos, start } : undefined}
    />
  )
}

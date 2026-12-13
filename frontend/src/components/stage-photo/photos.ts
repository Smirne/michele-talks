import betterSoftware from '@/assets/stage/contact-better-software-2026.webp'
import devoxxOnStage from '@/assets/stage/history-devoxx-belgium-2026.webp'
import devoxx from '@/assets/stage/talks-devoxx-belgium-2026.webp'
import type { Credit } from '@/content/schema'
import type { PhotoRef } from './gallery'

type StagePhotoEntry = {
  src: string
  /** Pixel size of the file, for the img width/height attributes. */
  width: number
  height: number
  credit?: Credit
  fit?: 'crop' | 'whole'
  /** The uncropped original, linked under a crop (the licence of the Devoxx photos asks for it). */
  fullUrl?: string
  /** The same photo in the stage gallery; clicking the page photo opens the gallery there. */
  from: PhotoRef
  /** Show "<event> · <date>" of `from` under the photo. */
  captioned?: boolean
}

/** Licence and author of the Devoxx Belgium photos (Flickr account bejug, CC BY-NC-ND 4.0). */
export const devoxxCredit = (photoId: string): Credit => ({
  by: 'Devoxx Belgium (BeJUG)',
  url: `https://www.flickr.com/photos/bejug/${photoId}/`,
  licence: 'CC BY-NC-ND 4.0',
  licenceUrl: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
})

/**
 * Stage photos by page. On stage uses a crop of a Devoxx Belgium photo (CC BY-NC-ND): cropping
 * is an adaptation, so it is used with the photographer's OK, credited and linked to the full
 * photo. Contact's Better Software photo is credited to GrUSP, the conference organiser.
 */
export const STAGE_PHOTOS: Record<'talks' | 'history' | 'contact', StagePhotoEntry> = {
  // CC BY-NC-ND: shown whole and only resized, never cropped.
  talks: {
    src: devoxx,
    width: 1600,
    height: 884,
    credit: devoxxCredit('55580685219'),
    fit: 'whole',
    from: { appearance: 'devoxx-belgium-2026', card: 0 },
  },
  history: {
    src: devoxxOnStage,
    width: 720,
    height: 480,
    credit: devoxxCredit('55580633743'),
    fullUrl: 'https://www.flickr.com/photos/bejug/55580633743/',
    from: { appearance: 'devoxx-belgium-2026', card: 1 },
    captioned: true,
  },
  contact: {
    src: betterSoftware,
    width: 720,
    height: 480,
    credit: { by: 'GrUSP' },
    from: { appearance: 'better-software-2026', card: 3 },
  },
}

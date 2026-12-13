import { CardViewer, type ViewerCard } from '@/components/content'
import { CreditLine } from '@/components/credit'
import type { Credit } from '@/content/schema'
import { t } from '@/i18n/t'
import styles from './StagePhoto.module.css'

type Props = {
  src: string
  /** Describes the photo; never empty (a stage photo is content, not decoration). */
  alt: string
  /** Pixel size of the file, for the width/height attributes. */
  width?: number | undefined
  height?: number | undefined
  /** Photographer or source, shown under the photo when known. */
  credit?: Credit | undefined
  /**
   * `crop` fills the 3:2 header frame; `whole` shows the full image, for licences that forbid
   * derivatives (e.g. CC BY-ND), where cropping would be an adaptation.
   */
  fit?: 'crop' | 'whole' | undefined
  /** The uncropped original; linked in the caption when the photo shown is a crop. */
  fullUrl?: string | undefined
  /** Where and when the photo was taken ("<event> · <date>"), shown above the credit. */
  caption?: string | undefined
  /** The stage photos the photo opens, starting at `start`. Without it the photo is static. */
  gallery?: { photos: ViewerCard[]; start: number } | undefined
  className?: string | undefined
}

/** A photo from the stage, with an optional caption and credit; it may open the gallery. */
export const StagePhoto = ({
  src,
  alt,
  width,
  height,
  credit,
  fit = 'crop',
  fullUrl,
  caption,
  gallery,
  className,
}: Props) => {
  const img = (
    <img
      src={src}
      alt={alt}
      {...(width === undefined || height === undefined ? {} : { width, height })}
      className={[styles.img, fit === 'whole' ? styles.whole : undefined].filter(Boolean).join(' ')}
    />
  )
  const hasCaption = caption !== undefined || credit !== undefined || fullUrl !== undefined
  return (
    <figure className={[styles.figure, className].filter(Boolean).join(' ')}>
      {gallery === undefined ? (
        img
      ) : (
        <CardViewer
          cards={gallery.photos}
          start={gallery.start}
          label={t('common.stage.gallery')}
          triggerClassName={styles.open}
        >
          {img}
          <span className={styles.srOnly}>{t('common.stage.open')}</span>
        </CardViewer>
      )}
      {hasCaption && (
        <figcaption className={styles.captionBlock}>
          {caption !== undefined && <span className={styles.caption}>{caption}</span>}
          {(credit !== undefined || fullUrl !== undefined) && (
            <span className={styles.credit}>
              {credit !== undefined && <CreditLine credit={credit} />}
              {credit !== undefined && fullUrl !== undefined && t('common.credit.separator')}
              {fullUrl !== undefined && <a href={fullUrl}>{t('common.credit.fullPhoto')}</a>}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  )
}

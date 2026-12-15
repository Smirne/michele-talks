import { useState } from 'react'
import styles from './ProfilePhoto.module.css'

type Props = {
  src: string
  alt: string
  name: string
  aspect?: '4/5' | '1/1'
  /** Pixel size of `src`, for the width/height attributes. */
  size?: { width: number; height: number } | undefined
  /** A smaller copy and its pixel width, offered through srcset. */
  small?: { src: string; width: number } | undefined
  /** How wide the photo is shown, for srcset (e.g. "180px"). */
  sizes?: string | undefined
  /** The page's largest image above the fold: fetch it before other images (fetchpriority). */
  priority?: boolean
}

const monogram = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

/**
 * The speaker's photo in a box that reserves its aspect ratio (4:5 by default, 1:1 for a square source), so nothing shifts while
 * it loads. If the image fails, the monogram takes its place and keeps the alt text.
 */
export const ProfilePhoto = ({
  src,
  alt,
  name,
  aspect = '4/5',
  size,
  small,
  sizes,
  priority = false,
}: Props) => {
  const [failed, setFailed] = useState(false)
  return (
    <div className={styles.box} data-aspect={aspect}>
      {failed ? (
        <div className={styles.monogram} role="img" aria-label={alt}>
          {monogram(name)}
        </div>
      ) : (
        <img
          className={styles.image}
          src={src}
          alt={alt}
          {...(priority ? { fetchPriority: 'high' as const } : {})}
          {...(size === undefined ? {} : { width: size.width, height: size.height })}
          {...(small === undefined || size === undefined
            ? {}
            : {
                srcSet: `${small.src} ${String(small.width)}w, ${src} ${String(size.width)}w`,
                ...(sizes === undefined ? {} : { sizes }),
              })}
          onError={() => {
            setFailed(true)
          }}
        />
      )}
    </div>
  )
}

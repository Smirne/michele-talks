import { type ReactNode, useEffect, useRef, useState } from 'react'
import { CreditLine } from '@/components/credit'
import type { Credit } from '@/content/schema'
import { t } from '@/i18n/t'
import styles from './CardViewer.module.css'

export type ViewerCard = {
  url: string
  width?: number | undefined
  height?: number | undefined
  /** A smaller copy for the thumbnail button; `url` is used when absent. */
  thumb?: { url: string; width: number; height: number } | undefined
  alt: string
  credit?: Credit | undefined
  /** A line shown above the credit, e.g. "<event> · <date>". */
  caption?: string | undefined
}

/** The width/height attributes, when the card's pixel size is known. */
const dims = (c: { width?: number | undefined; height?: number | undefined }) =>
  c.width === undefined || c.height === undefined ? {} : { width: c.width, height: c.height }

type Props = {
  /** At least one card; the first is the thumbnail. `alt` is already resolved. */
  cards: ViewerCard[]
  /** Accessible name of the dialog. */
  label: string
  /** The card the dialog opens at (default the first). */
  start?: number | undefined
  /** What the button shows instead of the first card's thumbnail. */
  children?: ReactNode
  /** Class of the button, replacing the thumbnail style. */
  triggerClassName?: string | undefined
}

/**
 * A button (by default a thumbnail of the first card) that opens the cards in a native
 * modal `<dialog>`, with previous/next when there are several.
 */
export const CardViewer = ({ cards, label, start = 0, children, triggerClassName }: Props) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const thumbRef = useRef<HTMLButtonElement>(null)
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const first = cards[0]
  const current = cards[index] ?? first

  // Fetch the neighbours while a card is shown, so previous/next swap photo and caption together.
  useEffect(() => {
    if (!open || cards.length < 2) return
    for (const delta of [1, -1]) {
      const card = cards[(index + delta + cards.length) % cards.length]
      if (card !== undefined) new Image().src = card.url
    }
  }, [open, index, cards])

  if (first === undefined || current === undefined) return null

  const show = (delta: number) => {
    setIndex((i) => (i + delta + cards.length) % cards.length)
  }

  return (
    <>
      <button
        type="button"
        ref={thumbRef}
        className={triggerClassName ?? styles.thumb}
        onClick={() => {
          setIndex(start)
          setOpen(true)
          dialogRef.current?.showModal()
        }}
      >
        {children ?? (
          <img
            src={first.thumb?.url ?? first.url}
            alt={first.alt}
            className={styles.thumbImage}
            loading="lazy"
            {...dims(first.thumb ?? first)}
          />
        )}
      </button>
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label={label}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            dialogRef.current?.close()
          } else if (cards.length > 1 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
            event.preventDefault()
            show(event.key === 'ArrowRight' ? 1 : -1)
          }
        }}
        onClose={() => {
          setOpen(false)
          thumbRef.current?.focus()
        }}
      >
        {/* Keyed by url: a new element, so the previous photo never shows under the next caption. */}
        {open && (
          <img
            key={current.url}
            src={current.url}
            alt={current.alt}
            className={styles.full}
            {...dims(current)}
          />
        )}
        {open && current.caption !== undefined && (
          <p className={styles.caption}>{current.caption}</p>
        )}
        {open && current.credit !== undefined && (
          <p className={styles.credit}>
            <CreditLine credit={current.credit} />
          </p>
        )}
        <div className={styles.controls}>
          {cards.length > 1 && (
            <>
              <button
                type="button"
                className={styles.control}
                onClick={() => {
                  show(-1)
                }}
              >
                {t('content.card.previous')}
              </button>
              <span className={styles.position}>
                {t('content.card.position', { n: index + 1, total: cards.length })}
              </span>
              <button
                type="button"
                className={styles.control}
                onClick={() => {
                  show(1)
                }}
              >
                {t('content.card.next')}
              </button>
            </>
          )}
          <button
            type="button"
            className={styles.control}
            onClick={() => {
              dialogRef.current?.close()
            }}
          >
            {t('content.card.close')}
          </button>
        </div>
      </dialog>
    </>
  )
}

import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { formatDate } from '@/components/content'
import type { Appearance, Talk } from '@/content/schema'
import { t } from '@/i18n/t'
import { buildStageStrip, type StripDot } from './stage-record'
import styles from './StageRecord.module.css'

type Props = {
  talks: readonly Talk[]
  appearances: readonly Appearance[]
  now: Date
}

const dotClass = (language: Appearance['language'], upcoming: boolean) =>
  [styles.dot, language === 'en' ? styles.en : styles.it, upcoming ? styles.upcoming : '']
    .filter(Boolean)
    .join(' ')

/** Tooltip side: open to the right near the left edge, to the left near the right edge.
 * `at` is the column's centre as a share of the strip's width, 0 to 1. */
const tipSide = (at: number) => (at < 0.25 ? styles.tipStart : at >= 0.75 ? styles.tipEnd : '')

/** Each column's centre as a share of the strip's width, from the column widths. */
const centres = (widths: readonly number[]): number[] => {
  const total = widths.reduce((sum, w) => sum + w, 0)
  let before = 0
  return widths.map((w) => {
    const at = (before + w / 2) / total
    before += w
    return at
  })
}

const Dot = ({ dot, height, at }: { dot: StripDot; height: number; at: number }) => {
  const details = t(dot.upcoming ? 'home.stage.dotUpcoming' : 'home.stage.dot', {
    event: dot.event,
    date: formatDate(dot.date),
    language: t(`content.language.${dot.language}`),
  })
  // The talk's title keeps its own language, so a screen reader pronounces an Italian title in Italian.
  const label =
    dot.talk === null ? (
      details
    ) : (
      <>
        <span lang={dot.talk.lang}>{t('home.stage.dotTalk', { talk: dot.talk.title })}</span>{' '}
        {details}
      </>
    )
  const tip = (
    <span className={[styles.tip, tipSide(at)].filter(Boolean).join(' ')} aria-hidden="true">
      {dot.talk !== null && (
        <strong className={styles.tipTalk} lang={dot.talk.lang}>
          {dot.talk.title}
        </strong>
      )}
      {t('home.stage.tip', { event: dot.event, date: formatDate(dot.date) })}
    </span>
  )
  return (
    <li className={styles.cell} style={{ gridColumn: dot.column + 1, gridRow: height - dot.stack }}>
      {dot.talk === null ? (
        <span className={dotClass(dot.language, dot.upcoming)}>
          <span className={styles.srOnly}>{label}</span>
        </span>
      ) : (
        // 10px dots with a 5px ::after pad; 14px dots 24px apart on touch screens. Across, a month
        // column still caps the target below WCAG 2.5.8's 24px on phones (specs/006 Non-goals).
        <Link
          to="/talks/$slug"
          params={{ slug: dot.talk.slug }}
          className={[dotClass(dot.language, dot.upcoming), styles.dotLink].join(' ')}
        >
          <span className={styles.srOnly}>{label}</span>
        </Link>
      )}
      {tip}
    </li>
  )
}

/** How many event cards the lid carries, most recent first. */
const LID_STICKERS = 5

/** The first card of each past appearance that has one, most recent first. */
const lidStickers = (appearances: readonly Appearance[], now: Date) =>
  appearances
    .filter((a) => new Date(a.date) < now && a.cards !== undefined && a.cards.length > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, LID_STICKERS)
    .flatMap((a) => {
      const card = a.cards?.[0]
      return card === undefined ? [] : [{ id: a.id, card }]
    })

/**
 * The talks graph (spike 006), Home size: one strip since the totals' first year, a dot per
 * appearance stacked by month (shape and colour give the language), and the totals an
 * organiser asks first. The dots are a list whose items name event, date and language.
 */
export const StageRecord = ({ talks, appearances, now }: Props) => {
  const strip = buildStageStrip(talks, appearances, now)
  if (strip === null) return null
  const { years } = strip
  const at = centres(strip.widths)
  const stickers = lidStickers(appearances, now)
  const gridStyle = {
    '--columns': strip.widths.map((w) => `minmax(0, ${String(w)}fr)`).join(' '),
    '--height': strip.height,
  } as CSSProperties

  return (
    <section className={styles.record} aria-labelledby="stage-record">
      <h2 id="stage-record" className={styles.title}>
        {t('home.stage.title')}
      </h2>
      <p className={styles.summary}>
        {t('home.stage.summaryStart', { total: strip.total })}
        {/* The cities as a tooltip: on hover, and on keyboard focus for the description. */}
        <span className={styles.cities} tabIndex={0} aria-describedby="stage-cities">
          {t('home.stage.cities', { count: strip.cities.length })}
          <span
            id="stage-cities"
            role="tooltip"
            className={[styles.tip, styles.tipStart].join(' ')}
          >
            {strip.cities.join(', ')}
          </span>
        </span>
        {t('home.stage.summaryEnd', { firstYear: strip.firstYear })}
        {strip.top !== null && (
          <>
            {' '}
            {t('home.stage.top')}{' '}
            <Link to="/talks/$slug" params={{ slug: strip.top.slug }} className={styles.link}>
              {strip.top.title}
            </Link>
            {t('home.stage.topCount', { count: strip.top.count })}
          </>
        )}
      </p>

      {/* The laptop lid's stickers: decorative, as the dots below name every appearance. */}
      {stickers.length > 0 && (
        <ul className={styles.stickers} aria-hidden="true">
          {stickers.map(({ id, card }) => (
            <li key={id} className={styles.sticker}>
              <img
                src={card.thumb?.url ?? card.url}
                width={card.thumb?.width ?? card.width}
                height={card.thumb?.height ?? card.height}
                alt=""
                loading="lazy"
                decoding="async"
                className={styles.stickerImage}
              />
            </li>
          ))}
        </ul>
      )}

      <div className={styles.chart} style={gridStyle}>
        <ul
          className={styles.strip}
          aria-label={t('home.stage.strip', {
            from: String(years[0]?.year),
            to: String(years[years.length - 1]?.year),
          })}
        >
          {years.slice(1).map((y) => (
            <li
              key={y.year}
              aria-hidden="true"
              className={styles.yearLine}
              style={{ gridColumn: y.startColumn + 1, gridRow: '1 / -1' }}
            />
          ))}
          {strip.dots.map((dot) => (
            <Dot key={dot.id} dot={dot} height={strip.height} at={at[dot.column] ?? 0.5} />
          ))}
        </ul>
        <div className={styles.years} aria-hidden="true">
          {years.map((y) => (
            <span
              key={y.year}
              className={y.startColumn > 0 ? styles.yearStart : undefined}
              style={{ gridColumn: `${String(y.startColumn + 1)} / span ${String(y.months)}` }}
            >
              {/* A year narrower than two full months has no room for its label. */}
              {y.width >= 2 ? y.year : ''}
            </span>
          ))}
        </div>
      </div>

      <p className={styles.legend} aria-hidden="true">
        <span className={styles.legendItem}>
          <span className={dotClass('en', false)} />
          {t('content.language.en')}
        </span>
        <span className={styles.legendItem}>
          <span className={dotClass('it', false)} />
          {t('content.language.it')}
        </span>
        <span className={styles.legendItem}>
          <span className={dotClass('it', true)} />
          {t('home.stage.legend.upcoming')}
        </span>
      </p>
    </section>
  )
}

import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { formatDate } from '@/components/content'
import type { Appearance, Talk } from '@/content/schema'
import { t } from '@/i18n/t'
import { buildStageStrip, MONTHS_SHOWN, type StripDot } from './stage-record'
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

/** Tooltip side: open to the right near the left edge, to the left near the right edge. */
const tipSide = (column: number, months: number) =>
  column < months / 4 ? styles.tipStart : column >= (months * 3) / 4 ? styles.tipEnd : ''

const Dot = ({ dot, height, months }: { dot: StripDot; height: number; months: number }) => {
  const details = t(dot.upcoming ? 'home.stage.dotUpcoming' : 'home.stage.dot', {
    event: dot.event,
    date: formatDate(dot.date),
    language: t(`content.language.${dot.language}`),
  })
  const label =
    dot.talk === null ? details : t('home.stage.dotTalk', { talk: dot.talk.title, details })
  const tip = (
    <span
      className={[styles.tip, tipSide(dot.column, months)].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      {dot.talk !== null && <strong className={styles.tipTalk}>{dot.talk.title}</strong>}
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

/**
 * The talks graph (spike 006), Home size: one strip of the last two years, a dot per
 * appearance stacked by month (shape and colour give the language), and the totals an
 * organiser asks first. The dots are a list whose items name event, date and language.
 */
export const StageRecord = ({ talks, appearances, now }: Props) => {
  const strip = buildStageStrip(talks, appearances, now)
  if (strip === null) return null
  const { years } = strip
  const gridStyle = { '--months': MONTHS_SHOWN, '--height': strip.height } as CSSProperties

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
            <Dot key={dot.id} dot={dot} height={strip.height} months={MONTHS_SHOWN} />
          ))}
        </ul>
        <div className={styles.years} aria-hidden="true">
          {years.map((y) => (
            <span
              key={y.year}
              className={y.startColumn > 0 ? styles.yearStart : undefined}
              style={{ gridColumn: `${String(y.startColumn + 1)} / span ${String(y.months)}` }}
            >
              {/* A year with under three months shown has no room for its label. */}
              {y.months >= 3 ? y.year : ''}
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

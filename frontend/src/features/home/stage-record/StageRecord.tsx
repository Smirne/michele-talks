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

const Dot = ({ dot, height }: { dot: StripDot; height: number }) => {
  const label = t(dot.upcoming ? 'home.stage.dotUpcoming' : 'home.stage.dot', {
    event: dot.event,
    date: formatDate(dot.date),
    language: t(`content.language.${dot.language}`),
  })
  return (
    <li
      className={dotClass(dot.language, dot.upcoming)}
      style={{ gridColumn: dot.column + 1, gridRow: height - dot.stack }}
      title={label}
    >
      <span className={styles.srOnly}>{label}</span>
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
  const years = [strip.startYear, strip.startYear + 1]
  const gridStyle = { '--months': MONTHS_SHOWN, '--height': strip.height } as CSSProperties

  return (
    <section className={styles.record} aria-labelledby="stage-record">
      <h2 id="stage-record" className={styles.title}>
        {t('home.stage.title')}
      </h2>
      <p className={styles.summary}>
        {t('home.stage.summary', {
          total: strip.total,
          cities: strip.cities,
          firstYear: strip.firstYear,
        })}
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
            from: String(years[0]),
            to: String(years[1]),
          })}
        >
          {strip.dots.map((dot) => (
            <Dot key={dot.id} dot={dot} height={strip.height} />
          ))}
        </ul>
        <div className={styles.years} aria-hidden="true">
          {years.map((year) => (
            <span key={year}>{year}</span>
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

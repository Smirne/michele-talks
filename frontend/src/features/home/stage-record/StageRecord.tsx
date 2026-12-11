import { Link } from '@tanstack/react-router'
import { formatDate } from '@/components/content'
import type { Appearance, Talk } from '@/content/schema'
import { t } from '@/i18n/t'
import { buildStageRecord, type StageDot } from './stage-record'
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

const Dot = ({ dot }: { dot: StageDot }) => {
  const label = t(dot.upcoming ? 'home.stage.dotUpcoming' : 'home.stage.dot', {
    event: dot.event,
    date: formatDate(dot.date),
    language: t(`content.language.${dot.language}`),
  })
  return (
    <li
      className={dotClass(dot.language, dot.upcoming)}
      style={{ gridColumn: dot.column + 1, gridRow: dot.stack + 1 }}
      title={label}
    >
      <span aria-hidden="true">{dot.language.toUpperCase()}</span>
      <span className={styles.srOnly}>{label}</span>
    </li>
  )
}

/**
 * The talks graph (spike 006): a stage record. One row per talk, one dot per appearance, by
 * quarter over the last two years. The markup is the text alternative: rows and dots are
 * lists, each dot carries its event, date and language as text. No chart library.
 */
export const StageRecord = ({ talks, appearances, now }: Props) => {
  const record = buildStageRecord(talks, appearances, now)
  if (record === null) return null
  const { columns, rows } = record
  const years = [...new Set(columns.map((c) => c.year))]

  return (
    <section className={styles.record} aria-labelledby="stage-record">
      <h2 id="stage-record" className={styles.title}>
        {t('home.stage.title')}
      </h2>
      <p className={styles.summary}>
        {t('home.stage.summary', {
          total: record.total,
          cities: record.cities,
          firstYear: record.firstYear,
        })}
      </p>
      <p className={styles.legend} aria-hidden="true">
        <span className={styles.legendItem}>
          <span className={dotClass('en', false)}>{'en'.toUpperCase()}</span>
          {t('content.language.en')}
        </span>
        <span className={styles.legendItem}>
          <span className={dotClass('it', false)}>{'it'.toUpperCase()}</span>
          {t('content.language.it')}
        </span>
        <span className={styles.legendItem}>
          <span className={dotClass('it', true)} />
          {t('home.stage.legend.upcoming')}
        </span>
      </p>

      <div className={styles.chart}>
        <div className={styles.axis} aria-hidden="true">
          <div className={styles.years}>
            {years.map((year) => (
              <span key={year}>{year}</span>
            ))}
          </div>
          <div className={styles.quarters}>
            {columns.map((c) => (
              <span key={`${String(c.year)}-${String(c.quarter)}`}>
                {t('home.stage.quarter', { n: c.quarter })}
              </span>
            ))}
          </div>
        </div>

        <ul className={styles.rows}>
          {rows.map((row) => (
            <li key={row.slug ?? 'other'} className={styles.row}>
              <p className={styles.rowTitle}>
                {row.slug !== null && row.title !== null ? (
                  <Link to="/talks/$slug" params={{ slug: row.slug }} className={styles.link}>
                    {row.title}
                  </Link>
                ) : (
                  <span>{t('home.stage.other')}</span>
                )}{' '}
                <span className={styles.count} aria-hidden="true">
                  {t('home.stage.count', { count: row.dots.length })}
                </span>
                <span className={styles.srOnly}>
                  {t('home.stage.countLabel', { count: row.dots.length })}
                </span>
              </p>
              <ul className={styles.track}>
                {row.dots.map((dot) => (
                  <Dot key={dot.id} dot={dot} />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      {record.earlier > 0 && (
        <p className={styles.earlier}>
          {t('home.stage.earlier', { count: record.earlier, firstYear: record.firstYear })}
        </p>
      )}
    </section>
  )
}

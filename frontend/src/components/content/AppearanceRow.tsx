import { Link } from '@tanstack/react-router'
import { t } from '@/i18n/t'
import { CardViewer } from './CardViewer'
import { formatCoHosts, formatDate } from './format'
import { LanguageBadge } from './LanguageBadge'
import { ResourceLink } from './ResourceLink'
import type { Appearance } from './types'
import { NEW_TAB } from './new-tab'
import styles from './AppearanceRow.module.css'

type Props = {
  appearance: Appearance
  /** Catalogue title of `appearance.talk`; the caller looks it up. Falls back to the event. */
  talkTitle?: string
  /** False on the talk's own page: the title is shown as text, not as a link to that page. */
  linkTalk?: boolean
}

const placeOf = (a: Appearance): string =>
  a.city !== undefined && a.country !== undefined
    ? t('content.appearance.place', { city: a.city, country: a.country })
    : t('content.appearance.online')

/**
 * One appearance as a timetable row: date | what | where. Renders an `li`; the caller
 * supplies the `ul`. The row carries lang of the appearance (the language it was given in);
 * badge, resource links and place are interface text and reset to English.
 */
export const AppearanceRow = ({ appearance: a, talkTitle, linkTalk = true }: Props) => {
  const resources = a.resources ?? []
  return (
    <li className={styles.row} lang={a.language}>
      <time className={styles.date} dateTime={a.date} lang="en">
        {formatDate(a.date)}
      </time>
      <div className={styles.main}>
        <p className={styles.event}>{a.event}</p>
        {/* The title used at that event links to the catalogue talk it was a version of,
            except on that talk's own page. */}
        {a.talk !== undefined ? (
          <p className={styles.talk}>
            {linkTalk ? (
              <Link to="/talks/$slug" params={{ slug: a.talk }} className={styles.link}>
                {a.sessionTitle ?? talkTitle ?? a.event}
              </Link>
            ) : (
              (a.sessionTitle ?? talkTitle ?? a.event)
            )}
          </p>
        ) : (
          a.sessionTitle !== undefined && <p className={styles.session}>{a.sessionTitle}</p>
        )}
        {a.coHosts !== undefined && (
          <p className={styles.session} lang="en">
            {formatCoHosts(a.coHosts)}
          </p>
        )}
        {a.note !== undefined && <p className={styles.note}>{a.note}</p>}
        {(a.eventUrl !== undefined || resources.length > 0) && (
          <ul className={styles.links}>
            {a.eventUrl !== undefined && (
              <li>
                <a
                  href={a.eventUrl}
                  className={styles.link}
                  lang="en"
                  {...NEW_TAB}
                  aria-label={t('common.newTab', { label: t('content.appearance.eventPage') })}
                >
                  {t('content.appearance.eventPage')}
                </a>
              </li>
            )}
            {resources.map((r) => (
              <li key={`${r.type}-${r.language}-${r.url}`}>
                <ResourceLink resource={r} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={styles.where} lang="en">
        <LanguageBadge language={a.language} /> <span>{placeOf(a)}</span>
        {a.cards !== undefined && a.cards.length > 0 && (
          <CardViewer
            cards={a.cards.map((c) => ({
              url: c.url,
              width: c.width,
              height: c.height,
              thumb: c.thumb,
              alt: c.alt ?? t('content.card.alt', { event: a.event }),
              credit: c.credit,
            }))}
            label={t('content.card.dialog', { event: a.event })}
          />
        )}
      </div>
    </li>
  )
}

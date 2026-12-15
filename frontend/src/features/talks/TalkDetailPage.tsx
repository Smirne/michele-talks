import defaultContent from 'virtual:content'
import { Link } from '@tanstack/react-router'
import {
  AppearanceRow,
  LanguageBadge,
  NEW_TAB,
  TopicTags,
  formatDuration,
  formatLevel,
  formatNames,
} from '@/components/content'
import { PageHeader } from '@/components/layout'
import type { Appearance, Talk } from '@/content/schema'
import { t } from '@/i18n/t'
import { splitAppearances } from '@/lib/schedule'
import { abstractBlocks } from './abstract-blocks'
import { pickOtherTitles } from './other-titles'
import { TalkAside } from './TalkAside'
import styles from './TalkDetailPage.module.css'

type ViewProps = {
  talk: Talk
  /** All published appearances; the view keeps the ones for this talk. */
  appearances: readonly Appearance[]
  /** Injected by tests; the visitor's current time otherwise. */
  now?: Date
  /** The speaker's address for the invitation; the published profile's by default. */
  email?: string
}

export const TalkDetailView = ({
  talk,
  appearances,
  now = new Date(),
  email = defaultContent.profile.email,
}: ViewProps) => {
  const { upcoming, past } = splitAppearances(
    appearances.filter((a) => a.talk === talk.slug),
    now
  )
  const italianOnly = talk.languages.every((l) => l === 'it')
  const alsoGivenAs = pickOtherTitles(talk, appearances)
  const groups = [
    { id: 'upcoming', title: t('talks.detail.upcoming'), rows: upcoming },
    { id: 'past', title: t('talks.detail.past'), rows: past },
  ].filter((g) => g.rows.length > 0)

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <PageHeader title={talk.title} size="compact" />
        {!talk.offered && <p className={styles.retired}>{t('talks.detail.noLongerOffered')}</p>}
        {/* The facts an organiser checks first, each with its label. */}
        <dl className={styles.meta}>
          <div className={styles.fact}>
            <dt>{t('talks.detail.facts.duration')}</dt>
            <dd>{formatDuration(talk.durationMinutes)}</dd>
          </div>
          <div className={styles.fact}>
            <dt>{t('talks.detail.facts.level')}</dt>
            <dd>{formatLevel(talk.level)}</dd>
          </div>
          <div className={styles.fact}>
            <dt>{t('talks.detail.facts.format')}</dt>
            <dd>{t(`content.format.${talk.format}` as const)}</dd>
          </div>
          <div className={styles.fact}>
            <dt>
              {talk.languages.length > 1
                ? t('talks.detail.facts.languages')
                : t('talks.detail.facts.language')}
            </dt>
            <dd className={styles.badges}>
              {talk.languages.map((l) => (
                <LanguageBadge key={l} language={l} />
              ))}
            </dd>
          </div>
          {talk.coHosts !== undefined && (
            <div className={styles.fact}>
              <dt>{t('talks.detail.facts.coHosts')}</dt>
              <dd>{formatNames(talk.coHosts)}</dd>
            </div>
          )}
        </dl>
        <TopicTags topics={talk.topics} />
      </div>
      <div className={styles.aside}>
        <TalkAside talk={talk} appearances={appearances} email={email} />
      </div>
      <div className={styles.body}>
        {talk.note !== undefined && <p className={styles.note}>{talk.note}</p>}

        {talk.audience !== undefined && (
          <section className={styles.section} aria-labelledby="talk-audience">
            <h2 id="talk-audience" className={styles.sectionHeading}>
              {t('talks.detail.audience')}
            </h2>
            <p className={styles.audience}>{talk.audience}</p>
          </section>
        )}

        <section className={styles.section} aria-labelledby="talk-abstract">
          <h2 id="talk-abstract" className={styles.sectionHeading}>
            {t('talks.detail.abstract')}
          </h2>
          <div className={styles.abstract} {...(italianOnly ? { lang: 'it' } : {})}>
            {talk.abstract.flatMap((paragraph, p) =>
              abstractBlocks(paragraph).map((block, b) =>
                block.kind === 'text' ? (
                  <p key={`${String(p)}-${String(b)}`}>{block.text}</p>
                ) : (
                  <ul key={`${String(p)}-${String(b)}`} className={styles.abstractList}>
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )
              )
            )}
          </div>
        </section>

        {talk.takeaways !== undefined && (
          <section className={styles.section} aria-labelledby="talk-takeaways">
            <h2 id="talk-takeaways" className={styles.sectionHeading}>
              {t('talks.detail.takeaways')}
            </h2>
            <ul className={styles.takeaways} {...(italianOnly ? { lang: 'it' } : {})}>
              {talk.takeaways.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        )}

        {talk.links !== undefined && talk.links.length > 0 && (
          <section className={styles.section} aria-labelledby="talk-links">
            <h2 id="talk-links" className={styles.sectionHeading}>
              {t('talks.detail.links')}
            </h2>
            <ul className={styles.also}>
              {talk.links.map((l) => (
                <li key={l.url}>
                  <a
                    href={l.url}
                    className={styles.link}
                    {...NEW_TAB}
                    aria-label={t('common.newTab', { label: l.label })}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {alsoGivenAs.length > 0 && (
          // Collapsed: the titles it was given under at events; the rows below repeat them, hence closed.
          <details className={styles.section}>
            <summary className={styles.summary}>
              {alsoGivenAs.length === 1
                ? t('talks.detail.alsoGivenAs.one')
                : t('talks.detail.alsoGivenAs.other', { count: alsoGivenAs.length })}
            </summary>
            <ul className={styles.also}>
              {alsoGivenAs.map((a) => (
                <li key={`${a.language}-${a.title}`}>
                  <LanguageBadge language={a.language} /> <span lang={a.language}>{a.title}</span>
                </li>
              ))}
            </ul>
          </details>
        )}

        {groups.length === 0 ? (
          <p className={styles.none}>{t('talks.detail.none')}</p>
        ) : (
          groups.map((g) => (
            <section key={g.id} className={styles.section} aria-labelledby={`talk-${g.id}`}>
              <h2 id={`talk-${g.id}`} className={styles.sectionHeading}>
                {g.title}
              </h2>
              <ul className={styles.rows}>
                {g.rows.map((a) => (
                  <AppearanceRow
                    key={a.id}
                    appearance={a}
                    talkTitle={talk.title}
                    linkTalk={false}
                  />
                ))}
              </ul>
            </section>
          ))
        )}

        <p className={styles.back}>
          <Link to="/talks">{t('talks.detail.back')}</Link>
        </p>
      </div>
    </div>
  )
}

export const TalkDetailPage = ({ slug }: { slug: string }) => {
  const talk = defaultContent.talks.find((x) => x.slug === slug)
  if (!talk) return null // The route checks the slug first and renders Not found.
  return <TalkDetailView talk={talk} appearances={defaultContent.appearances} />
}

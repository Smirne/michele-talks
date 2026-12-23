import defaultContent from 'virtual:content'
import { AppearanceRow, ButtonLink, LanguageBadge } from '@/components/content'
import { PageHeader } from '@/components/layout'
import { ProfilePhoto } from '@/components/profile-photo'
import type { Content } from '@/content/schema'
import { t } from '@/i18n/t'
import { splitAppearances } from '@/lib/schedule'
import styles from './HomePage.module.css'
import { StageRecord } from './stage-record'

const countOf = (kind: 'session' | 'talk' | 'workshop', count: number): string =>
  count === 1 ? t(`home.talks.${kind}.one`) : t(`home.talks.${kind}.other`, { count })

/** "5 sessions available: 4 talks and 1 workshop." — a kind with none is left out. */
const sessionsLine = (offered: readonly Content['talks'][number][]): string => {
  const workshops = offered.filter((talk) => talk.format === 'workshop').length
  const talks = offered.length - workshops
  const parts = [
    ...(talks > 0 ? [countOf('talk', talks)] : []),
    ...(workshops > 0 ? [countOf('workshop', workshops)] : []),
  ]
  const kinds =
    parts.length === 2
      ? t('home.talks.and', { head: parts[0] ?? '', last: parts[1] ?? '' })
      : (parts[0] ?? '')
  return t('home.talks.body', { sessions: countOf('session', offered.length), kinds })
}

const TEASER_COUNT = 3

type Props = {
  /** Injected by tests; the visitor's current time otherwise. */
  now?: Date
  content?: Content
}

/**
 * Home as the sheet with a few stickers (Laptop lid look). DOM order is the mobile order: intro, upcoming, invite, talks
 * graph, browse the talks. At 861px and up the invite and the graph take the right column and
 * stay in view together (sticky).
 */
export const HomeView = ({ now = new Date(), content = defaultContent }: Props) => {
  const { profile, talks, appearances } = content
  const { upcoming, past } = splitAppearances(appearances, now)
  const showingUpcoming = upcoming.length > 0
  const teaser = (showingUpcoming ? upcoming : past).slice(0, TEASER_COUNT)
  const teaserTitle = t(showingUpcoming ? 'home.next.upcoming' : 'home.next.recent')
  const talkTitles = new Map(talks.map((talk) => [talk.slug, talk.title]))

  return (
    <>
      <PageHeader
        title={profile.name}
        subtitle={t('home.tagline')}
        documentTitle={t('common.homeTitle', { name: profile.name })}
      />
      <div className={styles.board}>
        <section className={[styles.slot, styles.intro].join(' ')}>
          <p className={styles.label}>{t('home.intro.label')}</p>
          <div>
            <h2 className={styles.heading}>{t('home.intro.title')}</h2>
            <p className={styles.text}>{profile.homeIntro ?? profile.bioShort}</p>
            <p className={styles.where}>
              <LanguageBadge language="en" /> <LanguageBadge language="it" />{' '}
              <span>{t('home.intro.where')}</span>
            </p>
          </div>
          <div className={styles.photo}>
            <ProfilePhoto
              src={profile.photo}
              alt={profile.photoAlt}
              name={profile.name}
              size={profile.photoSize}
              small={
                profile.photoSmall === undefined || profile.photoSmallWidth === undefined
                  ? undefined
                  : { src: profile.photoSmall, width: profile.photoSmallWidth }
              }
              sizes="(max-width: 860px) 240px, 180px"
              priority
              aspect="1/1"
            />
          </div>
        </section>

        <div className={styles.side}>
          <section className={[styles.slot, styles.invite].join(' ')}>
            <p className={styles.label}>{t('home.contact.label')}</p>
            <div>
              <h2 className={styles.heading}>{t('home.contact.title')}</h2>
              <p className={styles.text}>{t('home.contact.body')}</p>
              <div className={styles.actions}>
                <ButtonLink to="/contact">{t('home.contact.cta')}</ButtonLink>
                <ButtonLink variant="secondary" href={`mailto:${profile.email}`}>
                  {profile.email}
                </ButtonLink>
              </div>
            </div>
          </section>
          <div className={styles.graph}>
            <StageRecord talks={talks} appearances={appearances} now={now} />
          </div>
        </div>

        {teaser.length > 0 && (
          <section className={styles.next} aria-labelledby="home-next">
            <h2 id="home-next" className={styles.nextHeading}>
              {teaserTitle}
            </h2>
            <ul className={styles.rows}>
              {teaser.map((a) => (
                <AppearanceRow
                  key={a.id}
                  appearance={a}
                  {...(a.talk !== undefined && talkTitles.has(a.talk)
                    ? { talkTitle: talkTitles.get(a.talk) as string }
                    : {})}
                />
              ))}
            </ul>
            <div className={styles.more}>
              <ButtonLink variant="secondary" to="/on-stage">
                {t('home.next.all')}
              </ButtonLink>
            </div>
          </section>
        )}

        <section className={[styles.slot, styles.featured].join(' ')}>
          <p className={styles.label}>{t('home.talks.label')}</p>
          <div>
            <h2 className={styles.heading}>{t('home.talks.title')}</h2>
            <p className={styles.text}>{sessionsLine(talks.filter((talk) => talk.offered))}</p>
            <ButtonLink to="/talks">{t('home.talks.cta')}</ButtonLink>
          </div>
        </section>
      </div>
    </>
  )
}

/** The routed page: Home over the published content at the visitor's current time. */
export const HomePage = () => <HomeView />

import defaultContent from 'virtual:content'
import { AppearanceRow, ButtonLink, LanguageBadge } from '@/components/content'
import { PageHeader } from '@/components/layout'
import { ProfilePhoto } from '@/components/profile-photo'
import type { Content } from '@/content/schema'
import { t } from '@/i18n/t'
import { splitAppearances } from '@/lib/schedule'
import styles from './HomePage.module.css'
import { StageRecord } from './stage-record'

const TEASER_COUNT = 3

type Props = {
  /** Injected by tests; the visitor's current time otherwise. */
  now?: Date
  content?: Content
}

/**
 * Home as a sticker collage. DOM order is the mobile order: intro, upcoming, invite, talks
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
            <p className={styles.text}>
              {t('home.talks.body', { count: talks.filter((talk) => talk.offered).length })}
            </p>
            <ButtonLink to="/talks">{t('home.talks.cta')}</ButtonLink>
          </div>
        </section>
      </div>
    </>
  )
}

/** The routed page: Home over the published content at the visitor's current time. */
export const HomePage = () => <HomeView />

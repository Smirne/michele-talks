import defaultContent from 'virtual:content'
import { ButtonLink } from '@/components/content'
import { PageHeader } from '@/components/layout'
import { ProfilePhoto } from '@/components/profile-photo'
import type { Profile } from '@/content/schema'
import { t } from '@/i18n/t'
import { Highlighted } from './Highlighted'
import { OrganisersSection } from './OrganisersSection'
import styles from './ProfilePage.module.css'

export const ProfileView = ({ profile }: { profile: Profile }) => (
  <>
    <PageHeader
      title={profile.name}
      documentTitle={t('common.documentTitle', {
        page: t('common.nav.profile'),
        site: t('common.siteName'),
      })}
    />
    <div className={styles.layout}>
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
          sizes="(max-width: 820px) 280px, 320px"
        />
      </div>
      <div className={styles.text}>
        {profile.bios.en.extended.map((paragraph) => (
          <p key={paragraph}>
            <Highlighted text={paragraph} phrases={profile.bioHighlights ?? []} />
          </p>
        ))}
        <h2 id="profile-topics" className={styles.heading}>
          {t('profile.topics')}
        </h2>
        <ul className={styles.topics} aria-labelledby="profile-topics">
          {profile.topics.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
        <div className={styles.actions}>
          <ButtonLink to="/talks">{t('profile.closing.talks')}</ButtonLink>
          <ButtonLink variant="secondary" to="/contact">
            {t('profile.closing.contact')}
          </ButtonLink>
        </div>
      </div>
    </div>
    <OrganisersSection profile={profile} />
  </>
)

export const ProfilePage = () => <ProfileView profile={defaultContent.profile} />

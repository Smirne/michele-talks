import type { ReactNode } from 'react'
import defaultContent from 'virtual:content'
import { PageHeader } from '@/components/layout'
import type { Profile } from '@/content/schema'
import { t } from '@/i18n/t'
import styles from './PrivacyPage.module.css'

/** The date of the last change to the text below; update it with the text. */
export const PRIVACY_UPDATED = '13 Dec 2026'

const Section = ({
  id,
  heading,
  children,
}: {
  id: string
  heading: string
  children: ReactNode
}) => (
  <section className={styles.row} aria-labelledby={id}>
    <h2 id={id} className={styles.heading}>
      {heading}
    </h2>
    {children}
  </section>
)

export const PrivacyView = ({ profile }: { profile: Pick<Profile, 'name' | 'email'> }) => {
  const email = (
    <a className={styles.email} href={`mailto:${profile.email}`}>
      {profile.email}
    </a>
  )
  return (
    <>
      <PageHeader title={t('legal.title')} />
      <div className={styles.board}>
        <Section id="legal-who" heading={t('legal.who.heading')}>
          <p className={styles.text}>{t('legal.who.body', { name: profile.name })}</p>
          <p className={styles.text}>
            {t('legal.who.contact')} {email}
          </p>
        </Section>
        <Section id="legal-data" heading={t('legal.data.heading')}>
          <p className={styles.text}>{t('legal.data.noCookies')}</p>
          <p className={styles.text}>{t('legal.data.hosting')}</p>
          <p className={styles.text}>{t('legal.data.analytics')}</p>
        </Section>
        <Section id="legal-elsewhere" heading={t('legal.elsewhere.heading')}>
          <p className={styles.text}>{t('legal.elsewhere.body')}</p>
        </Section>
        <Section id="legal-photos" heading={t('legal.photos.heading')}>
          <p className={styles.text}>{t('legal.photos.body')}</p>
        </Section>
        <Section id="legal-rights" heading={t('legal.rights.heading')}>
          <p className={styles.text}>
            {t('legal.rights.body')} {email}
          </p>
        </Section>
        <p className={styles.updated}>{t('legal.updated', { date: PRIVACY_UPDATED })}</p>
      </div>
    </>
  )
}

export const PrivacyPage = () => <PrivacyView profile={defaultContent.profile} />

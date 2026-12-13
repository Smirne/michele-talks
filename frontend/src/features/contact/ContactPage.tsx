import defaultContent from 'virtual:content'
import { ButtonLink } from '@/components/content'
import { PageHeader } from '@/components/layout'
import { PageStagePhoto } from '@/components/stage-photo'
import type { Profile } from '@/content/schema'
import { t } from '@/i18n/t'
import styles from './ContactPage.module.css'

export const ContactView = ({ profile }: { profile: Profile }) => (
  <>
    <PageHeader title={t('common.nav.contact')} image={<PageStagePhoto page="contact" />} />
    <div className={styles.board}>
      <p className={styles.intro}>{t('contact.intro')}</p>
      <section className={styles.row} aria-labelledby="contact-email">
        <h2 id="contact-email" className={styles.heading}>
          {t('contact.email')}
        </h2>
        <a className={styles.email} href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <div>
          <ButtonLink href={`mailto:${profile.email}`}>{t('contact.emailButton')}</ButtonLink>
        </div>
      </section>
      {profile.bookingUrl !== undefined && (
        <section className={styles.row} aria-labelledby="contact-call">
          <h2 id="contact-call" className={styles.heading}>
            {t('contact.call')}
          </h2>
          <p className={styles.callText}>{t('contact.callText')}</p>
          <div>
            <ButtonLink
              href={profile.bookingUrl}
              newTab
              ariaLabel={t('common.newTab', { label: t('contact.callButton') })}
            >
              {t('contact.callButton')}
            </ButtonLink>
          </div>
        </section>
      )}
      <section className={styles.row} aria-labelledby="contact-profiles">
        <h2 id="contact-profiles" className={styles.heading}>
          {t('contact.profiles')}
        </h2>
        <ul className={styles.contacts} aria-labelledby="contact-profiles">
          {profile.profiles.map((p) => (
            <li key={p.url} className={styles.profile}>
              <a href={p.url}>{p.label}</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  </>
)

export const ContactPage = () => <ContactView profile={defaultContent.profile} />

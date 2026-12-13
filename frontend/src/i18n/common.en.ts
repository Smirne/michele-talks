export const commonStrings = {
  /** The site's identity: page titles, og:site_name, the WebSite schema. */
  siteName: 'Michele Giacobazzi',
  /** The speaking project's wordmark in the header. */
  brand: 'Michele Talks',
  documentTitle: '{page} | {site}',
  /** Home's document title: the name first, for search. */
  homeTitle: '{name} — talks and speaker profile',
  skipLink: 'Skip to content',
  nav: {
    label: 'Main',
    home: 'Home',
    profile: 'Profile',
    talks: 'Talks',
    history: 'On stage',
    contact: 'Contact',
  },
  footer: {
    role: 'CTO and co-founder @',
    profiles: 'Profiles',
    welld: 'WellD',
    privacy: 'Privacy and legal',
  },
  mascot: {
    alt: {
      notFound: 'D, the WellD mascot, searching with a magnifying glass',
    },
  },
  newTab: '{label} (opens in a new tab)',
  credit: {
    photo: 'Photo:',
    separator: ' · ',
    fullPhoto: 'Full photo',
  },
  stage: {
    caption: '{event} · {date}',
    gallery: 'Stage photos',
    open: ', open the stage photo gallery',
    alt: {
      talks:
        'Michele Giacobazzi with the other Robot Games finalists on the Devoxx Belgium 2026 stage',
      history: 'Michele Giacobazzi speaking into a microphone on the Devoxx Belgium 2026 stage',
      contact:
        'Michele Giacobazzi presenting at Better Software 2026, gesturing towards the audience',
    },
  },
  notFound: {
    title: 'Page not found',
    body: 'There is nothing at this address. It may have moved, or never existed.',
    back: 'Back to Home',
  },
} as const

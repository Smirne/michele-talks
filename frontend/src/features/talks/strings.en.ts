export const talksStrings = {
  empty: {
    prefix: 'No talks listed yet. Check back soon, or ',
    link: 'get in touch',
    suffix: '.',
  },
  aside: {
    label: 'Invitation and links',
    invite: 'Invite me with this talk',
    hint: 'Opens your email app with the talk title as the subject.',
    subject: 'Speaker invitation: {title}',
    recording: 'Recording ({language}), {event}',
    slides: 'Slides ({language}), {event}',
    recordingAria: 'Recording ({language}), {event}, in {languageName}',
    slidesAria: 'Slides ({language}), {event}, in {languageName}',
  },
  detail: {
    back: 'All talks',
    abstract: 'Abstract',
    audience: 'Who it is for',
    facts: {
      duration: 'Duration',
      level: 'Level',
      format: 'Format',
      language: 'Language',
      languages: 'Languages',
      coHosts: 'Given with',
    },
    alsoGivenAs: {
      one: 'Also given as (1 other title)',
      other: 'Also given as ({count} other titles)',
    },
    links: 'Related links',
    noLongerOffered: 'No longer offered',
    upcoming: 'Upcoming',
    past: 'Past',
    none: 'Not given in public yet.',
  },
} as const

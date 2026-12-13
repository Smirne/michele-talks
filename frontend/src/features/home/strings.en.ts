export const homeStrings = {
  /** The headline under the name: what the speaker does, not just the job title. */
  tagline: 'Building software, leading engineering teams, and exploring what comes next.',
  intro: {
    label: 'Speaker',
    title: 'About',
    where: 'Talks in English and Italian',
  },
  talks: {
    label: 'Talks',
    title: 'Browse the talks',
    /** "{count} sessions available: 4 talks and 1 workshop." Workshops are named apart. */
    body: '{sessions} available: {kinds}. Pick one for your event.',
    session: { one: '1 session', other: '{count} sessions' },
    talk: { one: '1 talk', other: '{count} talks' },
    workshop: { one: '1 workshop', other: '{count} workshops' },
    and: '{head} and {last}',
    cta: 'Open the talks',
  },
  contact: {
    label: 'Invite',
    title: 'Invite me to speak',
    body: 'Tell me the date, the audience and the format.',
    cta: 'Contact details',
  },
  next: {
    upcoming: 'Next',
    recent: 'Recently',
    all: 'All appearances',
  },
  stage: {
    title: 'Stage record',
    summaryStart: '{total} talks and workshops delivered in ',
    cities: '{count} cities',
    summaryEnd: ' since {firstYear}.',
    top: 'Given most:',
    topCount: ', {count} times.',
    strip: 'Appearances from {from} to {to}, one dot each, by month',
    dot: '{event}, {date}, in {language}',
    dotUpcoming: '{event}, {date}, in {language}, upcoming',
    dotTalk: '{talk}: {details}',
    tip: '{event} · {date}',
    legend: { upcoming: 'Upcoming' },
  },
} as const

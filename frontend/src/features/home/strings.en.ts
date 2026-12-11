export const homeStrings = {
  headline: 'On the programme',
  intro: {
    label: 'Speaker',
    where: 'Talks in English and Italian',
  },
  talks: {
    label: 'Talks',
    title: 'Browse the talks',
    body: '{count} talks with abstract, level and format. Pick one for your event.',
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
  graph: {
    label: 'Later',
    title: 'Reserved',
    body: 'Talks graph goes here (future feature).',
    region: 'Reserved area for the future talks graph',
  },
  stage: {
    title: 'Stage record',
    summaryStart: '{total} appearances in ',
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

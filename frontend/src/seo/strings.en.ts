/** Text for search engines and link previews (the static head of each page), not shown on it. */
export const seoStrings = {
  home: {
    shareTitle: '{name} — talks',
    description:
      '{name}: building software, leading engineering teams and exploring what comes next. Talks on cloud-native engineering, Java and the JVM, software craftsmanship, AI-assisted development and energy, with slides, recordings and a kit for organisers.',
  },
  talks: {
    description:
      'The talks {name} offers to conferences and meetups, in English and Italian: abstracts, formats, slides and recordings.',
  },
  history: {
    description:
      'Every conference and meetup where {name} has spoken since {since}, and where he speaks next.',
  },
  contact: {
    description: 'Invite {name} to speak at your conference or meetup: email him or book a call.',
  },
  privacy: {
    description:
      'Who runs the personal site of {name}, and what it collects: no cookies, cookieless page counts by Vercel Web Analytics.',
  },
  talkImageAlt: '"{title}", a talk by {name}',
  defaultImageAlt: "{name}'s portrait beside his name, on the site's yellow sticker look",
} as const

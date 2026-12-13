/** The privacy and legal note. Plain words; keep it in step with what the site actually runs. */
export const legalStrings = {
  title: 'Privacy and legal',
  who: {
    heading: 'Who runs this site',
    body: 'This is the personal site of {name}. It is not a WellD site: WellD is where I work, and the talks and opinions here are my own.',
    contact: 'Write to me about anything on this page:',
  },
  data: {
    heading: 'What the site collects',
    noCookies: 'No cookies, no forms, no accounts and no tracking across sites.',
    hosting:
      'The site is hosted by Vercel. Like any web server, it handles the technical data your browser sends (such as your IP address and browser) to deliver the pages and keep the site safe.',
    analytics:
      'Vercel Web Analytics counts page views without cookies and without identifying you: it records the page, where you came from, your country and your type of device and browser, and reports them only as totals.',
  },
  elsewhere: {
    heading: 'Links to other sites',
    body: 'Slides, videos, photos, profiles and the call booking calendar open on other services (such as Speaker Deck, YouTube, Flickr, LinkedIn and Google Calendar). Their own privacy policies apply there.',
  },
  photos: {
    heading: 'Photos',
    body: 'Photos from events are shown with the credit and licence given by their authors or organisers.',
  },
  rights: {
    heading: 'Your rights',
    body: 'You can ask what data about you this site holds, or have it removed, by writing to me:',
  },
  updated: 'Last updated {date}.',
} as const

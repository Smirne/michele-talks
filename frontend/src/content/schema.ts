// Relative imports only: this module is also loaded by the Vite plugin (Node tsconfig),
// where the `@/` alias does not exist.
import { z } from 'zod'

const kebab = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be kebab-case (a-z, 0-9, -)')
const nonEmpty = z.string().trim().min(1, 'must not be empty')
const language = z.enum(['en', 'it'], 'must be "en" or "it"')

const httpUrl = z.string().refine((value) => {
  try {
    const { protocol } = new URL(value)
    return protocol === 'https:' || protocol === 'http:'
  } catch {
    return false
  }
}, 'must be a valid http(s) URL')

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'must be a date written YYYY-MM-DD')
  .refine((value) => {
    const d = new Date(`${value}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value)
  }, 'must be a real calendar date')

const paragraphs = z.array(nonEmpty).min(1, 'needs at least one paragraph')
const bioVersions = z.object({ short: paragraphs, extended: paragraphs })

export const profileSchema = z.object({
  name: nonEmpty,
  photo: nonEmpty,
  /** A smaller copy of `photo` (WebP, e.g. 480 px) the pages load where the photo is small. */
  photoSmall: nonEmpty.optional(),
  photoAlt: nonEmpty,
  /** Path relative to the content folder, like `photo`: the full-size JPEG organisers download. */
  photoDownload: nonEmpty,
  bioShort: nonEmpty,
  /** Home's intro, in the first person (Home speaks as the speaker); bioShort when absent. */
  homeIntro: nonEmpty.optional(),
  bios: z.object({ en: bioVersions, it: bioVersions }),
  /** Phrases of the English extended bio that Profile highlights. Copy bio stays plain. */
  bioHighlights: z.array(nonEmpty).optional(),
  topics: z.array(nonEmpty).min(1, 'needs at least one topic'),
  email: z.email('must be a valid email address'),
  /** A booking page where organisers pick a time for a call (Contact). */
  bookingUrl: httpUrl.optional(),
  profiles: z.array(z.object({ label: nonEmpty, url: httpUrl })),
  /** For search engines (JSON-LD): the role, and the company it is at. Not shown on the page. */
  jobTitle: nonEmpty.optional(),
  worksFor: z.object({ name: nonEmpty, url: httpUrl }).optional(),
})

const levelValue = z.enum(['beginner', 'intermediate', 'advanced'], 'unknown level')
const levelOrder = ['beginner', 'intermediate', 'advanced'] as const

const positiveInt = z.number().int().positive()

/** Stage photos one appearance may add to the gallery. */
export const MAX_STAGE_PHOTOS = 2

const coHosts = z.array(nonEmpty).min(1, 'needs at least one name')

/** Who took a photo, and under which licence when it is not the owner's own. */
export const creditSchema = z.object({
  by: nonEmpty,
  url: httpUrl.optional(),
  licence: nonEmpty.optional(),
  licenceUrl: httpUrl.optional(),
})
export type Credit = z.infer<typeof creditSchema>

export const talkSchema = z.object({
  slug: kebab,
  title: nonEmpty,
  summary: nonEmpty,
  abstract: z.array(nonEmpty).min(1, 'needs at least one paragraph'),
  durationMinutes: z.union([
    positiveInt,
    z
      .object({ min: positiveInt, max: positiveInt })
      .refine((d) => d.min < d.max, 'min must be less than max'),
  ]),
  level: z.union([
    levelValue,
    z
      .tuple([levelValue, levelValue])
      .refine(
        ([a, b]) => levelOrder.indexOf(a) < levelOrder.indexOf(b),
        'a level range must run from lower to higher'
      ),
  ]),
  format: z.enum(['talk', 'lightning', 'keynote', 'workshop', 'panel', 'quickie'], 'unknown format'),
  languages: z.array(language).min(1, 'needs at least one language'),
  topics: z.array(nonEmpty),
  note: nonEmpty.optional(),
  /** Who should attend, in one sentence: shown on the talk page above the abstract. */
  audience: nonEmpty.optional(),
  /** What attendees leave with, one line each: shown on the talk page under the abstract. */
  takeaways: z
    .array(nonEmpty)
    .min(1, 'needs at least one takeaway')
    .max(5, 'keep it to five takeaways at most')
    .optional(),
  coHosts: coHosts.optional(),
  links: z.array(z.object({ label: nonEmpty, url: httpUrl })).optional(),
  /** Must be the url of a video of one of this talk's appearances (checked in validateContent). */
  featuredRecording: httpUrl.optional(),
  hidden: z.boolean().default(false),
  /** false = "no longer offered": published, but not in the Talks list or the Home count. */
  offered: z.boolean().default(true),
})

export const appearanceSchema = z
  .object({
    id: kebab,
    event: nonEmpty,
    date: isoDate,
    city: nonEmpty.optional(),
    country: nonEmpty.optional(),
    online: z.boolean(),
    language,
    talk: kebab.optional(),
    sessionTitle: nonEmpty.optional(),
    /** A facilitated session (a working table), not a talk: On stage lists it, the Home stage
     * record does not count it. */
    facilitation: z.boolean().optional(),
    note: nonEmpty.optional(),
    coHosts: coHosts.optional(),
    eventUrl: httpUrl.optional(),
    /**
     * Pictures of the event; `src` is relative to the content folder, like `profile.photo`.
     * `stage: true` marks a photo taken on stage (not a badge or promo card): those make up
     * the stage photo gallery, at most two per appearance.
     */
    cards: z
      .array(
        z.object({
          src: nonEmpty,
          alt: nonEmpty.optional(),
          credit: creditSchema.optional(),
          stage: z.boolean().optional(),
        })
      )
      .min(1)
      .refine((cards) => cards.filter((c) => c.stage === true).length <= MAX_STAGE_PHOTOS, {
        error: `at most ${String(MAX_STAGE_PHOTOS)} stage photos per appearance`,
      })
      .optional(),
    resources: z
      .array(z.object({ type: z.enum(['slides', 'video'], 'unknown type'), url: httpUrl, language }))
      .optional(),
  })
  .superRefine((a, ctx) => {
    if (!a.online && (a.city === undefined || a.country === undefined)) {
      ctx.addIssue({
        code: 'custom',
        path: ['online'],
        message: 'must be true, or both city and country must be given',
      })
    }
  })

/** The profile as written in `profile.yaml`. */
export type RawProfile = z.infer<typeof profileSchema>
export type Talk = z.infer<typeof talkSchema>
/** An appearance as written in `appearances.yaml`: card `src` is still a path. */
export type RawAppearance = z.infer<typeof appearanceSchema>

/** A social card as the app sees it: `url` is the fingerprinted asset. */
export type Card = {
  url: string
  /** Pixel size of the file, for the img width/height attributes. */
  width?: number | undefined
  height?: number | undefined
  /** The small copy shown as a thumbnail (`pnpm thumbs`); the full image when absent. */
  thumb?: { url: string; width: number; height: number } | undefined
  alt?: string | undefined
  credit?: Credit | undefined
  stage?: boolean | undefined
}

/** An appearance as the app sees it: `cards` carry resolved urls. */
export type Appearance = Omit<RawAppearance, 'cards'> & { cards?: Card[] }

export type PhotoDownload = { url: string; format: 'JPG'; width: number; height: number }

/** The profile as the app sees it: `photoDownload` is the resolved download. */
export type Profile = Omit<RawProfile, 'photoDownload'> & {
  photoDownload: PhotoDownload
  /** Pixel size of `photo`. */
  photoSize?: { width: number; height: number } | undefined
  /** Pixel width of `photoSmall`, for its srcset entry. */
  photoSmallWidth?: number | undefined
}

/** Validated content as written in the files: hidden talks removed, `photoDownload` still a path. */
export type ValidContent = {
  profile: RawProfile
  talks: Talk[]
  appearances: RawAppearance[]
}

/** Published content: `profile.photoDownload` is the resolved download (url, format, pixel size). */
export type Content = {
  profile: Profile
  talks: Talk[]
  appearances: Appearance[]
}

export type RawContent = { profile: unknown; talks: unknown; appearances: unknown }

export type ContentFile = 'profile.yaml' | 'talks.yaml' | 'appearances.yaml'

export type ContentError = {
  file: ContentFile
  /** slug | id | "profile" */
  item: string
  /** dotted path inside the item */
  field: string
  message: string
}

export type ValidationResult =
  | { ok: true; content: ValidContent }
  | { ok: false; errors: ContentError[] }

export const formatContentError = (e: ContentError): string =>
  `${e.file} › ${e.item} › ${e.field}: ${e.message}`

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : undefined

const itemLabel = (raw: unknown, key: 'slug' | 'id', index: number): string => {
  const v = asRecord(raw)?.[key]
  return typeof v === 'string' && v !== '' ? v : `#${String(index + 1)}`
}

const fieldOf = (path: readonly PropertyKey[]): string =>
  path.length === 0 ? '(item)' : path.map(String).join('.')

const parseList = <S extends z.ZodType>(
  file: ContentFile,
  raw: unknown,
  schema: S,
  key: 'slug' | 'id',
  errors: ContentError[]
): z.infer<S>[] => {
  if (!Array.isArray(raw)) {
    errors.push({ file, item: '(file)', field: '(root)', message: 'must be a list' })
    return []
  }
  const items: z.infer<S>[] = []
  raw.forEach((entry: unknown, index) => {
    const result = schema.safeParse(entry)
    if (result.success) {
      items.push(result.data)
      return
    }
    const item = itemLabel(entry, key, index)
    for (const issue of result.error.issues) {
      errors.push({ file, item, field: fieldOf(issue.path), message: issue.message })
    }
  })
  return items
}

export const validateContent = (raw: RawContent): ValidationResult => {
  const errors: ContentError[] = []

  const profileResult = profileSchema.safeParse(raw.profile)
  if (!profileResult.success) {
    for (const issue of profileResult.error.issues) {
      errors.push({
        file: 'profile.yaml',
        item: 'profile',
        field: fieldOf(issue.path),
        message: issue.message,
      })
    }
  }

  const talks = parseList('talks.yaml', raw.talks, talkSchema, 'slug', errors)
  const appearances = parseList('appearances.yaml', raw.appearances, appearanceSchema, 'id', errors)

  const seenSlugs = new Set<string>()
  for (const talk of talks) {
    if (seenSlugs.has(talk.slug)) {
      errors.push({
        file: 'talks.yaml',
        item: talk.slug,
        field: 'slug',
        message: 'duplicate slug; every talk needs a unique slug',
      })
    }
    seenSlugs.add(talk.slug)
  }

  const seenIds = new Set<string>()
  for (const a of appearances) {
    if (seenIds.has(a.id)) {
      errors.push({
        file: 'appearances.yaml',
        item: a.id,
        field: 'id',
        message: 'duplicate id; every appearance needs a unique id',
      })
    }
    seenIds.add(a.id)
  }

  const hiddenSlugs = new Set(talks.filter((t) => t.hidden).map((t) => t.slug))
  for (const a of appearances) {
    if (a.talk === undefined) continue
    if (hiddenSlugs.has(a.talk)) {
      errors.push({
        file: 'appearances.yaml',
        item: a.id,
        field: 'talk',
        message: `"${a.talk}" is a hidden talk; a published appearance cannot link to it`,
      })
    } else if (!seenSlugs.has(a.talk)) {
      errors.push({
        file: 'appearances.yaml',
        item: a.id,
        field: 'talk',
        message: `no talk with slug "${a.talk}" in talks.yaml`,
      })
    }
  }

  const videosByTalk = new Map<string, Set<string>>()
  for (const a of appearances) {
    if (a.talk === undefined) continue
    const urls = videosByTalk.get(a.talk) ?? new Set<string>()
    for (const r of a.resources ?? []) if (r.type === 'video') urls.add(r.url)
    videosByTalk.set(a.talk, urls)
  }
  for (const talk of talks) {
    if (talk.featuredRecording === undefined) continue
    if (!videosByTalk.get(talk.slug)?.has(talk.featuredRecording)) {
      errors.push({
        file: 'talks.yaml',
        item: talk.slug,
        field: 'featuredRecording',
        message: "must be the URL of a video of one of this talk's appearances",
      })
    }
  }

  if (errors.length > 0 || !profileResult.success) return { ok: false, errors }

  return {
    ok: true,
    content: {
      profile: profileResult.data,
      talks: talks.filter((t) => !t.hidden),
      appearances,
    },
  }
}

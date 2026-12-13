import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { parse } from 'yaml'
import {
  type Content,
  type ContentError,
  type ContentFile,
  formatContentError,
  validateContent,
} from '../src/content/schema.ts'

const VIRTUAL_ID = 'virtual:content'
const RESOLVED_ID = `\0${VIRTUAL_ID}`
const FILES: ContentFile[] = ['profile.yaml', 'talks.yaml', 'appearances.yaml']

export class ContentValidationError extends Error {
  readonly errors: ContentError[]
  constructor(errors: ContentError[]) {
    super(
      `Invalid content (${String(errors.length)} problem${errors.length === 1 ? '' : 's'}):\n` +
        errors.map((e) => `  - ${formatContentError(e)}`).join('\n')
    )
    this.name = 'ContentValidationError'
    this.errors = errors
  }
}

const readYaml = (dir: string, file: ContentFile): unknown => {
  const full = path.join(dir, file)
  if (!existsSync(full)) {
    throw new ContentValidationError([
      { file, item: '(file)', field: '(root)', message: `file not found at ${full}` },
    ])
  }
  try {
    return parse(readFileSync(full, 'utf8')) as unknown
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause)
    throw new ContentValidationError([{ file, item: '(file)', field: '(yaml)', message }])
  }
}

/** Pixel size from the first SOF marker of a JPEG, or undefined when the bytes are not a JPEG. */
export const readJpegSize = (bytes: Buffer): { width: number; height: number } | undefined => {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return undefined
  let offset = 2
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) return undefined
    const marker = bytes[offset + 1] ?? 0
    if (marker === 0xff) {
      offset += 1
      continue
    }
    // SOF0..SOF15 except DHT (c4), JPG (c8) and DAC (cc)
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      if (offset + 9 > bytes.length) return undefined
      return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) }
    }
    offset += 2 + bytes.readUInt16BE(offset + 2)
  }
  return undefined
}

/** Pixel size of a WebP (lossy VP8, lossless VP8L or extended VP8X), or undefined. */
export const readWebpSize = (bytes: Buffer): { width: number; height: number } | undefined => {
  if (bytes.length < 30) return undefined
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') {
    return undefined
  }
  const chunk = bytes.toString('ascii', 12, 16)
  if (chunk === 'VP8 ') {
    return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff }
  }
  if (chunk === 'VP8L') {
    const b = bytes.readUInt32LE(21)
    return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 }
  }
  if (chunk === 'VP8X') {
    return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 }
  }
  return undefined
}

/** Pixel size of a JPEG or WebP file's bytes, or undefined for any other format. */
export const readImageSize = (bytes: Buffer): { width: number; height: number } | undefined =>
  readJpegSize(bytes) ?? readWebpSize(bytes)

/**
 * The small copy `pnpm thumbs` makes of a card (cards/thumbs/<name>.webp), when it exists.
 * Its url is relative to the content folder, like every path loadContent returns.
 */
const thumbOf = (
  dir: string,
  src: string
): { thumb?: { url: string; width: number; height: number } } => {
  const rel = path.join(
    path.dirname(src),
    'thumbs',
    path.basename(src).replace(/\.(jpe?g|png)$/i, '.webp')
  )
  const file = path.join(dir, rel)
  if (!existsSync(file)) return {}
  const size = readWebpSize(readFileSync(file))
  return size === undefined ? {} : { thumb: { url: rel, ...size } }
}

const photoDownloadError = (message: string): ContentValidationError =>
  new ContentValidationError([
    { file: 'profile.yaml', item: 'profile', field: 'photoDownload', message },
  ])

/**
 * Reads, validates and returns the published content; throws one error listing every problem.
 * File paths in the result (card and thumb urls, photoDownload.url, photoSmall) are relative
 * to the content folder, never absolute: the plugin serializes this object into the bundle.
 */
export const loadContent = (dir: string): Content => {
  const [profile, talks, appearances] = FILES.map((f) => readYaml(dir, f))
  const result = validateContent({ profile, talks, appearances })
  if (!result.ok) throw new ContentValidationError(result.errors)

  const photoPath = path.join(dir, result.content.profile.photo)
  if (!existsSync(photoPath)) {
    throw new ContentValidationError([
      {
        file: 'profile.yaml',
        item: 'profile',
        field: 'photo',
        message: `no file at ${result.content.profile.photo} (relative to the content folder)`,
      },
    ])
  }

  const downloadRel = result.content.profile.photoDownload
  const downloadPath = path.join(dir, downloadRel)
  if (!existsSync(downloadPath)) {
    throw photoDownloadError(`no file at ${downloadRel} (relative to the content folder)`)
  }
  const size = readJpegSize(readFileSync(downloadPath))
  if (size === undefined) throw photoDownloadError(`${downloadRel} is not a JPEG image`)

  // Undefined for an unknown format: the page then simply omits width/height.
  const photoSize = readImageSize(readFileSync(photoPath))
  const smallRel = result.content.profile.photoSmall
  const smallPath = smallRel === undefined ? undefined : path.join(dir, smallRel)
  if (smallPath !== undefined && !existsSync(smallPath)) {
    throw new ContentValidationError([
      {
        file: 'profile.yaml',
        item: 'profile',
        field: 'photoSmall',
        message: `no file at ${String(smallRel)} (relative to the content folder)`,
      },
    ])
  }
  const smallSize = smallPath === undefined ? undefined : readImageSize(readFileSync(smallPath))
  // Vite can only fingerprint a format the page can size; anything else would leave a bare,
  // unresolvable import in the bundle.
  if (smallPath !== undefined && smallSize === undefined) {
    throw new ContentValidationError([
      {
        file: 'profile.yaml',
        item: 'profile',
        field: 'photoSmall',
        message: `${String(smallRel)} is not a JPEG or WebP image`,
      },
    ])
  }

  const missingCard = result.content.appearances.flatMap((a) =>
    (a.cards ?? [])
      .filter((card) => !existsSync(path.join(dir, card.src)))
      .map((card): ContentError => ({
        file: 'appearances.yaml',
        item: a.id,
        field: 'cards',
        message: `no file at ${card.src} (relative to the content folder)`,
      }))
  )
  if (missingCard.length > 0) throw new ContentValidationError(missingCard)

  return {
    ...result.content,
    appearances: result.content.appearances.map(({ cards, ...a }) =>
      cards === undefined
        ? a
        : {
            ...a,
            cards: cards.map(({ src, alt, credit, stage }) => ({
              url: src,
              ...readImageSize(readFileSync(path.join(dir, src))),
              ...thumbOf(dir, src),
              ...(alt === undefined ? {} : { alt }),
              ...(credit === undefined ? {} : { credit }),
              ...(stage === undefined ? {} : { stage }),
            })),
          }
    ),
    profile: {
      ...result.content.profile,
      photoDownload: { url: downloadRel, format: 'JPG', ...size },
      ...(photoSize === undefined ? {} : { photoSize }),
      ...(smallRel === undefined || smallSize === undefined
        ? {}
        : { photoSmall: smallRel, photoSmallWidth: smallSize.width }),
    },
  }
}

/** `virtual:content`: validated, published content. Fails build and dev server when invalid. */
export const contentPlugin = (options: { dir: string }): Plugin => {
  const dir = path.resolve(options.dir)
  return {
    name: 'michele-talks:content',
    // Validate on every build and dev-server start, even before anything imports the module.
    buildStart() {
      loadContent(dir)
    },
    resolveId: (id) => (id === VIRTUAL_ID ? RESOLVED_ID : undefined),
    load(id) {
      if (id !== RESOLVED_ID) return undefined
      for (const f of FILES) this.addWatchFile(path.join(dir, f))
      const content = loadContent(dir)
      const photo = path.join(dir, content.profile.photo)
      // The photos and cards are imported so Vite fingerprints and emits them. Only the import
      // specifiers are absolute; the maps below are keyed by content-relative paths.
      const file = (rel: string) => JSON.stringify(path.join(dir, rel))
      const cardUrls = content.appearances.flatMap((a) => (a.cards ?? []).map((c) => c.url))
      const cardImports = cardUrls.map((u, i) => `import card${String(i)} from ${file(u)}`)
      const cardMap = cardUrls.map((u, i) => `  ${JSON.stringify(u)}: card${String(i)},`)
      const thumbUrls = content.appearances.flatMap((a) =>
        (a.cards ?? []).flatMap((c) => (c.thumb === undefined ? [] : [c.thumb.url]))
      )
      const thumbImports = thumbUrls.map((u, i) => `import thumb${String(i)} from ${file(u)}`)
      const thumbMap = thumbUrls.map((u, i) => `  ${JSON.stringify(u)}: thumb${String(i)},`)
      return [
        `import photo from ${JSON.stringify(photo)}`,
        `import photoDownloadUrl from ${file(content.profile.photoDownload.url)}`,
        content.profile.photoSmall === undefined
          ? 'const photoSmall = undefined'
          : `import photoSmall from ${file(content.profile.photoSmall)}`,
        ...cardImports,
        ...thumbImports,
        `const content = ${JSON.stringify(content)}`,
        `const cardUrls = {\n${cardMap.join('\n')}\n}`,
        `const thumbUrls = {\n${thumbMap.join('\n')}\n}`,
        'const { photoDownload } = content.profile',
        'const appearances = content.appearances.map((a) => a.cards === undefined ? a :',
        '  { ...a, cards: a.cards.map((c) => ({ ...c, url: cardUrls[c.url],',
        '    ...(c.thumb === undefined ? {} : { thumb: { ...c.thumb, url: thumbUrls[c.thumb.url] } }) })) })',
        'export default { ...content, appearances, profile: { ...content.profile, photo,',
        '  ...(photoSmall === undefined ? {} : { photoSmall }),',
        '  photoDownload: { ...photoDownload, url: photoDownloadUrl } } }',
      ].join('\n')
    },
  }
}

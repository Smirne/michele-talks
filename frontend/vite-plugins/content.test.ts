import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { ContentValidationError, contentPlugin, loadContent } from './content.ts'

const fixture = (name: string) =>
  path.resolve(import.meta.dirname, '../src/content/__fixtures__', name)

describe('loadContent', () => {
  it('throws one error naming file, item and field for an invalid fixture directory', () => {
    expect(() => loadContent(fixture('invalid-talk-ref'))).toThrow(
      /appearances\.yaml › broken-2026 › talk: .*does-not-exist/
    )
  })

  it('throws a ContentValidationError carrying the structured errors', () => {
    try {
      loadContent(fixture('invalid-talk-ref'))
      expect.unreachable()
    } catch (e) {
      expect(e).toBeInstanceOf(ContentValidationError)
      expect((e as ContentValidationError).errors[0]).toMatchObject({
        file: 'appearances.yaml',
        item: 'broken-2026',
        field: 'talk',
      })
    }
  })

  it('fails when the profile photo file does not exist', () => {
    expect(() => loadContent(fixture('missing-photo'))).toThrow(/profile\.yaml › profile › photo/)
  })

  it('fails when the photoDownload file does not exist', () => {
    expect(() => loadContent(fixture('missing-photo-download'))).toThrow(
      /profile\.yaml › profile › photoDownload/
    )
  })

  it('fails when the photoDownload file is not a JPEG', () => {
    expect(() => loadContent(fixture('bad-photo-download'))).toThrow(
      /profile\.yaml › profile › photoDownload.*JPEG/
    )
  })

  it('fails naming the appearance when a card file does not exist (AC-7.5)', () => {
    expect(() => loadContent(fixture('missing-card'))).toThrow(
      /appearances\.yaml › shown-2026 › cards: no file at media\/cards\/nope\.webp \(relative to the content folder\)/
    )
  })

  it('finds every bio highlight of the real content in the English extended bio', () => {
    const { profile } = loadContent(path.resolve(import.meta.dirname, '../content'))
    const bio = profile.bios.en.extended.join(' ')
    expect(profile.bioHighlights?.length).toBeGreaterThan(0)
    for (const phrase of profile.bioHighlights ?? []) expect(bio).toContain(phrase)
  })

  it('resolves cards of the real content to files under media/cards', () => {
    const { appearances } = loadContent(path.resolve(import.meta.dirname, '../content'))
    const withCards = appearances.filter((a) => a.cards !== undefined)
    expect(withCards.map((a) => [a.id, a.cards?.length])).toEqual(
      expect.arrayContaining([
        ['devfest-milano-2026', 4],
        ['cloud-day-2026', 3],
        ['jug-milano-2026', 3],
        ['containerday-2026', 3],
        ['coffeetech', 1],
        ['crafted-software', 1],
        ['devoxx-belgium-2026', 2],
        ['wearedevelopers-world-congress-2026', 1],
        ['aeit-conference-2026', 1],
        ['voxxed-days-ticino-2015', 1],
        ['voxxed-days-ticino-2027', 1],
        ['voxxed-days-zurich-2027', 1],
        ['better-software-2026', 4],
        ['green-software-italia-sustainability-month-2026', 2],
      ])
    )
    expect(withCards).toHaveLength(16)
  })

  it('marks the chosen stage photos of the real content, at most two per appearance', () => {
    const { appearances } = loadContent(path.resolve(import.meta.dirname, '../content'))
    const stage = appearances.flatMap((a) =>
      (a.cards ?? []).filter((c) => c.stage === true).map((c) => [a.id, path.basename(c.url)])
    )
    expect(stage).toEqual([
      ['jug-milano-2026', 'jug-milano-2026-2.webp'],
      ['jug-milano-2026', 'jug-milano-2026-3.webp'],
      ['devoxx-belgium-2026', 'devoxx-belgium-2026-1.webp'],
      ['devoxx-belgium-2026', 'devoxx-belgium-2026-2.webp'],
      ['devfest-milano-2026', 'devfest-milano-2026-3.webp'],
      ['devfest-milano-2026', 'devfest-milano-2026-4.webp'],
      ['containerday-2026', 'containerday-2026-3.webp'],
      ['cloud-day-2026', 'cloud-day-2026-3.webp'],
      ['better-software-2026', 'better-software-2026-2.webp'],
      ['better-software-2026', 'better-software-2026-4.webp'],
    ])
  })

  it('fails when a content file is missing', () => {
    expect(() => loadContent(fixture('does-not-exist'))).toThrow(/profile\.yaml/)
  })

  it('omits hidden talks from the published content', () => {
    const content = loadContent(fixture('valid'))
    expect(content.talks.map((t) => t.slug)).toEqual(['shown'])
  })
})

describe('the real content in frontend/content', () => {
  it('has a thumbnail for every card (run pnpm thumbs after adding one)', () => {
    const cards = loadContent(path.join(process.cwd(), 'content')).appearances.flatMap(
      (a) => a.cards ?? []
    )
    const missing = cards.filter((c) => c.thumb === undefined).map((c) => path.basename(c.url))
    expect(missing).toEqual([])
    for (const c of cards) expect(c.thumb?.height).toBe(128)
  })

  it('validates unchanged', () => {
    const content = loadContent(path.resolve(import.meta.dirname, '../content'))
    expect(content.talks.length).toBeGreaterThan(0)
    expect(content.appearances.length).toBeGreaterThan(0)
    expect(content.talks.every((t) => !t.hidden)).toBe(true)
  })

  it('lists the Coffeetech and Crafted Software meetups (AC-8.1, AC-8.2)', () => {
    const { appearances } = loadContent(path.resolve(import.meta.dirname, '../content'))
    const coffeetech = appearances.find((a) => a.id === 'coffeetech')
    expect(coffeetech).toMatchObject({
      event: 'Coffeetech',
      date: '2025-11-14',
      city: 'Genoa',
      country: 'Italy',
      language: 'it',
      sessionTitle:
        'Filiere energetiche rinnovabili: il progetto SPARklE per le Comunità di Energia Aggregate',
      coHosts: ['Roberto Catanzariti'],
      note: 'A talk focused on the domain: renewable energy communities, flexibility, and how a software platform can help.',
    })
    expect(coffeetech?.talk).toBeUndefined()
    expect(appearances.find((a) => a.id === 'crafted-software')).toMatchObject({
      event: 'Crafted Software meetup — TCP Night: Lightning talks',
      date: '2025-11-27',
      city: 'Milan',
      country: 'Italy',
      language: 'it',
      talk: 'from-kubernetes-to-kilowatts',
      sessionTitle: "SPARklE – Gestione intelligente dell'energia",
      note: 'A very early, lightning-talk version of this talk.',
    })
  })

  it('exposes the photo download with its pixel size read from the JPEG', () => {
    const content = loadContent(path.resolve(import.meta.dirname, '../content'))
    expect(content.profile.photoDownload).toMatchObject({
      format: 'JPG',
      width: 1024,
      height: 1024,
    })
  })
})

describe('the official bios in the real content', () => {
  const { bios, bioShort } = loadContent(path.resolve(import.meta.dirname, '../content')).profile

  it('has three paragraphs in every version, each opening and closing as the owner wrote it', () => {
    expect(bios.en.short).toHaveLength(3)
    expect(bios.it.short).toHaveLength(3)
    expect(bios.en.extended).toHaveLength(3)
    expect(bios.it.extended).toHaveLength(3)
    expect(bios.en.short[2]).toBe(
      'He speaks at developer conferences in Italy and abroad and sits on the Voxxed Days Ticino programme committee.'
    )
    expect(bios.it.short[2]).toBe(
      "Interviene come speaker a conferenze per sviluppatori in Italia e all'estero e fa parte del comitato di programma di Voxxed Days Ticino."
    )
    expect(bios.en.extended[1]).toContain('SPARklE')
    expect(bios.it.extended[2]).toMatch(
      /^Ha tenuto il suo primo talk .* Professional Scrum Master \(PSM I\)/
    )
    expect(bios.it.extended[1]).toContain("un'attenzione particolare")
  })

  it('keeps the extended bio a superset of the short one and the Home summary as one paragraph', () => {
    expect(bios.en.extended[0]).toBe(bios.en.short[0])
    expect(bios.it.extended[0]).toBe(bios.it.short[0])
    expect(bioShort).toMatch(/^A Java developer at heart, Michele Giacobazzi is CTO/)
    expect(bioShort).not.toContain('\n')
  })
})

describe('photoSmall', () => {
  it('fails naming profile.yaml › photoSmall when the file is neither JPEG nor WebP', () => {
    expect(() => loadContent(fixture('bad-photo-small'))).toThrow(
      /profile\.yaml › profile › photoSmall: media\/ada-small\.png is not a JPEG or WebP image/
    )
  })
})

describe('contentPlugin', () => {
  it('ships no absolute file paths in the virtual:content module', () => {
    const dir = path.resolve(import.meta.dirname, '../content')
    const plugin = contentPlugin({ dir })
    const load = plugin.load as unknown as (
      this: { addWatchFile: () => void },
      id: string
    ) => string
    const code = load.call({ addWatchFile: () => undefined }, '\0virtual:content')
    // Import specifiers may be absolute: Vite resolves them to hashed asset URLs.
    const shipped = code
      .split('\n')
      .filter((line) => !line.startsWith('import '))
      .join('\n')
    expect(shipped).toContain('media/cards/')
    expect(shipped).not.toContain(dir)
  })

  it('fails the build at start when content is invalid, even if nothing imports it', () => {
    const plugin = contentPlugin({ dir: fixture('invalid-talk-ref') })
    const buildStart = plugin.buildStart as () => void
    expect(() => {
      buildStart()
    }).toThrow(/broken-2026 › talk/)
  })
})

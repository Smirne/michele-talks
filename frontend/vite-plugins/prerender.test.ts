// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { titleSize, renderTalkImage } from './og-image.ts'
import { fillTemplate, outputFile } from './prerender.ts'
import { readFileSync } from 'node:fs'
import path from 'node:path'

describe('outputFile', () => {
  it.each([
    ['/', 'index.html'],
    ['/404', '404.html'],
    ['/talks', 'talks.html'],
    ['/talks/lego4scrum', 'talks/lego4scrum.html'],
  ])('%s → %s', (route, file) => {
    expect(outputFile(route)).toBe(file)
  })
})

describe('fillTemplate', () => {
  const template = [
    '<head><meta charset="UTF-8" />',
    '<!-- page-head --><title>Default</title><!-- /page-head -->',
    '<link rel="icon" /></head><body><div id="root"></div></body>',
  ].join('')

  it('swaps the default head for the page head and fills the root', () => {
    const html = fillTemplate(template, '<title>Page</title>', '<h1>Hi</h1>')
    expect(html).toBe(
      '<head><meta charset="UTF-8" /><title>Page</title><link rel="icon" /></head>' +
        '<body><div id="root"><h1>Hi</h1></div></body>'
    )
  })

  it('keeps $& and the other replacement patterns in the markup as written', () => {
    const markup = "<p>Save 10$&amp; now: $& $` $' $$ $1</p>"
    const html = fillTemplate(template, '<title>Page</title>', markup)
    expect(html).toContain(`<div id="root">${markup}</div>`)
  })

  it('refuses a template without the markers, rather than shipping the default head', () => {
    expect(() => fillTemplate('<div id="root"></div>', '', '')).toThrow(/page-head/)
  })
})

describe('talk share image', () => {
  it('shrinks long titles', () => {
    expect(titleSize('Lego4Scrum')).toBeGreaterThan(titleSize('x'.repeat(100)))
  })

  it('is a 1200×630 PNG', async () => {
    const portrait = readFileSync(
      path.resolve(import.meta.dirname, '../content/media/michele-giacobazzi.jpg')
    )
    const png = await renderTalkImage({
      title: 'From Kubernetes to Kilowatts',
      speaker: 'Michele Giacobazzi',
      siteName: 'Michele Talks',
      portrait,
    })
    expect(png.subarray(1, 4).toString('ascii')).toBe('PNG')
    // IHDR: width and height, big-endian, right after the 8-byte signature and chunk header.
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
  }, 20_000)
})

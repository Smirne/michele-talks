import { describe, expect, it } from 'vitest'
import { fontPreloadTags } from './font-preload'

const bundle = [
  'assets/index-abc.js',
  'assets/figtree-latin-400-normal-g7Dtegnw.woff2',
  'assets/figtree-latin-400-normal-g7Dtegnw.woff',
  'assets/figtree-latin-600-normal-Cv_xCTDl.woff2',
  'assets/dela-gothic-one-latin-400-normal-AgyGD05y.woff2',
]

describe('fontPreloadTags', () => {
  it('preloads the named woff2 files in the order given, and no other weight', () => {
    expect(
      fontPreloadTags(bundle, ['dela-gothic-one-latin-400-normal', 'figtree-latin-400-normal'])
    ).toBe(
      '<link rel="preload" href="/assets/dela-gothic-one-latin-400-normal-AgyGD05y.woff2" as="font" type="font/woff2" crossorigin />\n' +
        '    <link rel="preload" href="/assets/figtree-latin-400-normal-g7Dtegnw.woff2" as="font" type="font/woff2" crossorigin />'
    )
  })

  it('fails the build when a named font is not in the bundle', () => {
    expect(() => fontPreloadTags(bundle, ['space-mono-latin-400-normal'])).toThrow(
      /no built woff2 for "space-mono-latin-400-normal"/
    )
  })
})

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'

// The Sticker Sheet colours (src/styles/tokens.css), repeated here because this runs in Node.
const MINT = '#ffd93b'
const INK = '#16110f'
const PINK = '#ff5c93'
const WIDTH = 1200
const HEIGHT = 630

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } }
const el = (
  type: string,
  style: Record<string, unknown>,
  children?: unknown,
  extra = {}
): Node => ({
  type,
  props: { style, children, ...extra },
})

const require = createRequire(import.meta.url)
const font = (pkg: string, file: string) =>
  readFileSync(require.resolve(`@fontsource/${pkg}/files/${file}`))

let fonts: { name: string; data: Buffer; weight: 400 | 600 | 800; style: 'normal' }[] | undefined
const loadFonts = () =>
  (fonts ??= [
    {
      name: 'Dela Gothic One',
      data: font('dela-gothic-one', 'dela-gothic-one-latin-400-normal.woff'),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Figtree',
      data: font('figtree', 'figtree-latin-600-normal.woff'),
      weight: 600,
      style: 'normal',
    },
    {
      name: 'Figtree',
      data: font('figtree', 'figtree-latin-800-normal.woff'),
      weight: 800,
      style: 'normal',
    },
  ])

/** Long titles get a smaller size so they still fit beside the portrait. */
export const titleSize = (title: string): number =>
  title.length <= 24 ? 72 : title.length <= 48 ? 58 : title.length <= 80 ? 46 : 38

export type TalkImageInput = {
  title: string
  speaker: string
  siteName: string
  /** The speaker's portrait, as JPEG bytes. */
  portrait: Buffer
}

const DOT = 24
// Canvas less the side padding, the portrait and the gap between them.
const TEXT_WIDTH = WIDTH - 2 * 64 - 340 - 56

/** A talk's 1200×630 share image (PNG): its title, the speaker and the site, on the site's look. */
export const renderTalkImage = async ({ title, speaker, siteName, portrait }: TalkImageInput) => {
  const photo = `data:image/jpeg;base64,${portrait.toString('base64')}`
  const dots = Array.from({ length: Math.ceil(HEIGHT / DOT) }, (_, row) =>
    Array.from({ length: Math.ceil(WIDTH / DOT) }, (_, col) =>
      el('div', {
        position: 'absolute',
        left: col * DOT + DOT / 2 - 1.5,
        top: row * DOT + DOT / 2 - 1.5,
        width: 3,
        height: 3,
        borderRadius: 2,
        backgroundColor: 'rgba(22,17,15,0.16)',
      })
    )
  ).flat()
  const tree = el(
    'div',
    {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      padding: '56px 64px',
      backgroundColor: MINT,
      color: INK,
      fontFamily: 'Figtree',
      position: 'relative',
    },
    [
      ...dots,
      el(
        'div',
        {
          display: 'flex',
          width: 340,
          height: 340,
          flexShrink: 0,
          marginRight: 56,
          border: `6px solid ${INK}`,
          borderRadius: 22,
          boxShadow: `10px 10px 0 ${INK}`,
          backgroundColor: '#ffffff',
          overflow: 'hidden',
          transform: 'rotate(-3deg)',
        },
        el('img', { width: 328, height: 328, objectFit: 'cover' }, undefined, {
          src: photo,
          width: 328,
          height: 328,
        })
      ),
      el('div', { display: 'flex', flexDirection: 'column', width: TEXT_WIDTH }, [
        el(
          'div',
          {
            display: 'flex',
            fontFamily: 'Dela Gothic One',
            fontSize: titleSize(title),
            lineHeight: 1.12,
          },
          title
        ),
        el('div', { display: 'flex', fontSize: 34, fontWeight: 800, marginTop: 32 }, speaker),
        el('div', { display: 'flex', marginTop: 28 }, [
          el(
            'div',
            {
              display: 'flex',
              padding: '12px 30px',
              borderRadius: 999,
              backgroundColor: PINK,
              border: `4px solid ${INK}`,
              boxShadow: `5px 5px 0 ${INK}`,
              fontSize: 28,
              fontWeight: 600,
            },
            siteName
          ),
        ]),
      ]),
    ]
  )
  // satori's types want a ReactNode; the plain element tree is what it reads.
  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], {
    width: WIDTH,
    height: HEIGHT,
    fonts: loadFonts(),
  })
  return new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng()
}

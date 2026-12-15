import type { Plugin } from 'vite'

/**
 * The tags that preload the built fonts whose file name starts with one of `fonts`, in that
 * order. A font is found only through the CSS otherwise, so the hero paints in a fallback first.
 */
export const fontPreloadTags = (fileNames: string[], fonts: string[], base = '/'): string =>
  fonts
    .flatMap((font) => {
      const file = fileNames.find(
        (f) => f.endsWith('.woff2') && (f.split('/').pop() ?? '').startsWith(`${font}-`)
      )
      if (file === undefined) throw new Error(`font-preload: no built woff2 for "${font}"`)
      return [
        `<link rel="preload" href="${base}${file}" as="font" type="font/woff2" crossorigin />`,
      ]
    })
    .join('\n    ')

/**
 * Preloads the fonts the first screen needs. Build only: the dev server serves fonts unhashed
 * and needs no preload. The prerender plugin copies the built index.html to every page, so the
 * tags reach all of them.
 */
export const fontPreloadPlugin = ({ fonts }: { fonts: string[] }): Plugin => {
  let base = '/'
  return {
    name: 'font-preload',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const tags = fontPreloadTags(Object.keys(ctx.bundle ?? {}), fonts, base)
        return html.replace('</head>', `    ${tags}\n  </head>`)
      },
    },
  }
}

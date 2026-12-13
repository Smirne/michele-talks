import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, type Plugin, type ResolvedConfig } from 'vite'
import { loadContent } from './content.ts'
import { renderTalkImage } from './og-image.ts'

const ENTRY = 'src/prerender/entry-server.tsx'
const HEAD_START = '<!-- page-head -->'
const HEAD_END = '<!-- /page-head -->'
const ROOT = '<div id="root"></div>'

type ServerEntry = {
  renderRoute: (path: string) => Promise<string>
  pages: (siteUrl: string) => { path: string; head: string }[]
  talkImages: () => { file: string; title: string; speaker: string; siteName: string }[]
}

/**
 * Where a route's HTML goes in the build output: `/` → index.html, `/404` → 404.html, else
 * `/talks/x` → talks/x.html, which the host serves at the clean URL (vercel.json `cleanUrls`).
 */
export const outputFile = (route: string): string =>
  route === '/' ? 'index.html' : route === '/404' ? '404.html' : `${route.slice(1)}.html`

/** The built index.html with one page's head and markup in place of the defaults. */
export const fillTemplate = (template: string, head: string, markup: string): string => {
  const start = template.indexOf(HEAD_START)
  const end = template.indexOf(HEAD_END)
  if (start === -1 || end === -1 || !template.includes(ROOT)) {
    throw new Error(`index.html needs ${HEAD_START} … ${HEAD_END} and ${ROOT}`)
  }
  // A replacer function, not a string: in a replacement string `$&`, `$\``, `$'` and `$$`
  // are patterns, so content containing them would corrupt the static HTML.
  return (template.slice(0, start) + head + template.slice(end + HEAD_END.length)).replace(
    ROOT,
    () => `<div id="root">${markup}</div>`
  )
}

/**
 * After the browser build: renders every page to static HTML with its own head (title,
 * description, share card, JSON-LD), and writes each talk's share image. Visitors still get
 * the same app; it replaces the static markup once it has loaded the page's code.
 */
export const prerenderPlugin = ({
  siteUrl,
  contentDir,
}: {
  siteUrl: string
  contentDir: string
}): Plugin => {
  let config: ResolvedConfig
  return {
    name: 'michele-talks:prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    async closeBundle() {
      // The server build below loads this same config: do nothing there.
      if (config.build.ssr) return
      const outDir = path.resolve(config.root, config.build.outDir)
      // Inside node_modules so the server bundle resolves react & co. from the project.
      const serverDir = path.resolve(config.root, 'node_modules/.prerender')
      await build({
        configFile: config.configFile,
        mode: config.mode,
        logLevel: 'warn',
        build: { ssr: ENTRY, outDir: serverDir, emptyOutDir: true, copyPublicDir: false },
      })
      const entry = (await import(
        pathToFileURL(path.join(serverDir, 'entry-server.js')).href
      )) as ServerEntry

      const template = readFileSync(path.join(outDir, 'index.html'), 'utf8')
      for (const page of entry.pages(siteUrl)) {
        const file = path.join(outDir, outputFile(page.path))
        mkdirSync(path.dirname(file), { recursive: true })
        writeFileSync(file, fillTemplate(template, page.head, await entry.renderRoute(page.path)))
      }

      const portrait = readFileSync(path.join(contentDir, loadContent(contentDir).profile.photo))
      for (const image of entry.talkImages()) {
        const file = path.join(outDir, image.file)
        mkdirSync(path.dirname(file), { recursive: true })
        writeFileSync(file, await renderTalkImage({ ...image, portrait }))
      }
      rmSync(serverDir, { recursive: true, force: true })
    },
  }
}

// Makes the small copy of every event card that pages show as a thumbnail: 128px tall (the
// 64px thumbnail at 2x), WebP, in content/media/cards/thumbs/ under the card's own file name.
// Run with `pnpm thumbs` after adding a card; existing thumbnails are rebuilt.
import { mkdirSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const cards = fileURLToPath(new URL('../content/media/cards/', import.meta.url))
const out = path.join(cards, 'thumbs')
mkdirSync(out, { recursive: true })

const files = readdirSync(cards).filter((f) => /\.(webp|jpe?g|png)$/i.test(f))
for (const file of files) {
  const target = path.join(out, file.replace(/\.(jpe?g|png)$/i, '.webp'))
  await sharp(path.join(cards, file)).resize({ height: 128 }).webp({ quality: 80 }).toFile(target)
}
console.log(`${String(files.length)} thumbnails in ${path.relative(process.cwd(), out)}`)

export type AbstractBlock = { kind: 'text'; text: string } | { kind: 'list'; items: string[] }

const BULLET = /^\*\s+/

/**
 * Splits one abstract paragraph into text and bullet lists. Lines that start with "* " are list
 * items; consecutive ones form one list. The YAML writes such a paragraph as a literal block
 * (`|-`), so its line breaks survive; a folded paragraph has none and stays a single text block.
 */
export const abstractBlocks = (paragraph: string): AbstractBlock[] => {
  const blocks: AbstractBlock[] = []
  for (const raw of paragraph.split('\n')) {
    const line = raw.trim()
    if (line === '') continue
    const last = blocks.at(-1)
    if (BULLET.test(line)) {
      const item = line.replace(BULLET, '')
      if (last?.kind === 'list') last.items.push(item)
      else blocks.push({ kind: 'list', items: [item] })
    } else if (last?.kind === 'text') {
      last.text = `${last.text} ${line}`
    } else {
      blocks.push({ kind: 'text', text: line })
    }
  }
  return blocks
}

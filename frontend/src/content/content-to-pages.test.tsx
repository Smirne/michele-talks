import { cpSync, appendFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { cleanup, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { loadContent } from '../../vite-plugins/content.ts'
import { renderWithRouter } from '@/components/content/test-utils'
import { HistoryView } from '@/features/history/HistoryPage'
import { TalksView } from '@/features/talks/TalksPage'

// AC-7.1 (specs/001): a talk and an appearance added only to the content files appear on the
// corresponding pages. The only edit below is to YAML; no page or component code changes.

beforeAll(() => {
  window.scrollTo = () => undefined
})
afterEach(cleanup)

const valid = path.resolve(import.meta.dirname, '__fixtures__/valid')
const NOW = new Date(2026, 5, 18, 12)

describe('content files drive the pages (AC-7.1)', () => {
  let dir = ''
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true })
    dir = ''
  })

  const withAddedItems = () => {
    dir = mkdtempSync(path.join(tmpdir(), 'content-'))
    cpSync(valid, dir, { recursive: true })
    appendFileSync(
      path.join(dir, 'talks.yaml'),
      [
        '- slug: brand-new-talk',
        '  title: Brand New Talk',
        '  summary: S',
        '  abstract: [A]',
        '  durationMinutes: 30',
        '  level: beginner',
        '  format: talk',
        '  languages: [en]',
        '  topics: []',
        '',
      ].join('\n')
    )
    appendFileSync(
      path.join(dir, 'appearances.yaml'),
      [
        '- id: brand-new-2026',
        '  event: Brand New Conference',
        '  date: 2026-03-05',
        '  online: true',
        '  language: it',
        '  talk: brand-new-talk',
        '',
      ].join('\n')
    )
    return loadContent(dir)
  }

  it('lists the added talk on Talks and the added appearance on History', async () => {
    const { talks, appearances } = withAddedItems()

    await renderWithRouter(<TalksView talks={talks} />)
    expect(screen.getByRole('link', { name: 'Brand New Talk' })).toBeTruthy()
    cleanup()

    await renderWithRouter(<HistoryView appearances={appearances} talks={talks} now={NOW} />)
    expect(screen.getByText('Brand New Conference')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Brand New Talk' }).getAttribute('href')).toBe(
      '/talks/brand-new-talk'
    )
  })

  it('shows neither before they are added', async () => {
    const { talks, appearances } = loadContent(valid)
    await renderWithRouter(<HistoryView appearances={appearances} talks={talks} now={NOW} />)
    expect(screen.queryByText('Brand New Conference')).toBeNull()
    cleanup()
    await renderWithRouter(<TalksView talks={talks} />)
    expect(screen.queryByRole('link', { name: 'Brand New Talk' })).toBeNull()
  })
})

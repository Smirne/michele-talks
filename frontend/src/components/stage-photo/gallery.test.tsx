import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import content from 'virtual:content'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import type { Appearance } from '@/content/schema'
import { galleryIndex, stageGallery } from './gallery'
import { PageStagePhoto } from './PageStagePhoto'
import { STAGE_PHOTOS } from './photos'

afterEach(cleanup)

beforeAll(() => {
  // jsdom has no <dialog> modal support: model open/close and the close event.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
})

const base = { online: false, city: 'Milan', country: 'Italy', language: 'en' } as const
const appearances: Appearance[] = [
  {
    ...base,
    id: 'old',
    event: 'Old Conf',
    date: '2025-03-01',
    cards: [{ url: '/old.webp', alt: 'Old stage', stage: true }],
  },
  {
    ...base,
    id: 'new',
    event: 'New Conf',
    date: '2026-11-18',
    cards: [
      { url: '/promo.webp' },
      { url: '/new.webp', alt: 'New stage', stage: true, credit: { by: 'Grace' } },
    ],
  },
  {
    ...base,
    id: 'later',
    event: 'Later Conf',
    date: '2027-02-19',
    cards: [{ url: '/later.webp', alt: 'Later stage', stage: true }],
  },
]
const now = new Date('2026-12-13T12:00:00')

describe('stageGallery', () => {
  it('holds only stage photos of past appearances, newest first, captioned (AC-1.2, AC-1.3)', () => {
    expect(stageGallery(appearances, now)).toEqual([
      {
        url: '/new.webp',
        width: undefined,
        height: undefined,
        alt: 'New stage',
        credit: { by: 'Grace' },
        caption: 'New Conf · 18 Nov 2026',
        appearance: 'new',
        card: 1,
      },
      {
        url: '/old.webp',
        width: undefined,
        height: undefined,
        alt: 'Old stage',
        credit: undefined,
        caption: 'Old Conf · 1 Mar 2025',
        appearance: 'old',
        card: 0,
      },
    ])
  })

  it('finds a photo by appearance and card, and not a promo card', () => {
    const gallery = stageGallery(appearances, now)
    expect(galleryIndex(gallery, { appearance: 'old', card: 0 })).toBe(1)
    expect(galleryIndex(gallery, { appearance: 'new', card: 0 })).toBe(-1)
  })

  it('every page photo is a stage photo of the published content (AC-3.2)', () => {
    const gallery = stageGallery(content.appearances, now)
    for (const [page, photo] of Object.entries(STAGE_PHOTOS)) {
      expect(galleryIndex(gallery, photo.from), page).toBeGreaterThanOrEqual(0)
    }
  })
})

describe('stage photo sizes', () => {
  it('gives every page photo the pixel size of its file', async () => {
    const { readFileSync } = await import('node:fs')
    const path = await import('node:path')
    const { readWebpSize } = await import('../../../vite-plugins/content')
    const files = {
      talks: 'talks-devoxx-belgium-2026',
      history: 'history-devoxx-belgium-2026',
      contact: 'contact-better-software-2026',
    } as const
    for (const [page, file] of Object.entries(files)) {
      const bytes = readFileSync(path.join(process.cwd(), `src/assets/stage/${file}.webp`))
      const photo = STAGE_PHOTOS[page as keyof typeof files]
      expect(readWebpSize(bytes), page).toEqual({ width: photo.width, height: photo.height })
    }
  })
})

describe('PageStagePhoto', () => {
  it('names the event and date in a tooltip, not under the photo (AC-2.1, AC-2.2)', () => {
    const { container } = render(<PageStagePhoto page="history" now={now} />)
    expect(container.querySelector('img')?.getAttribute('title')).toBe(
      'Devoxx Belgium 2026: Robot Games finalists session · 8 Oct 2026'
    )
    const caption = container.querySelector('figcaption')
    expect(caption?.textContent).not.toContain('Devoxx Belgium 2026: Robot')
    expect(caption?.textContent).toContain('Full photo')
  })

  it('gives Talks and Contact the same tooltip, with only the credit underneath', () => {
    const { container } = render(<PageStagePhoto page="contact" now={now} />)
    expect(container.querySelector('img')?.getAttribute('title')).toMatch(/^Better Software/)
    expect(container.querySelector('figcaption')?.textContent).toBe('Photo: GrUSP')
    expect(container.querySelector('figcaption a')?.getAttribute('href')).toBe(
      'https://www.grusp.org/'
    )
  })

  it('opens the gallery at the page photo, steps through it and returns focus (AC-1.1, AC-1.3, AC-1.4, AC-1.5)', () => {
    render(<PageStagePhoto page="contact" now={now} />)
    const open = screen.getByRole('button', { name: /open the stage photo gallery/ })
    expect(open.textContent).toContain('open the stage photo gallery')
    expect(screen.getByRole('img', { name: /Better Software 2026, gesturing/ })).toBeTruthy()
    fireEvent.click(open)
    const dialog = screen.getByRole('dialog', { name: 'Stage photos' })
    const gallery = stageGallery(content.appearances, now)
    const total = String(gallery.length)
    const at = galleryIndex(gallery, STAGE_PHOTOS.contact.from) + 1
    expect(within(dialog).getByText(`${String(at)} of ${total}`)).toBeTruthy()
    expect(within(dialog).getByText('Better Software 2026 · 11 Dec 2026')).toBeTruthy()
    expect(dialog.querySelector('img')?.getAttribute('alt')).toMatch(/gesturing/)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Next picture' }))
    expect(within(dialog).getByText(`${String(at + 1)} of ${total}`)).toBeTruthy()
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(dialog.hasAttribute('open')).toBe(false)
    expect(document.activeElement).toBe(open)
  })

  it('shows the photo alone when the content has no such stage photo', () => {
    render(<PageStagePhoto page="history" appearances={appearances} now={now} />)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('img')).toBeTruthy()
  })

  it('passes axe with the gallery open', async () => {
    const { container } = render(<PageStagePhoto page="history" now={now} />)
    fireEvent.click(screen.getByRole('button', { name: /open the stage photo gallery/ }))
    expect((await axe(container)).violations).toEqual([])
  })
})

import { cleanup, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { renderWithRouter } from '@/components/content/test-utils'
import { PrivacyView } from './PrivacyPage'

beforeAll(() => {
  window.scrollTo = () => undefined
})
afterEach(cleanup)

const profile = { name: 'Ada Example', email: 'ada@example.org' }

describe('Privacy and legal', () => {
  it('says who runs the site, that it is not the employer site, and how to write', async () => {
    await renderWithRouter(<PrivacyView profile={profile} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy and legal' })).toBeTruthy()
    expect(screen.getByText(/personal site of Ada Example\. It is not a WellD site/)).toBeTruthy()
    const mail = screen.getAllByRole('link', { name: 'ada@example.org' })
    expect(mail).toHaveLength(2)
    expect(mail[0]?.getAttribute('href')).toBe('mailto:ada@example.org')
  })

  it('names the analytics and the hosting, and says there are no cookies', async () => {
    await renderWithRouter(<PrivacyView profile={profile} />)
    expect(screen.getByText(/No cookies/)).toBeTruthy()
    expect(screen.getByText(/hosted by Vercel/)).toBeTruthy()
    expect(screen.getByText(/Vercel Web Analytics counts page views without cookies/)).toBeTruthy()
  })

  it('passes axe', async () => {
    const { container } = await renderWithRouter(<PrivacyView profile={profile} />)
    expect((await axe(container)).violations).toEqual([])
  })
})

import { expect, test } from '@playwright/test'

// What a link previewer or a crawler that runs no JavaScript gets: the page itself, with its
// own head. (Not found is served by the host as 404.html; vite preview falls back to Home.)
const PAGES = [
  ['/', 'Michele Giacobazzi', 'Michele Giacobazzi — talks and speaker profile'],
  ['/profile', 'Michele Giacobazzi', 'Profile | Michele Giacobazzi'],
  ['/talks', 'Talks', 'Talks | Michele Giacobazzi'],
  ['/talks/lego4scrum', 'Lego4Scrum', 'Lego4Scrum | Michele Giacobazzi'],
  ['/on-stage', 'On stage', 'On stage | Michele Giacobazzi'],
  ['/contact', 'Contact', 'Contact | Michele Giacobazzi'],
  ['/privacy', 'Privacy and legal', 'Privacy and legal | Michele Giacobazzi'],
] as const

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  for (const [path, heading, title] of PAGES) {
    test(`${path} has its content and its own title`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
      await expect(page).toHaveTitle(title)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://michele-talks.vercel.app${path}`
      )
    })
  }

  test('a talk page links its own share image, and the image is served', async ({
    page,
    request,
  }) => {
    await page.goto('/talks/from-kubernetes-to-kilowatts')
    const image = await page.locator('meta[property="og:image"]').getAttribute('content')
    expect(image).toBe('https://michele-talks.vercel.app/og/talks/from-kubernetes-to-kilowatts.png')
    const response = await request.get('/og/talks/from-kubernetes-to-kilowatts.png')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe('image/png')
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      'From Kubernetes to Kilowatts: Shipping a Platform for Energy Communities'
    )
  })

  test('the speaker is described as structured data', async ({ page }) => {
    await page.goto('/')
    const json = await page.locator('script[type="application/ld+json"]').textContent()
    const graph = (JSON.parse(json ?? '{}') as { '@graph': { '@type': string }[] })['@graph']
    expect(graph.map((x) => x['@type'])).toEqual(['WebSite', 'Person'])
  })
})

test('the app takes over the prerendered page without blanking it or erroring', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  // Vercel serves its analytics script; vite preview does not.
  await page.route('**/_vercel/insights/script.js', (r) => r.fulfill({ status: 200, body: '' }))
  // Record whether the page ever goes blank between the static markup and the app.
  await page.addInitScript(() => {
    const w = window as unknown as { blankRoot?: boolean }
    w.blankRoot = false
    document.addEventListener('DOMContentLoaded', () => {
      const root = document.getElementById('root')
      if (!root) return
      new MutationObserver(() => {
        if (!root.querySelector('h1')) w.blankRoot = true
      }).observe(root, { childList: true, subtree: true })
    })
  })
  await page.goto('/talks/lego4scrum')
  await expect(page.getByRole('heading', { level: 1, name: 'Lego4Scrum' })).toBeVisible()
  await page.waitForLoadState('networkidle')
  await expect(page.getByRole('heading', { level: 1, name: 'Lego4Scrum' })).toBeVisible()
  await expect(page).toHaveTitle('Lego4Scrum | Michele Giacobazzi')
  expect(await page.evaluate(() => (window as unknown as { blankRoot: boolean }).blankRoot)).toBe(
    false
  )
  // Client navigation still works after the takeover.
  await page.getByRole('navigation').getByRole('link', { name: 'Talks', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Talks' })).toBeVisible()
  expect(errors).toEqual([])
})

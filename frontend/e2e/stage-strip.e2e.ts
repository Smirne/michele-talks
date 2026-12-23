import { expect, test, type Page } from '@playwright/test'

// Feature 006: the stage strip on Home (US-2, US-3), on the real content.

const ready = async (page: Page, path: string) => {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
}

const noHorizontalScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)

const strip = (page: Page) => page.locator('section[aria-labelledby="stage-record"]')
const linkDots = (page: Page) => strip(page).locator('ul a')
const tipOf = (dot: ReturnType<Page['locator']>) =>
  dot.locator('xpath=..').locator('> span[aria-hidden="true"]')

// The laptop lid adds a row of event-card stickers above the strip (Laptop lid look).
const sizes = [
  { width: 1280, height: 800, stripHeight: 360 },
  { width: 375, height: 812, stripHeight: 370 },
]

for (const { width, height, stripHeight } of sizes) {
  test.describe(`stage strip at ${String(width)}px`, () => {
    test.use({ viewport: { width, height } })

    test(`the strip is ~${String(stripHeight)}px tall and the page does not scroll sideways`, async ({
      page,
    }) => {
      await ready(page, '/')
      const box = await strip(page).boundingBox()
      expect(box).not.toBeNull()
      expect(Math.abs((box?.height ?? 0) - stripHeight)).toBeLessThanOrEqual(4)
      expect(await noHorizontalScroll(page)).toBe(true)
    })

    test('every link dot has a pointer pad at least 5px past the dot (2.5.8 deferred, not 24px)', async ({
      page,
    }) => {
      await ready(page, '/')
      const dots = linkDots(page)
      expect(await dots.count()).toBeGreaterThan(0)
      const pads = await dots.evaluateAll((els) =>
        els.map((el) => {
          const s = getComputedStyle(el, '::after')
          return [s.top, s.right, s.bottom, s.left].map((v) => parseFloat(v))
        })
      )
      for (const sides of pads) {
        for (const side of sides) expect(side).toBeLessThanOrEqual(-5)
      }
    })

    test('a dot tooltip shows on hover and on keyboard focus, and hides again', async ({
      page,
    }) => {
      await ready(page, '/')
      const dot = linkDots(page).first()
      const tip = tipOf(dot)
      await dot.scrollIntoViewIfNeeded()
      await expect(tip).toBeHidden()

      await dot.hover()
      await expect(tip).toBeVisible()
      await page.mouse.move(0, 0)
      await expect(tip).toBeHidden()

      // Real keyboard: Tab from the summary's top-talk link until the first dot has focus.
      await strip(page).locator('p a').first().focus()
      for (let i = 0; i < 5; i++) {
        const onDot = await dot.evaluate((el) => el === document.activeElement)
        if (onDot) break
        await page.keyboard.press('Tab')
      }
      await expect(dot).toBeFocused()
      await expect(tip).toBeVisible()
      await dot.blur()
      await expect(tip).toBeHidden()
    })

    test('clicking a link dot opens its talk page', async ({ page }) => {
      await ready(page, '/')
      const dot = linkDots(page).first()
      const href = await dot.getAttribute('href')
      expect(href).toMatch(/^\/talks\/[^/]+$/)
      await dot.scrollIntoViewIfNeeded()
      await dot.click()
      await expect(page).toHaveURL(new RegExp(`${String(href)}$`))
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    })
  })
}

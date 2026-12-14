import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Feature 007: the stage photo gallery and the header photos' event tooltip.

const ready = async (page: Page, path: string) => {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
}

test('On stage: the photo says where and when, and links the full photo (AC-2.1, AC-2.2)', async ({
  page,
}) => {
  await ready(page, '/on-stage')
  await expect(page.getByRole('main').locator('figure img').first()).toHaveAttribute(
    'title',
    'Devoxx Belgium 2026: Robot Games finalists session · 8 Oct 2026'
  )
  const caption = page.getByRole('main').locator('figcaption').first()
  await expect(caption).not.toContainText('Robot Games')
  await expect(caption.getByRole('link', { name: 'Full photo' })).toHaveAttribute(
    'href',
    'https://www.flickr.com/photos/bejug/55580633743/'
  )
})

for (const path of ['/talks', '/on-stage', '/contact']) {
  test(`${path}: the photo opens the stage gallery, keyboard only (AC-1.1, AC-1.3, AC-1.4)`, async ({
    page,
  }) => {
    await ready(page, path)
    const open = page.getByRole('button', { name: /open the stage photo gallery/ })
    await open.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Stage photos' })
    await expect(dialog).toBeVisible()
    const shown = dialog.locator('img')
    await expect(shown).toBeVisible()
    expect(await shown.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    await expect(dialog.getByText(/^\d+ of 10$/)).toBeVisible()
    await expect(dialog.getByText(/ · \d{1,2} \w{3} \d{4}$/)).toBeVisible()
    const first = await shown.getAttribute('src')
    await dialog.getByRole('button', { name: 'Next picture' }).click()
    await expect(shown).not.toHaveAttribute('src', first ?? '')
    await page.keyboard.press('ArrowLeft')
    await expect(shown).toHaveAttribute('src', first ?? '')
    await page.keyboard.press('ArrowRight')
    await expect(shown).not.toHaveAttribute('src', first ?? '')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(open).toBeFocused()
  })
}

test('the open gallery passes axe', async ({ page }) => {
  await ready(page, '/on-stage')
  await page.getByRole('button', { name: /open the stage photo gallery/ }).click()
  await expect(page.getByRole('dialog', { name: 'Stage photos' })).toBeVisible()
  const results = await new AxeBuilder({ page }).include('dialog').analyze()
  expect(results.violations).toEqual([])
})

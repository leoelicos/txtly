import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openApp, setTheme } from './helpers.ts'

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  expect(results.violations).toEqual([])
}

test('shell, editor and dialogs pass axe in light and dark', async ({ page }) => {
  await openApp(page)

  await setTheme(page, 'light')
  await expectNoAxeViolations(page)

  await page.getByRole('button', { name: 'Keyboard shortcuts' }).click()
  await expect(page.getByRole('heading', { name: 'Keyboard shortcuts' })).toBeVisible()
  await expectNoAxeViolations(page)
  await page.getByRole('button', { name: 'Close', exact: true }).click()

  await setTheme(page, 'dark')
  await expectNoAxeViolations(page)

  if (test.info().project.name === 'phone-320') {
    await page.getByRole('button', { name: 'Open document list' }).click()
    await expect(page.getByRole('button', { name: 'New' })).toBeVisible()
    await expectNoAxeViolations(page)
  }
})

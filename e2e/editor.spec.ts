import { expect, test } from '@playwright/test'
import { editor, openApp, replaceEditorText, waitForSaved, waitForServiceWorker } from './helpers.ts'

test('edits text and persists it across reload', async ({ page }) => {
  await openApp(page)
  const unique = `Persistent note ${Date.now()}`
  await replaceEditorText(page, unique)
  await waitForSaved(page)

  await page.reload()
  await expect(await editor(page)).toContainText(unique)
})

test('stays usable offline after the service worker is ready', async ({ page, context }) => {
  test.skip(test.info().project.name === 'phone-320', 'Covered once on desktop against the same build')

  await openApp(page)
  await waitForServiceWorker(page)
  // A second load lets the worker take control of the page.
  await page.reload()
  await waitForServiceWorker(page)

  const unique = `Offline note ${Date.now()}`
  await replaceEditorText(page, unique)
  await waitForSaved(page)

  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('#network')).toHaveText(/Offline/)
  await expect(await editor(page)).toContainText(unique)

  const box = await editor(page)
  await box.click()
  await page.keyboard.type(' and still editable')
  await waitForSaved(page)
  await expect(box).toContainText('and still editable')
})

test('does not scroll sideways at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await openApp(page)
  await page.getByRole('button', { name: 'Open document list' }).click()
  await expect(page.getByRole('heading', { name: 'Documents' })).toBeInViewport()
  await expect(page.getByRole('button', { name: 'New' })).toBeInViewport()

  const overflow = await page.evaluate(() => {
    const root = document.documentElement
    return {
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
      bodyWidth: document.body.scrollWidth,
    }
  })
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1)
  expect(overflow.bodyWidth).toBeLessThanOrEqual(overflow.clientWidth + 1)
})

test('creates a new document from the toolbar', async ({ page }) => {
  await openApp(page)
  const openList = page.getByRole('button', { name: 'Open document list' })
  if (await openList.isVisible()) await openList.click()
  await page.getByRole('button', { name: 'New' }).click()
  const title = page.getByRole('textbox', { name: 'Document title' })
  await expect(title).toHaveValue('Untitled')
  await title.fill('Shopping list')
  await title.blur()
  await replaceEditorText(page, 'milk\neggs')
  await waitForSaved(page)
  await expect(title).toHaveValue('Shopping list')
  if (await openList.isVisible()) await openList.click()
  await expect(page.getByRole('button', { name: /Shopping list Plain text/ })).toBeVisible()
})

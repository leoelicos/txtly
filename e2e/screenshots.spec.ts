import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { openApp, replaceEditorText, setTheme, waitForSaved } from './helpers.ts'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? path.resolve('../report-txtly')

test('capture 320 and 1280 screenshots', async ({ page }) => {
  test.skip(!process.env.SCREENSHOTS, 'Set SCREENSHOTS=1 to write report images')
  mkdirSync(SCREENSHOT_DIR, { recursive: true })

  const width = page.viewportSize()?.width ?? 1280
  const suffix = width <= 400 ? '320' : '1280'

  await openApp(page)
  await replaceEditorText(
    page,
    `# Notes for tonight

- Proof the bread
- Pack the camera
- Write tomorrow's first sentence
`,
  )
  await waitForSaved(page)
  const title = page.getByRole('textbox', { name: 'Document title' })
  await title.fill('Notes for tonight')
  await title.blur()
  await waitForSaved(page)

  await setTheme(page, 'light')
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, `editor-light-${suffix}.png`), fullPage: false })

  await setTheme(page, 'dark')
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, `editor-dark-${suffix}.png`), fullPage: false })

  if (suffix === '320') {
    await page.getByRole('button', { name: 'Open document list' }).click()
    await expect(page.getByRole('heading', { name: 'Documents' })).toBeInViewport()
    await expect(page.getByRole('button', { name: 'New' })).toBeInViewport()
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'documents-320.png') })
  }
})

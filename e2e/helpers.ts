import { expect, type Page } from '@playwright/test'

export async function openApp(page: Page) {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Txtly', exact: true })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Editor' })).toBeVisible()
}

export async function editor(page: Page) {
  return page.getByRole('textbox', { name: 'Editor' })
}

export async function replaceEditorText(page: Page, value: string) {
  const box = page.getByRole('textbox', { name: 'Editor' })
  await box.click()
  await box.press('ControlOrMeta+A')
  await page.keyboard.type(value)
}

export async function waitForSaved(page: Page) {
  await expect(page.locator('#save-state')).toHaveText('Saved', { timeout: 5_000 })
}

export async function setTheme(page: Page, theme: 'light' | 'dark') {
  const toggle = page.getByRole('button', { name: /Theme:/i })
  for (let i = 0; i < 3; i += 1) {
    const current = await page.locator('html').getAttribute('data-theme')
    if (current === theme) return
    await toggle.click()
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
}

export async function waitForServiceWorker(page: Page) {
  await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) {
      throw new Error('Service workers are not supported')
    }
    await navigator.serviceWorker.ready
  })
}

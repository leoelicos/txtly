export type Theme = 'light' | 'dark'
export type ThemePreference = Theme | 'system'

export const THEME_KEY = 'txtly:theme'
export const THEME_ORDER: ThemePreference[] = ['system', 'light', 'dark']

export function getSystemTheme(media: { matches: boolean } = window.matchMedia('(prefers-color-scheme: dark)')): Theme {
  return media.matches ? 'dark' : 'light'
}

export function resolveTheme(preference: ThemePreference, system: Theme): Theme {
  return preference === 'system' ? system : preference
}

export function loadThemePreference(storage: Pick<Storage, 'getItem'> = localStorage): ThemePreference {
  const value = storage.getItem(THEME_KEY)
  if (value === 'light' || value === 'dark' || value === 'system') return value
  return 'system'
}

export function saveThemePreference(preference: ThemePreference, storage: Pick<Storage, 'setItem'> = localStorage): void {
  storage.setItem(THEME_KEY, preference)
}

export function nextThemePreference(current: ThemePreference): ThemePreference {
  const index = THEME_ORDER.indexOf(current)
  return THEME_ORDER[(index + 1) % THEME_ORDER.length] ?? 'system'
}

export function themeLabel(preference: ThemePreference, resolved: Theme): string {
  if (preference === 'system') return `Theme: system (${resolved})`
  return `Theme: ${preference}`
}

export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement): void {
  root.dataset.theme = theme
  root.style.colorScheme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#161410' : '#f7f3ea')
  }
}
